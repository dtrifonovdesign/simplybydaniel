import '../brand.css';
import '../style.css';
import './portfolio.css';
import { initAnalytics, track } from '../analytics.js';
import { initNotice } from '../notice.js';
import { initSeasonal } from '../seasonal.js';
import { PROJECTS } from './projects.js';
import { createRing } from './ring.js';

const N = PROJECTS.length;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = window.matchMedia('(max-width: 859px)').matches;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const wrap = (i) => ((i % N) + N) % N;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

initAnalytics({ sections: [], prefix: 'view-' });
initNotice();
initSeasonal();

const nav = document.getElementById('nav');
window.addEventListener('scroll', () => nav.classList.toggle('is-scrolled', window.scrollY > 24), { passive: true });

/* ---------- buttons shared by the ring and the list ---------- */
const external = (href) => /^https?:/.test(href);
function linkHTML(p, l, cls) {
  const data = `data-track="portfolio-${p.id}"`;
  if (l.view) return `<button type="button" class="${cls}" data-view="${l.view}" data-src="${l.src}" data-title="${esc(p.title)}" ${data}>${l.label}</button>`;
  const out = external(l.href) ? 'target="_blank" rel="noopener"' : '';
  return `<a class="${cls}" href="${l.href}" ${out} ${data}>${l.label}</a>`;
}
const buttons = (p) => p.links.map((l, i) => linkHTML(p, l, 'btn ' + (i ? 'btn--secondary' : 'btn--primary'))).join('');

/* ---------- the top-down view: every project at once, grouped by type ---------- */
const topdown = document.getElementById('topdown');
// Three groups keep it short. Each project still shows its own type on its card.
const GROUPS = { 'Brand and website': 'Client work', Website: 'Client work', 'Concept redesign': 'Redesigns' };
const groupOf = (p) => GROUPS[p.kind] || 'Concepts and experiments';
const kinds = ['Client work', 'Concepts and experiments', 'Redesigns'].filter((k) => PROJECTS.some((p) => groupOf(p) === k));
const tile = (p) => `
  <li class="tile" id="p-${p.id}">
    <img src="${p.image}" alt="${esc(p.title)} screenshot" loading="lazy" decoding="async" width="1440" height="900" />
    <div class="tile__body">
      <p class="eyebrow">${p.kind}</p>
      <h3>${esc(p.title)}</h3>
      <p>${p.note}</p>
      <div class="tile__links">${buttons(p)}</div>
    </div>
  </li>`;
document.getElementById('grid').innerHTML = kinds.map((k, n) => `
  <section class="kind" data-kind="${n}" aria-labelledby="kind-${n}">
    <h3 id="kind-${n}">${k} <span>${PROJECTS.filter((p) => groupOf(p) === k).length}</span></h3>
    <ul class="grid">${PROJECTS.filter((p) => groupOf(p) === k).map(tile).join('')}</ul>
  </section>`).join('');
const chips = topdown.querySelector('.topdown__chips');
chips.innerHTML = ['All', ...kinds].map((k, n) => `<button type="button" data-kind="${n - 1}" aria-pressed="${n === 0}">${k}</button>`).join('');
chips.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  chips.querySelectorAll('button').forEach((c) => c.setAttribute('aria-pressed', c === b));
  topdown.querySelectorAll('.kind').forEach((g) => { g.hidden = b.dataset.kind !== '-1' && g.dataset.kind !== b.dataset.kind; });
  track('portfolio-filter');
});
function openTopdown() {
  topdown.hidden = false;
  document.body.classList.add('is-topdown');
  topdown.scrollTop = 0;
  topdown.querySelector('.topdown__close').focus({ preventScroll: true });
  track('portfolio-top-down');
}
function closeTopdown() {
  topdown.hidden = true;
  document.body.classList.remove('is-topdown');
  orbit.querySelector('.orbit__all')?.focus({ preventScroll: true });
}
topdown.querySelector('.topdown__close').addEventListener('click', closeTopdown);
window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !topdown.hidden && !viewer.open && !document.body.classList.contains('no-ring')) closeTopdown(); });

/* ---------- viewer for the video and the full image ---------- */
const viewer = document.getElementById('viewer');
const viewerStage = viewer.querySelector('.viewer__stage');
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-view]');
  if (!b) return;
  const el = document.createElement(b.dataset.view === 'video' ? 'video' : 'img');
  el.src = b.dataset.src;
  if (b.dataset.view === 'video') Object.assign(el, { controls: true, autoplay: true, playsInline: true });
  else el.alt = b.dataset.title + ' concept design';
  viewerStage.replaceChildren(el);
  viewer.querySelector('h2').textContent = b.dataset.title;
  viewer.showModal();
});
viewer.querySelector('button').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
viewer.addEventListener('close', () => viewerStage.replaceChildren());

/* ---------- the 3D ring: it goes round and round ---------- */
const orbit = document.getElementById('orbit');
const stage = orbit.querySelector('.orbit__stage');
const canvas = document.getElementById('ring');

let ring = null;
if (!reduced) {
  try {
    ring = createRing(canvas, PROJECTS, { small, onReady: () => orbit.classList.add('is-ready') });
  } catch (err) {
    console.warn('WebGL unavailable', err);
  }
}

const wanted = PROJECTS.findIndex((p) => p.id === new URLSearchParams(location.search).get('project'));

if (!ring) {
  document.body.classList.add('no-ring');
  topdown.hidden = false; // no ring: the top-down view is the page
  if (wanted >= 0) document.getElementById('p-' + PROJECTS[wanted].id).scrollIntoView({ block: 'center' });
} else {
  const info = {
    box: orbit.querySelector('.orbit__info'),
    kind: orbit.querySelector('.orbit__kind'),
    title: orbit.querySelector('.orbit__title'),
    note: orbit.querySelector('.orbit__note'),
    links: orbit.querySelector('.orbit__links'),
    count: orbit.querySelector('.orbit__count'),
  };
  const names = orbit.querySelector('.orbit__names');
  names.innerHTML = PROJECTS.map((p, i) => `<button type="button" data-i="${i}">${esc(p.title)}</button>`).join('');

  let current = -1;
  const head = orbit.querySelector('.orbit__head');

  // `goal` counts projects turned. It never stops at the ends: 9 is project 1 again, and so is -9.
  let goal = Math.max(0, wanted), pos = goal;
  const turn = (n) => { goal = Math.round(goal) + n; };
  // Go to a project the short way round.
  const go = (i) => {
    let n = wrap(i - Math.round(goal));
    if (n > N / 2) n -= N;
    turn(n);
  };
  // After a scroll or drag, rest on the nearest project, and let even a small push move one along.
  const settle = (from) => {
    let to = Math.round(goal);
    if (to === Math.round(from) && Math.abs(goal - from) > 0.08) to += Math.sign(goal - from);
    goal = to;
  };

  function layout() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    // The info block changes height with the text, so reserve room for the tallest one.
    const reserve = info.box.offsetHeight;
    // On desktop the heading sits off to the side, so the screens only have to leave room for the mark.
    // On short screens the heading is hidden, so the screens can start just under the nav.
    const top = !head.offsetHeight ? 76 : small ? head.offsetTop + head.offsetHeight : clamp(h * 0.205, 164, 200);
    ring.resize(w, h, { top, bottom: h - reserve - 8 }); // keep the text clear of the pictures
  }

  function show(i) {
    current = i;
    const p = PROJECTS[i];
    info.kind.textContent = p.kind;
    info.title.textContent = p.title;
    info.note.textContent = p.note;
    info.links.innerHTML = buttons(p);
    info.count.textContent = `${i + 1} / ${N}`;
    [...names.children].forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'));
    const b = names.children[i];
    names.scrollTo({ left: b.offsetLeft - names.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
    info.box.classList.remove('is-new');
    void info.box.offsetWidth; // restart the little entrance
    info.box.classList.add('is-new');
  }

  names.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });
  orbit.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => turn(+b.dataset.dir)));
  window.addEventListener('keydown', (e) => {
    if (viewer.open || !onStage || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    turn(e.key === 'ArrowRight' ? 1 : -1);
  });

  // The wheel turns the ring while the page is at the very top. Once you have gone down to the list
  // it scrolls the page as usual, including the swipe that brings you back up.
  let wheelFrom = null, wheelTimer = 0, pageScrolledAt = -1e9;
  window.addEventListener('scroll', () => { if (window.scrollY > 1) pageScrolledAt = performance.now(); }, { passive: true });
  stage.addEventListener('wheel', (e) => {
    if (e.ctrlKey || viewer.open) return; // leave pinch zoom alone
    const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    const now = performance.now();
    if (!sideways && (window.scrollY > 1 || now - pageScrolledAt < 350)) {
      pageScrolledAt = now; // still the same page scroll, so don't grab it halfway
      return;
    }
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 33 : 1;
    const delta = (sideways ? e.deltaX : e.deltaY) * unit;
    if (wheelFrom === null) wheelFrom = goal;
    goal += clamp(delta, -160, 160) / 420;
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => { settle(wheelFrom); wheelFrom = null; }, 160);
  }, { passive: false });

  // Pointer: tilt the view, hover a screen, drag sideways to spin, click to open.
  const pointer = { x: 0, y: 0 };
  let hover = -1, drag = null;
  const ndc = (e) => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1]; };
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, from: goal, moved: false };
    try { canvas.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
  });
  canvas.addEventListener('pointermove', (e) => {
    const [x, y] = ndc(e);
    if (e.pointerType === 'mouse') { pointer.x = x; pointer.y = y; hover = ring.pick(x, y); }
    if (drag) {
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 8) drag.moved = true;
      if (drag.moved) goal = drag.from - dx / (stage.clientWidth * (small ? 0.7 : 0.35));
    }
    canvas.style.cursor = drag?.moved ? 'grabbing' : hover >= 0 ? 'pointer' : 'grab';
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!drag) return;
    const { moved, from } = drag;
    drag = null;
    if (moved) { settle(from); return; }
    const i = ring.pick(...ndc(e));
    if (i < 0) return;
    if (i !== wrap(Math.round(goal))) { go(i); return; }
    info.links.firstElementChild?.click(); // the front screen opens its main link
  });
  canvas.addEventListener('pointercancel', () => { if (drag?.moved) settle(drag.from); drag = null; });
  canvas.addEventListener('pointerleave', () => { hover = -1; pointer.x = pointer.y = 0; });

  let onStage = true;
  new IntersectionObserver(([en]) => { onStage = en.isIntersecting; if (!onStage) ring.pause(); }, { threshold: 0.2 }).observe(stage);

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    pos += (goal - pos) * (1 - Math.exp(-dt * 7));
    const i = wrap(Math.round(pos));
    if (i !== current) show(i);
    if (onStage && !document.hidden) ring.update({ pos, dt, time: now / 1000, pointer, hover, playing: !viewer.open });
  }

  layout();
  show(wrap(goal));
  window.addEventListener('resize', layout);
  document.fonts?.ready.then(layout);
  if (wanted >= 0) history.replaceState(null, '', location.pathname);
  if (small) head.querySelector('p').textContent = 'Swipe sideways to turn the ring.';
  requestAnimationFrame(frame);

  orbit.querySelector('.orbit__all').addEventListener('click', (e) => {
    e.preventDefault();
    openTopdown();
  });
}
