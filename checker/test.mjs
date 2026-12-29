// node checker/test.mjs [site ...]   runs the checks against real pages
import { check, cleanUrl } from './worker.js';
import { analyze } from './analyze.js';
import { GROUPS } from './rules.js';
import assert from 'node:assert';

for (const bad of ['localhost', '127.0.0.1', '10.0.0.1', 'http://[::1]/', 'file:///etc/passwd', 'a.internal', 'site.com:8080', 'u:p@site.com', 'http://2130706433']) {
  assert.throws(() => cleanUrl(bad), undefined, bad);
}
const empty = analyze('<html><head></head><body></body></html>', { url: 'http://x.com', ms: 3000 });
assert(empty.issues.length >= 20 && empty.issues[0].weight === 3);
const total = GROUPS.reduce((n, [, , r]) => n + r.length, 0);
console.log(`${total} rules`);
console.log('unit checks ok');

for (const site of process.argv.slice(2)) {
  try {
    const got = await check(site);
    const r = { site: got.site, ...analyze(got.html, got) };
    console.log(`\n${r.site}: ${r.issues.length} problems of ${r.ran} checks, partial=${r.partial}\n` + r.issues.map((i) => `  [${i.weight}] ${i.title} ${i.detail}`).join('\n'));
  } catch (e) { console.log(`\n${site}: ${e.message}`); }
}
