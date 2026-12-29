var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// context.js
var ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", copy: "\xA9" };
var decode = /* @__PURE__ */ __name((s) => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => {
  if (e[0] !== "#") return ENT[e.toLowerCase()] ?? m;
  const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
  return n > 0 && n <= 1114111 ? String.fromCodePoint(n) : m;
}), "decode");
var attrs = /* @__PURE__ */ __name((tag) => {
  const out = {};
  const body = tag.replace(/^<[a-z0-9-]+/i, "").replace(/\/?>$/, "");
  for (const m of body.matchAll(/([^\s"'=<>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    const k = m[1].toLowerCase();
    if (!(k in out)) out[k] = decode(m[2] ?? m[3] ?? m[4] ?? "");
  }
  return out;
}, "attrs");

// probe.js
var UA = "Mozilla/5.0 SimplySiteCheck";
var blocksEveryone = /* @__PURE__ */ __name((robots) => {
  let agents = [], inRules = false, blocked = false, allowed = false;
  for (const line of robots.split(/\r?\n/)) {
    const [, key, value] = line.replace(/#.*/, "").match(/^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i) || [];
    if (!key) continue;
    const k = key.toLowerCase();
    if (k === "user-agent") {
      if (inRules) {
        agents = [];
        inRules = false;
      }
      agents.push(value);
      continue;
    }
    inRules = true;
    if (!agents.includes("*") && !agents.some((a) => /^googlebot$/i.test(a))) continue;
    if (k === "disallow" && value === "/") blocked = true;
    if (k === "allow" && value) allowed = true;
  }
  return blocked && !allowed;
}, "blocksEveryone");
async function probe(html, pageUrl, safeUrl) {
  const signal = AbortSignal.timeout(6e3);
  const ask = /* @__PURE__ */ __name(async (target, method = "HEAD", redirect = "manual") => {
    try {
      return await fetch(safeUrl(new URL(target, pageUrl).href).href, { method, redirect, signal, headers: { "User-Agent": UA } });
    } catch {
      return null;
    }
  }, "ask");
  const drop = /* @__PURE__ */ __name((r) => r?.body?.cancel().catch(() => {
  }), "drop");
  const gone = /* @__PURE__ */ __name((r) => !!r && (r.status === 404 || r.status === 410), "gone");
  const size = /* @__PURE__ */ __name((r) => r?.ok ? Number(r.headers.get("Content-Length")) || 0 : 0, "size");
  const sum = /* @__PURE__ */ __name((list) => list.reduce((a, b) => a + b, 0), "sum");
  const clean = html.replace(/<!--[\s\S]*?-->/g, " ");
  const found = {};
  const tags = /* @__PURE__ */ __name((name) => found[name] ||= (clean.match(new RegExp(`<${name}(?=[\\s/>])[^>]*>`, "gi")) || []).slice(0, 400).map(attrs), "tags");
  const page = new URL(pageUrl);
  const out = {};
  const urls = /* @__PURE__ */ __name((values, limit) => [...new Set(values.filter((v) => v && !v.startsWith("data:")).map((v) => {
    try {
      const u = new URL(v, pageUrl);
      u.hash = "";
      return /^https?:$/.test(u.protocol) ? u.href : null;
    } catch {
      return null;
    }
  }).filter(Boolean))].slice(0, limit), "urls");
  const robots = /* @__PURE__ */ __name(async () => {
    const r = await ask("/robots.txt", "GET");
    let text = "";
    if (r?.ok && !/html/i.test(r.headers.get("Content-Type") || "")) text = (await r.text().catch(() => "")).slice(0, 1e5);
    else drop(r);
    if (text) {
      out.robots = true;
      out.blocked = blocksEveryone(text);
    } else if (gone(r)) out.robots = false;
    const listed = text.match(/^\s*sitemap\s*:\s*(\S+)/im)?.[1];
    if (text) out.sitemapListed = !!listed;
    let map = listed;
    if (!map) {
      const tries = ["/sitemap.xml", "/sitemap_index.xml", "/wp-sitemap.xml"];
      const found2 = await Promise.all(tries.map((p) => ask(p)));
      const i = found2.findIndex((m) => m?.ok);
      if (i >= 0) map = tries[i];
      else if (found2.every(gone)) out.sitemap = false;
    }
    if (map) {
      const m = await ask(map, "GET");
      if (m?.ok) {
        out.sitemap = true;
        const xml = (await m.text().catch(() => "")).slice(0, 5e5);
        const n = (xml.match(/<loc>/gi) || []).length;
        if (n) out.sitemapUrls = n;
      } else drop(m);
    }
  }, "robots");
  const icon = /* @__PURE__ */ __name(async () => {
    if (tags("link").some((l) => /icon/i.test(l.rel || ""))) {
      out.icon = true;
      return;
    }
    const r = await ask("/favicon.ico");
    if (r?.ok) out.icon = true;
    else if (gone(r)) out.icon = false;
  }, "icon");
  const addresses = /* @__PURE__ */ __name(async () => {
    if (page.protocol === "https:") {
      const r = await ask(`http://${page.host}/`, "GET");
      drop(r);
      if (r?.ok) out.forcesHttps = false;
      else if (r && r.status >= 300 && r.status < 400) out.forcesHttps = true;
    }
    const bare = page.hostname.replace(/^www\./, "");
    if (bare.split(".").length === 2) {
      const other = page.hostname.startsWith("www.") ? bare : `www.${bare}`;
      const r = await ask(`${page.protocol}//${other}/`);
      out.wwwWorks = !!r && r.status < 500;
    }
  }, "addresses");
  const missing = /* @__PURE__ */ __name(async () => {
    const r = await ask("/no-such-page-7f3a9c", "GET");
    drop(r);
    if (r) out.softMissing = r.status === 200;
  }, "missing");
  const links = /* @__PURE__ */ __name(async () => {
    const same = urls(tags("a").map((a) => (a.href || "").trim()).filter((h) => !/^(#|tel:|mailto:|sms:|javascript:)/i.test(h)), 40).filter((u) => {
      const t = new URL(u);
      return t.host === page.host && t.pathname !== page.pathname && !t.pathname.startsWith("/cdn-cgi/");
    }).slice(0, 8);
    if (!same.length) return;
    const found2 = await Promise.all(same.map((u) => ask(u)));
    out.broken = same.filter((_, i) => gone(found2[i])).map((u) => new URL(u).pathname);
  }, "links");
  const pictures = /* @__PURE__ */ __name(async () => {
    const srcs = urls(tags("img").map((i) => i["data-src"] || i.src), 9);
    if (!srcs.length) return;
    const found2 = await Promise.all(srcs.map((s) => ask(s)));
    out.brokenImages = found2.filter(gone).length;
    const sizes = found2.map(size).filter(Boolean);
    if (sizes.length) {
      out.imageBytes = sum(sizes);
      out.bigImages = sizes.filter((n) => n > 7e5).length;
    }
  }, "pictures");
  const styles = /* @__PURE__ */ __name(async () => {
    const hrefs = urls(tags("link").filter((l) => /stylesheet/i.test(l.rel || "")).map((l) => l.href), 3);
    if (!hrefs.length) return;
    const found2 = await Promise.all(hrefs.map((h) => ask(h, "GET")));
    out.missingCss = found2.some(gone);
    const texts = await Promise.all(found2.map(async (r) => r?.ok ? r.text().catch(() => "") : (drop(r), "")));
    out.css = texts.map((t) => t.slice(0, 8e4)).join("\n");
    const total = sum(texts.map((t) => t.length));
    if (total) out.cssBytes = total;
  }, "styles");
  const scripts = /* @__PURE__ */ __name(async () => {
    const srcs = urls(tags("script").map((s) => s.src), 5);
    if (!srcs.length) return;
    const found2 = await Promise.all(srcs.map((s) => ask(s)));
    out.missingJs = found2.some(gone);
    const total = sum(found2.map(size));
    if (total) out.jsBytes = total;
  }, "scripts");
  const share = /* @__PURE__ */ __name(async () => {
    const img = tags("meta").find((m) => (m.property || m.name || "").toLowerCase() === "og:image")?.content || "";
    if (!/^https?:/i.test(img)) return;
    const r = await ask(img, "HEAD", "follow");
    if (r?.ok) out.shareImageOk = true;
    else if (gone(r)) out.shareImageOk = false;
  }, "share");
  const dns = /* @__PURE__ */ __name(async () => {
    const domain = page.hostname.replace(/^www\./, "");
    const look = /* @__PURE__ */ __name(async (name, type) => {
      try {
        const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`, { headers: { Accept: "application/dns-json" }, signal });
        const j = await r.json();
        if (j.Status !== 0 && j.Status !== 3) return null;
        return (j.Answer || []).filter((a) => a.type === (type === "MX" ? 15 : 16)).map((a) => a.data.replace(/"\s*"/g, "").replace(/"/g, ""));
      } catch {
        return null;
      }
    }, "look");
    const [mx, txt, dmarc] = await Promise.all([look(domain, "MX"), look(domain, "TXT"), look(`_dmarc.${domain}`, "TXT")]);
    if (domain.split(".").length !== 2) return;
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
  }, "dns");
  await Promise.allSettled([robots(), icon(), addresses(), missing(), links(), pictures(), styles(), scripts(), share(), dns()]);
  return out;
}
__name(probe, "probe");

// worker.js
var ORIGINS = /^https:\/\/(www\.)?simplybydaniel\.com$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
var MAX_BYTES = 6e5;
var SOCIAL = /(^|\.)(facebook|instagram|linktr|yelp|tiktok|linkedin|nextdoor)\.(com|ee)$/;
var Fail = class extends Error {
  static {
    __name(this, "Fail");
  }
  constructor(code, status = 200) {
    super(code);
    this.code = code;
    this.status = status;
  }
};
function cleanUrl(input) {
  let s = String(input || "").trim();
  if (!s || s.length > 300 || /\s/.test(s)) throw new Fail("bad-url");
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = "https://" + s;
  let u;
  try {
    u = new URL(s);
  } catch {
    throw new Fail("bad-url");
  }
  const host = u.hostname.toLowerCase().replace(/\.$/, "");
  if (!["http:", "https:"].includes(u.protocol) || u.port || u.username || u.password) throw new Fail("bad-url");
  if (!/^([a-z0-9-]+\.)+([a-z]{2,}|xn--[a-z0-9-]+)$/.test(host)) throw new Fail("bad-url");
  if (/\.(local|localhost|internal|lan|home|test|invalid|example|arpa)$/.test(host)) throw new Fail("bad-url");
  u.hash = "";
  return u;
}
__name(cleanUrl, "cleanUrl");
async function get(start, signal) {
  let url = start;
  for (let hop = 0; hop < 6; hop++) {
    const t0 = Date.now();
    const res = await fetch(url.href, {
      redirect: "manual",
      signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1 SimplySiteCheck",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en"
      }
    });
    const next = res.status >= 300 && res.status < 400 && res.headers.get("Location");
    if (!next) return { res, url, ms: Date.now() - t0, hops: hop };
    url = cleanUrl(new URL(next, url).href);
  }
  throw new Fail("unreachable");
}
__name(get, "get");
async function readCapped(res) {
  const reader = res.body?.getReader();
  if (!reader) return "";
  const chunks = [];
  let size = 0;
  while (size < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.length;
  }
  reader.cancel().catch(() => {
  });
  return new Response(new Blob(chunks)).text();
}
__name(readCapped, "readCapped");
async function check(input) {
  const first = cleanUrl(input);
  if (SOCIAL.test(first.hostname)) throw new Fail("social");
  const signal = AbortSignal.timeout(9e3);
  let got;
  try {
    got = await get(first, signal);
    if (got.res.status >= 520 && got.res.status <= 527 && first.protocol === "https:") throw new Error("tls");
  } catch (e) {
    if (e instanceof Fail) throw e;
    if (first.protocol !== "https:") throw new Fail("unreachable");
    try {
      got = await get(new URL("http://" + first.host + first.pathname + first.search), signal);
    } catch (e2) {
      throw e2 instanceof Fail ? e2 : new Fail("unreachable");
    }
  }
  const { res, url, ms, hops } = got;
  if ([401, 403, 429, 503].includes(res.status)) throw new Fail("blocked");
  if (!res.ok) throw new Fail(res.status >= 520 ? "unreachable" : "broken");
  if (!/html/i.test(res.headers.get("Content-Type") || "")) throw new Fail("not-a-page");
  let html;
  try {
    html = await readCapped(res);
  } catch {
    throw new Fail("unreachable");
  }
  const headers = Object.fromEntries(res.headers);
  delete headers["set-cookie"];
  const extra = await probe(html, url.href, cleanUrl);
  extra.hops = hops;
  if (headers["content-encoding"]) extra.compressed = true;
  else if (+headers["content-length"] > 5e3) extra.compressed = false;
  return { site: url.hostname.replace(/^www\./, ""), url: url.href, ms, headers, extra, html };
}
__name(check, "check");
var worker_default = {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin", "X-Robots-Tag": "noindex" };
    if (ORIGINS.test(origin)) headers["Access-Control-Allow-Origin"] = origin;
    const reply = /* @__PURE__ */ __name((body, status = 200) => new Response(JSON.stringify(body), { status, headers }), "reply");
    if (!ORIGINS.test(origin)) return reply({ error: "forbidden" }, 403);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: { ...headers, "Access-Control-Allow-Methods": "GET", "Access-Control-Max-Age": "86400" } });
    }
    if (request.method !== "GET") return reply({ error: "forbidden" }, 405);
    if (env.LIMIT) {
      const { success } = await env.LIMIT.limit({ key: request.headers.get("CF-Connecting-IP") || "anon" });
      if (!success) return reply({ error: "busy" }, 429);
    }
    try {
      return reply(await check(new URL(request.url).searchParams.get("url")));
    } catch (e) {
      if (e instanceof Fail) return reply({ error: e.code }, e.status);
      return reply({ error: "unreachable" });
    }
  }
};

// ../../AppData/Local/npm-cache/_npx/06dec04646385401/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../../AppData/Local/npm-cache/_npx/06dec04646385401/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-YIJKiu/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// ../../AppData/Local/npm-cache/_npx/06dec04646385401/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-YIJKiu/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  check,
  cleanUrl,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map
