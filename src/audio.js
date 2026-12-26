import { save } from './persistence.js';
let ctx;
export const unlock = () => { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); };
const tone = (f, to, len, type = 'square', vol = .04) => {
  if (!ctx || !save.sound) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
};
export const suspend = () => ctx?.suspend();
export const sfx = {
  shadow: () => tone(500, 80, .5, 'sine', .09),
  gun: f => tone(f, f / 2.5, f < 200 ? .18 : .06, f > 1000 ? 'sine' : 'square', .018), tick: () => tone(900, 1100, .03, 'sine', .03), kill: () => tone(220, 60, .12),
  hurt: () => tone(140, 50, .2, 'sawtooth', .08), xp: () => tone(700, 1200, .05, 'sine'),
  level: () => tone(330, 990, .35, 'triangle', .1), end: w => tone(w ? 440 : 300, w ? 1320 : 40, .8, 'triangle', .1),
};
