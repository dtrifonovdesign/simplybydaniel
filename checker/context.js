// Parses the page once, so the two hundred rules stay cheap.
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', copy: '©' };
export const decode = (s) => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => {
  if (e[0] !== '#') return ENT[e.toLowerCase()] ?? m;
  const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
  return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
});

export const attrs = (tag) => {
  const out = {};
  const body = tag.replace(/^<[a-z0-9-]+/i, '').replace(/\/?>$/, '');
  for (const m of body.matchAll(/([^\s"'=<>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    const k = m[1].toLowerCase();
    if (!(k in out)) out[k] = decode(m[2] ?? m[3] ?? m[4] ?? '');
  }
  return out;
};

const strip = (s) => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

export function context(source, { url, ms = 0, headers = {}, extra = {}, now = new Date() }) {
  const html = source.replace(/<!--[\s\S]*?-->/g, ' ');
  const markup = html.replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1>/gi, ' ');
  const head = html.match(/<head\b[\s\S]*?<\/head>/i)?.[0] || '';
  const text = strip(markup.replace(/<head\b[\s\S]*?<\/head>/i, ' '));
  const cache = {};
  const tags = (name) => (cache[name] ||= (html.match(new RegExp(`<${name}(?=[\\s/>])[^>]*>`, 'gi')) || []).map((raw) => ({ raw, ...attrs(raw) })));
  const blocks = (name) => [...markup.matchAll(new RegExp(`<${name}(?=[\\s/>])([^>]*)>([\\s\\S]*?)</${name}>`, 'gi'))]
    .map((m) => ({ ...attrs(`<${name}${m[1]}>`), inner: m[2], text: strip(m[2]) }));
  const metas = {};
  for (const m of tags('meta')) {
    const k = (m.name || m.property || m['http-equiv'] || '').toLowerCase();
    if (k) (metas[k] ||= []).push((m.content || '').trim());
  }
  const ld = [];
  const walk = (n) => {
    if (Array.isArray(n)) n.forEach(walk);
    else if (n && typeof n === 'object') { if (n['@type']) ld.push(n); Object.values(n).forEach(walk); }
  };
  let ldBroken = 0;
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { walk(JSON.parse(m[1].trim())); } catch { ldBroken++; }
  }
  const inlineCss = (html.match(/<style\b[^>]*>[\s\S]*?<\/style>/gi) || []).join('\n');
  const inlineJs = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter((m) => !/\ssrc\s*=|ld\+json/i.test(m[1])).map((m) => m[2]).join('\n');
  const u = new URL(url);
  const links = blocks('a');
  const buttons = blocks('button');
  const forms = blocks('form');
  const fields = [...tags('input').filter((i) => !/^(hidden|submit|button|reset|image)$/i.test(i.type || '')), ...tags('textarea'), ...tags('select')];
  const scripts = tags('script');
  return {
    html, markup, head, text, lower: text.toLowerCase(), u, url, ms, headers, extra, now, tags, blocks, metas, ld, ldBroken,
    meta: (k) => metas[k]?.[0] || '',
    links, buttons, forms, fields, scripts,
    hrefs: links.map((a) => (a.href || '').trim()),
    actions: [...links, ...buttons].map((a) => `${a.text} ${a['aria-label'] || ''}`.trim()),
    imgs: tags('img'), iframes: tags('iframe'),
    css: inlineCss + '\n' + (extra.css || ''), inlineCss, inlineJs,
    title: strip(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ''),
    desc: metas.description?.[0] || '',
    h1: blocks('h1').map((h) => h.text),
    heads: [...markup.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({ level: +m[1], text: strip(m[2]), inner: m[2] })),
    words: text ? text.split(' ').length : 0,
    external: (value) => { try { const t = new URL(value, url); return /^https?:$/.test(t.protocol) && t.host !== u.host ? t : null; } catch { return null; } },
    // A page drawn by JavaScript arrives nearly empty: content rules would be wrong, so they are skipped.
    partial: text.length < 250 && scripts.length > 0,
  };
}
