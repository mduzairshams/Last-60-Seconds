import { sfx } from './audio.js';
import * as wallet from './wallet.js';
// Owns every results animation so one stop() cancels them all. Rewards are saved before this runs.
let raf, canvas, box, ac, later;
const done = () => { stop(); wallet.collect(); };
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = n => Math.round(n).toLocaleString();
export function stop(finish = true) {
  cancelAnimationFrame(raf); clearTimeout(later); canvas?.remove(); box?.remove(); ac?.abort(); canvas = box = null;
  if (finish) count(Infinity); else wallet.sync();
}
function count(t) {
  let busy = false;
  document.querySelectorAll('[data-n]').forEach((el, i) => {
    const end = +el.dataset.n, dur = Math.min(1600, 500 + Math.sqrt(end) * 25), k = Math.max(0, Math.min(1, (t - i * 220) / dur));
    el.textContent = fmt(end * (1 - (1 - k) ** 3));
    if (k < 1) busy = true; else if (!el.classList.contains('pop')) { el.classList.add('pop'); if (t < Infinity) sfx.tick(); }
  });
  return busy;
}
export function results(record, score, prev, gain) {
  stop(false);
  if (still()) return count(Infinity);
  wallet.hold(gain);
  if (!record) later = setTimeout(wallet.collect, 1200);
  let start, rain = [];
  if (record) {
    canvas = document.body.appendChild(document.createElement('canvas')); canvas.id = 'gold';
    box = document.body.appendChild(document.createElement('div')); box.id = 'party';
    box.innerHTML = `<h1>New personal best!</h1><div></div><p>Previous ${fmt(prev)}, new ${fmt(score)}</p><button>Skip</button>`;
    ac = new AbortController();
    box.querySelector('button').addEventListener('click', () => done(), { signal: ac.signal });
    addEventListener('keydown', e => e.code === 'Escape' && done(), { signal: ac.signal });
    rain = Array.from({ length: innerWidth < 600 ? 110 : 220 }, () => ({ x: Math.random(), y: -Math.random() * 1.5, v: .15 + Math.random() * .3, r: 1 + Math.random() * 4, c: ['#ffd700', '#ffb627', '#fff1a8'][Math.random() * 3 | 0], p: Math.random() * 6 }));
    sfx.level(); setTimeout(() => canvas && sfx.end(true), 1200);
  }
  const frame = now => {
    start ??= now; const t = now - start, busy = count(t);
    if (canvas) {
      const W = canvas.width = innerWidth, H = canvas.height = innerHeight, c = canvas.getContext('2d');
      const fade = Math.min(1, t / 500, (6000 - t) / 1000);
      c.globalAlpha = Math.max(0, fade) * .55; c.fillStyle = '#05060a'; c.fillRect(0, 0, W, H);
      if (t > 500 && t < 800) { c.globalAlpha = (800 - t) / 1500; c.fillStyle = '#fff6c8'; c.fillRect(0, 0, W, H); }
      for (const d of rain) {
        const s = t / 1000, y = ((d.y + d.v * s) % 1.2) * H, x = d.x * W + Math.sin(s * 2 + d.p) * 25;
        if (t < 500 || y < 0) continue;
        c.globalAlpha = Math.max(0, fade) * (Math.sin(s * 8 + d.p) > .8 ? 1 : .7); c.fillStyle = d.c;
        c.beginPath(); c.arc(x, y, d.r, 0, 7); c.fill();
      }
      box.className = t > 3000 ? 'done' : t > 500 ? 'show' : '';
      box.children[1].textContent = fmt(score * (1 - (1 - Math.max(0, Math.min(1, (t - 1200) / 1800))) ** 3));
      box.style.opacity = Math.max(0, fade);
      if (t > 6000) return done();
    }
    if (canvas || busy) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
}
