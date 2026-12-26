// One shared wallet. It only displays: balances are saved before any animation runs.
import { save } from './persistence.js';
import { sfx } from './audio.js';
export const ICONS = { credits: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6l4 6-4 6-4-6z" fill="#fff8"/></svg>', shards: '<svg viewBox="0 0 24 24"><path d="M12 2l7 7-7 13-7-13z"/><path d="M12 2l2 7-2 13z" fill="#fff6"/></svg>' };
const el = document.body.appendChild(document.createElement('div'));
el.id = 'wallet';
el.innerHTML = Object.entries(ICONS).map(([k, i]) => `<span class="${k}" title="${k}">${i}<b></b></span>`).join('');
let gain = {}, timers = [], frames = {}, flyers = [];
const put = (k, v) => { el.querySelector(`.${k} b`).textContent = Math.round(v).toLocaleString(); };
export function sync() {
  timers.forEach(clearTimeout); Object.values(frames).forEach(cancelAnimationFrame); flyers.forEach(f => f.remove());
  timers = []; flyers = []; gain = {};
  for (const k in ICONS) { put(k, save[k]); el.querySelector(`.${k}`).classList.remove('pulse'); }
}
export function hold(g) { sync(); gain = g; for (const k in ICONS) put(k, save[k] - (g[k] || 0)); }
function countUp(k, from) {
  const chip = el.querySelector(`.${k}`); let start; chip.classList.add('pulse'); sfx.tick();
  const step = now => {
    start ??= now; const p = Math.min(1, (now - start) / 900);
    put(k, from + (save[k] - from) * (1 - (1 - p) ** 3));
    if (p < 1) frames[k] = requestAnimationFrame(step); else chip.classList.remove('pulse');
  };
  frames[k] = requestAnimationFrame(step);
}
export function collect() {
  Object.keys(ICONS).filter(k => gain[k] > 0).forEach((k, n) => timers.push(setTimeout(() => {
    const a = document.querySelector(`#earn-${k} svg`)?.getBoundingClientRect(), b = el.querySelector(`.${k} svg`).getBoundingClientRect();
    if (a) for (let i = 0; i < Math.min(8, gain[k]); i++) {
      const f = document.body.appendChild(document.createElement('i'));
      f.className = `fly ${k}`; f.innerHTML = ICONS[k]; flyers.push(f);
      const spread = (i % 2 ? 1 : -1) * (20 + i * 9);
      f.animate([{ transform: `translate(${a.x}px,${a.y}px)` }, { transform: `translate(${a.x + spread}px,${a.y - 50}px) scale(1.4)`, offset: .35 }, { transform: `translate(${b.x}px,${b.y}px) scale(.7)` }],
        { duration: 750, delay: i * 60, easing: 'ease-in-out', fill: 'both' }).onfinish = () => f.remove();
    }
    timers.push(setTimeout(countUp, a ? 750 : 0, k, save[k] - gain[k]));
  }, n * 800)));
}
sync();
