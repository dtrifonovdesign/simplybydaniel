// The extra requests behind some rules: robots.txt, sitemap, files, links, pictures, DNS.
// Values are set only when the answer is certain; anything unclear stays undefined and no rule speaks about it.
// Keep the total under 45 requests (Cloudflare's free plan allows 50).
import { attrs } from './context.js';

const UA = 'Mozilla/5.0 SimplySiteCheck';

const blocksEveryone = (robots) => {
  let agents = [], inRules = false, blocked = false, allowed = false;
  for (const line of robots.split(/\r?\n/)) {
    const [, key, value] = line.replace(/#.*/, '').match(/^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i) || [];
    if (!key) continue;
    const k = key.toLowerCase();
    if (k === 'user-agent') { if (inRules) { agents = []; inRules = false; } agents.push(value); continue; }
    inRules = true;
    if (!agents.includes('*') && !agents.some((a) => /^googlebot$/i.test(a))) continue;
    if (k === 'disallow' && value === '/') blocked = true;
    if (k === 'allow' && value) allowed = true;
  }
  return blocked && !allowed;
};

export async function probe(html, pageUrl, safeUrl) {
  const signal = AbortSignal.timeout(6000);
  const ask = async (target, method = 'HEAD', redirect = 'manual') => {
    try {
      return await fetch(safeUrl(new URL(target, pageUrl).href).href, { method, redirect, signal, headers: { 'User-Agent': UA } });
    } catch { return null; }
  };
  const drop = (r) => r?.body?.cancel().catch(() => {});
  const gone = (r) => !!r && (r.status === 404 || r.status === 410);
  const size = (r) => (r?.ok ? Number(r.headers.get('Content-Length')) || 0 : 0);
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  // Only pull out the few tags needed here. The full reading of the page happens in the visitor's browser.
  const clean = html.replace(/<!--[\s\S]*?-->/g, ' ');
  const found = {};
  const tags = (name) => (found[name] ||= (clean.match(new RegExp(`<${name}(?=[\\s/>])[^>]*>`, 'gi')) || []).slice(0, 400).map(attrs));
  const page = new URL(pageUrl);
  const out = {};
  const urls = (values, limit) => [...new Set(values.filter((v) => v && !v.startsWith('data:'))
    .map((v) => { try { const u = new URL(v, pageUrl); u.hash = ''; return /^https?:$/.test(u.protocol) ? u.href : null; } catch { return null; } })
    .filter(Boolean))].slice(0, limit);

  const robots = async () => {
    const r = await ask('/robots.txt', 'GET');
    let text = '';
    if (r?.ok && !/html/i.test(r.headers.get('Content-Type') || '')) text = (await r.text().catch(() => '')).slice(0, 100_000);
    else drop(r);
    if (text) { out.robots = true; out.blocked = blocksEveryone(text); } else if (gone(r)) out.robots = false;
    const listed = text.match(/^\s*sitemap\s*:\s*(\S+)/im)?.[1];
    if (text) out.sitemapListed = !!listed;
    let map = listed;
    if (!map) {
      const tries = ['/sitemap.xml', '/sitemap_index.xml', '/wp-sitemap.xml'];
      const found = await Promise.all(tries.map((p) => ask(p)));
      const i = found.findIndex((m) => m?.ok);
      if (i >= 0) map = tries[i];
      else if (found.every(gone)) out.sitemap = false;
    }
    if (map) {
      const m = await ask(map, 'GET');
      if (m?.ok) {
        out.sitemap = true;
        const xml = (await m.text().catch(() => '')).slice(0, 500_000);
        const n = (xml.match(/<loc>/gi) || []).length;
        if (n) out.sitemapUrls = n;
      } else drop(m);
    }
  };

  const icon = async () => {
    if (tags('link').some((l) => /icon/i.test(l.rel || ''))) { out.icon = true; return; }
    const r = await ask('/favicon.ico');
    if (r?.ok) out.icon = true; else if (gone(r)) out.icon = false;
  };

  const addresses = async () => {
    if (page.protocol === 'https:') {
      const r = await ask(`http://${page.host}/`, 'GET');
      drop(r);
      if (r?.ok) out.forcesHttps = false; else if (r && r.status >= 300 && r.status < 400) out.forcesHttps = true;
    }
    // only the plain domain has a meaningful www twin
    const bare = page.hostname.replace(/^www\./, '');
    if (bare.split('.').length === 2) {
      const other = page.hostname.startsWith('www.') ? bare : `www.${bare}`;
      const r = await ask(`${page.protocol}//${other}/`);
      out.wwwWorks = !!r && r.status < 500;
    }
  };

  const missing = async () => {
    const r = await ask('/no-such-page-7f3a9c', 'GET');
    drop(r);
    if (r) out.softMissing = r.status === 200;
  };

  const links = async () => {
    const same = urls(tags('a').map((a) => (a.href || '').trim()).filter((h) => !/^(#|tel:|mailto:|sms:|javascript:)/i.test(h)), 40)
      .filter((u) => { const t = new URL(u); return t.host === page.host && t.pathname !== page.pathname && !t.pathname.startsWith('/cdn-cgi/'); }).slice(0, 8);
    if (!same.length) return;
    const found = await Promise.all(same.map((u) => ask(u)));
    out.broken = same.filter((_, i) => gone(found[i])).map((u) => new URL(u).pathname);
  };

  const pictures = async () => {
    const srcs = urls(tags('img').map((i) => i['data-src'] || i.src), 9);
    if (!srcs.length) return;
    const found = await Promise.all(srcs.map((s) => ask(s)));
    out.brokenImages = found.filter(gone).length;
    const sizes = found.map(size).filter(Boolean);
    if (sizes.length) { out.imageBytes = sum(sizes); out.bigImages = sizes.filter((n) => n > 700_000).length; }
  };

  const styles = async () => {
    const hrefs = urls(tags('link').filter((l) => /stylesheet/i.test(l.rel || '')).map((l) => l.href), 3);
    if (!hrefs.length) return;
    const found = await Promise.all(hrefs.map((h) => ask(h, 'GET')));
    out.missingCss = found.some(gone);
    const texts = await Promise.all(found.map(async (r) => (r?.ok ? r.text().catch(() => '') : (drop(r), ''))));
    out.css = texts.map((t) => t.slice(0, 80_000)).join('\n');
    const total = sum(texts.map((t) => t.length));
    if (total) out.cssBytes = total;
  };

  const scripts = async () => {
    const srcs = urls(tags('script').map((s) => s.src), 5);
    if (!srcs.length) return;
    const found = await Promise.all(srcs.map((s) => ask(s)));
    out.missingJs = found.some(gone);
    const total = sum(found.map(size));
    if (total) out.jsBytes = total;
  };

  const share = async () => {
    const img = (tags('meta').find((m) => (m.property || m.name || '').toLowerCase() === 'og:image')?.content || '');
    if (!/^https?:/i.test(img)) return;
    const r = await ask(img, 'HEAD', 'follow');
    if (r?.ok) out.shareImageOk = true; else if (gone(r)) out.shareImageOk = false;
  };

  const dns = async () => {
    const domain = page.hostname.replace(/^www\./, '');
    const look = async (name, type) => {
      try {
        const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`, { headers: { Accept: 'application/dns-json' }, signal });
        const j = await r.json();
        if (j.Status !== 0 && j.Status !== 3) return null;
        return (j.Answer || []).filter((a) => a.type === (type === 'MX' ? 15 : 16)).map((a) => a.data.replace(/"\s*"/g, '').replace(/"/g, ''));
      } catch { return null; }
    };
    const [mx, txt, dmarc] = await Promise.all([look(domain, 'MX'), look(domain, 'TXT'), look(`_dmarc.${domain}`, 'TXT')]);
    // subdomains inherit mail settings from their parent, so only judge the main domain
    if (domain.split('.').length !== 2) return;
    if (mx) out.mx = mx.some((m) => !/^0 \.?$/.test(m));
    if (txt) {
      const spf = txt.filter((t) => /^v=spf1/i.test(t));
      out.spf = spf.length > 0;
      out.spfCount = spf.length;
      out.spfOpen = spf.some((t) => /\s\+all\b/.test(t));
    }
    if (dmarc) {
      const d = dmarc.find((t) => /^v=DMARC1/i.test(t));
      out.dmarc = !!d;
      if (d) out.dmarcEnforced = /[;\s]p\s*=\s*(quarantine|reject)/i.test(d);
    }
  };

  await Promise.allSettled([robots(), icon(), addresses(), missing(), links(), pictures(), styles(), scripts(), share(), dns()]);
  return out;
}
