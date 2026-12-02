// Christmas snow. A light layer of falling flakes from Dec 1 to Jan 1, then it turns itself off.
// Never blocks clicks, stays still for visitors who ask for less motion, and a small button turns it off (remembered).
// Debug: ?snow forces it on outside the season, ?snow=0 forces it off.

const KEY = 'simply-snow-off';

export function inSeason() {
  const q = new URLSearchParams(location.search).get('snow');
  if (q === '0') return false;
  if (q !== null) return true;
  const d = new Date();
  return d.getMonth() === 11; // December
}

export function initSeasonal({ lowPower = false } = {}) {
  if (!inSeason()) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let off = false;
  try { off = localStorage.getItem(KEY) === '1'; } catch (e) { /* storage blocked: snow stays on */ }

  const canvas = document.createElement('canvas');
  canvas.className = 'snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'snow-toggle';
  document.body.appendChild(btn);

  let w = 0, h = 0, dpr = 1, flakes = [], raf = 0, last = 0;

  const size = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(90, Math.max(28, w / 16)) * (lowPower ? 0.5 : 1));
    flakes = Array.from({ length: count }, () => make(true));
  };

  function make(anywhere) {
    const depth = Math.random();            // 0 far, 1 near
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10,
      r: 1.2 + depth * 3.2,
      v: 18 + depth * 46,                   // px per second
      sway: 8 + Math.random() * 22,
      ph: Math.random() * 6.28,
      sp: 0.4 + Math.random() * 0.8,
      a: 0.45 + depth * 0.5,
      star: depth > 0.8,
    };
  }

  function draw(t) {
    const dt = Math.min((t - last) / 1000 || 0, 0.05); last = t;
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += f.v * dt;
      const x = f.x + Math.sin(t / 1000 * f.sp + f.ph) * f.sway;
      if (f.y > h + 10) Object.assign(f, make(false));
      ctx.globalAlpha = f.a;
      // A white flake with a faint dark edge, so it reads on cream and on the dark scenes.
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = 'rgba(26,24,22,.28)';
      ctx.lineWidth = 0.8;
      if (f.star) {
        ctx.save(); ctx.translate(x, f.y); ctx.rotate(t / 4000 * f.sp + f.ph);
        ctx.beginPath();
        for (let i = 0; i < 3; i++) { ctx.moveTo(0, -f.r * 1.8); ctx.lineTo(0, f.r * 1.8); ctx.rotate(Math.PI / 3); }
        ctx.lineCap = 'round';
        ctx.lineWidth = 3.2; ctx.strokeStyle = 'rgba(26,24,22,.22)'; ctx.stroke();
        ctx.lineWidth = 1.6; ctx.strokeStyle = '#fff'; ctx.stroke();
        ctx.restore();
      } else {
        ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, 6.283); ctx.fill(); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  }

  const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, w, h); };

  const apply = () => {
    canvas.style.display = off ? 'none' : '';
    btn.textContent = off ? 'Snow on' : 'Snow off';
    btn.setAttribute('aria-pressed', String(!off));
    off ? stop() : start();
  };

  btn.addEventListener('click', () => {
    off = !off;
    try { localStorage.setItem(KEY, off ? '1' : ''); } catch (e) { /* ignore */ }
    apply();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (!off) start(); });
  window.addEventListener('resize', size);
  size();
  apply();
}
