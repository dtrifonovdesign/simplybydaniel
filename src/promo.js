// A one-month "new thing" card. Hidden after PROMO_END, and once someone closes it.
import { track } from './analytics.js';
const KEY = 'simply-promo-longshot';
const PROMO_END = new Date('2026-12-18T23:59:59-06:00');

export function initPromo() {
  if (Date.now() > PROMO_END.getTime()) return;
  try { if (localStorage.getItem(KEY)) return; } catch (e) { /* storage blocked: show it every visit */ }
  const box = document.createElement('aside');
  box.className = 'promo';
  box.setAttribute('aria-label', 'New from Simply');
  box.innerHTML =
    '<button class="promo__x" type="button" aria-label="Close">×</button>' +
    '<a class="promo__link" href="https://playlongshot.app" target="_blank" rel="noopener" data-track="promo-longshot-open">' +
    '<img src="/images/longshot-promo.webp" alt="" width="640" height="336" loading="lazy" decoding="async" />' +
    '<span class="promo__txt"><span class="eyebrow">New from Simply</span><b>Longshot</b>' +
    '<span>A free sniper game I just built. Plays in your browser.</span>' +
    '<span class="promo__go">Play it <i aria-hidden="true">→</i></span></span></a>';
  const close = () => {
    try { localStorage.setItem(KEY, '1'); } catch (e) { /* ignore */ }
    track('promo-longshot-close');
    box.classList.remove('is-in');
    setTimeout(() => box.remove(), 600);
  };
  box.querySelector('.promo__x').addEventListener('click', close);
  const show = () => {
    document.body.appendChild(box);
    requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('is-in')));
  };
  // Wait for the intro and for the privacy notice, so two cards never stack. On phones the card would cover
  // the hero buttons, so there it waits until the visitor has scrolled past the top.
  const small = window.matchMedia('(max-width: 700px)');
  const ready = () => !document.body.classList.contains('is-loading') && !document.querySelector('.notice')
    && (!small.matches || window.scrollY > window.innerHeight * 0.8);
  let shown = false;
  const check = () => {
    if (shown || !ready()) return;
    shown = true;
    observer.disconnect();
    window.removeEventListener('scroll', check);
    setTimeout(show, 2500);
  };
  const observer = new MutationObserver(check);
  observer.observe(document.body, { attributes: true, childList: true, attributeFilter: ['class'] });
  window.addEventListener('scroll', check, { passive: true });
  check();
}
