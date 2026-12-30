// Website checker behind the box on simplybydaniel.com. It only fetches: one public home page plus a few facts
// about it. The visitor's browser runs the rules (analyze.js), which keeps this inside Cloudflare's free plan.
// Each checked site is noted in the CRM
// (Site checks) so Daniel can follow up.
import { probe } from './probe.js';

const ORIGINS = /^https:\/\/(www\.)?simplybydaniel\.com$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const MAX_BYTES = 600_000;
const SOCIAL = /(^|\.)(facebook|instagram|linktr|yelp|tiktok|linkedin|nextdoor)\.(com|ee)$/;

class Fail extends Error {
  constructor(code, status = 200) { super(code); this.code = code; this.status = status; }
}

// Only ordinary public web addresses: no IP literals, local names, credentials or odd ports.
export function cleanUrl(input) {
  let s = String(input || '').trim();
  if (!s || s.length > 300 || /\s/.test(s)) throw new Fail('bad-url');
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = 'https://' + s;
  let u;
  try { u = new URL(s); } catch { throw new Fail('bad-url'); }
  const host = u.hostname.toLowerCase().replace(/\.$/, '');
  if (!['http:', 'https:'].includes(u.protocol) || u.port || u.username || u.password) throw new Fail('bad-url');
  if (!/^([a-z0-9-]+\.)+([a-z]{2,}|xn--[a-z0-9-]+)$/.test(host)) throw new Fail('bad-url');
  if (/\.(local|localhost|internal|lan|home|test|invalid|example|arpa)$/.test(host)) throw new Fail('bad-url');
  u.hash = '';
  return u;
}

async function get(start, signal) {
  let url = start;
  for (let hop = 0; hop < 6; hop++) {
    const t0 = Date.now();
    const res = await fetch(url.href, {
      redirect: 'manual', signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1 SimplySiteCheck',
        Accept: 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-US,en',
      },
    });
    const next = res.status >= 300 && res.status < 400 && res.headers.get('Location');
    if (!next) return { res, url, ms: Date.now() - t0, hops: hop };
    url = cleanUrl(new URL(next, url).href);
  }
  throw new Fail('unreachable');
}

async function readCapped(res) {
  const reader = res.body?.getReader();
  if (!reader) return '';
  const chunks = [];
  let size = 0;
  while (size < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.length;
  }
  reader.cancel().catch(() => {});
  return new Response(new Blob(chunks)).text();
}

// The first phone and email a site lists about itself, so there is a way to follow up.
export function contacts(html) {
  const clean = html.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>/gi, ' ');
  const decode = (s) => { try { return decodeURIComponent(s); } catch { return s; } };
  const phone = decode(clean.match(/href\s*=\s*["']tel:([^"']+)/i)?.[1] || '') || clean.replace(/<[^>]+>/g, ' ').match(/\(?\b[2-9]\d\d\)?[\s.-]\d{3}[\s.-]\d{4}\b/)?.[0] || '';
  const email = decode(clean.match(/href\s*=\s*["']mailto:([^"'?]+)/i)?.[1] || '');
  return { phone: phone.trim().slice(0, 40), email: email.trim().slice(0, 200) };
}

const OURS = /(^|\.)(simplybydaniel\.com|simplyfordevs\.com)$/;

// What goes into the CRM's "Site checks" list: every checked address, including profile pages, sites that
// refuse checks and ones that don't open.
function logEntry(input, result, code) {
  let u;
  try { u = cleanUrl(input); } catch { return null; }
  if (OURS.test(u.hostname)) return null;
  const host = u.hostname.replace(/^www\./, '');
  if (result) return { site: result.site, url: result.url, ...contacts(result.html), note: '' };
  if (code === 'social') return { site: host + u.pathname.replace(/\/$/, ''), url: u.href, note: 'Profile page, no website of their own' };
  if (code === 'blocked') return { site: host, url: u.href, note: 'Could not be checked automatically' };
  // a dead address may be a typo, or a business whose site is down: both are kept
  if (code === 'unreachable') return { site: host, url: u.href, note: 'Would not open (down, or a typo)' };
  if (code === 'broken') return { site: host, url: u.href, note: 'Shows an error page' };
  return null;
}

export async function check(input) {
  const first = cleanUrl(input);
  if (SOCIAL.test(first.hostname)) throw new Fail('social');
  const signal = AbortSignal.timeout(9000);
  let got;
  try {
    got = await get(first, signal);
    // 52x from the edge means the secure connection itself failed, so fall back to plain http.
    if (got.res.status >= 520 && got.res.status <= 527 && first.protocol === 'https:') throw new Error('tls');
  } catch (e) {
    if (e instanceof Fail) throw e;
    if (first.protocol !== 'https:') throw new Fail('unreachable');
    try {
      got = await get(new URL('http://' + first.host + first.pathname + first.search), signal);
    } catch (e2) { throw e2 instanceof Fail ? e2 : new Fail('unreachable'); }
  }
  const { res, url, ms, hops } = got;
  if ([401, 403, 429, 503].includes(res.status)) throw new Fail('blocked');
  if (!res.ok) throw new Fail(res.status >= 520 ? 'unreachable' : 'broken');
  if (!/html/i.test(res.headers.get('Content-Type') || '')) throw new Fail('not-a-page');
  let html;
  try { html = await readCapped(res); } catch { throw new Fail('unreachable'); }
  const headers = Object.fromEntries(res.headers);
  delete headers['set-cookie'];
  const extra = await probe(html, url.href, cleanUrl);
  extra.hops = hops;
  // only trust "not compressed" when the server also sent the plain size
  if (headers['content-encoding']) extra.compressed = true;
  else if (+headers['content-length'] > 5000) extra.compressed = false;
  return { site: url.hostname.replace(/^www\./, ''), url: url.href, ms, headers, extra, html };
}

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin') || '';
    const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin', 'X-Robots-Tag': 'noindex' };
    if (ORIGINS.test(origin)) headers['Access-Control-Allow-Origin'] = origin;
    const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers });

    if (!ORIGINS.test(origin)) return reply({ error: 'forbidden' }, 403);
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: { ...headers, 'Access-Control-Allow-Methods': 'GET', 'Access-Control-Max-Age': '86400' } });
    }
    if (request.method !== 'GET') return reply({ error: 'forbidden' }, 405);
    if (env.LIMIT) {
      const { success } = await env.LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'anon' });
      if (!success) return reply({ error: 'busy' }, 429);
    }
    const params = new URL(request.url).searchParams;
    const input = params.get('url');
    // noted after the answer is on its way, and a failure here never affects the visitor
    const note = (result, code) => {
      if (!env.CRM || params.has('quiet')) return;
      const entry = logEntry(input, result, code);
      if (entry) ctx.waitUntil(env.CRM.record(entry).catch(() => {}));
    };
    try {
      const result = await check(input);
      note(result);
      return reply(result);
    } catch (e) {
      if (e instanceof Fail) { note(null, e.code); return reply({ error: e.code }, e.status); }
      return reply({ error: 'unreachable' });
    }
  },
};
