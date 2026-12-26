import { ARENA } from './config.js';
export class World {
  constructor(scene) { this.g = scene.add.graphics(); this.h = scene.add.graphics().setDepth(1); }
  load(a) {
    this.a = a; this.t = 0; const g = this.g.clear();
    g.fillStyle(a.floor).fillRect(0, 0, ARENA, ARENA).lineStyle(2, a.line);
    for (let i = 0; i <= ARENA; i += a.step) g.lineBetween(i, 0, i, ARENA).lineBetween(0, i, ARENA, i);
    for (let i = 0; i < 360; i++) g.fillStyle(a.line).fillRect(i * 373 % ARENA, i * 631 % ARENA, 4 + i % 9, 3 + i % 4);
    g.lineStyle(8, a.trim, .5).strokeRect(0, 0, ARENA, ARENA);
    for (const [x, y, w, h] of a.rects) {
      g.fillStyle(0, .4).fillRect(x + 8, y + 10, w, h).fillStyle(a.block).fillRect(x, y, w, h).lineStyle(3, a.trim).strokeRect(x, y, w, h);
      if (a.id === 'city') g.fillStyle(0x222228).fillRect(x + w * .25, y + h * .25, w * .5, h * .5);
      else if (a.id === 'waste') g.strokeCircle(x + w / 2, y + h / 2, Math.min(w, h) / 3);
      else g.lineStyle(2, a.trim, .5).lineBetween(x, y, x + w, y + h);
    }
  }
  blocked(x, y) { return this.a.rects.some(([l, t, w, h]) => x > l && x < l + w && y > t && y < t + h); }
  clear(a, b) { for (let i = 1; i < 12; i++) if (this.blocked(a.x + (b.x - a.x) * i / 12, a.y + (b.y - a.y) * i / 12)) return false; return true; }
  push(o, r) {
    let hit = false;
    for (const [l, t, w, h] of this.a.rects) {
      const dx = o.x - Math.max(l, Math.min(o.x, l + w)), dy = o.y - Math.max(t, Math.min(o.y, t + h)), d = Math.hypot(dx, dy);
      if (d >= r) continue;
      hit = true;
      if (d) { o.x += dx / d * (r - d); o.y += dy / d * (r - d); }
      else if (Math.min(o.x - l, l + w - o.x) < Math.min(o.y - t, t + h - o.y)) o.x = o.x < l + w / 2 ? l - r : l + w + r;
      else o.y = o.y < t + h / 2 ? t - r : t + h + r;
    }
    return hit;
  }
  hazards(dt, player) {
    this.t += dt; const on = this.t % 3 > 1.5, p = player.sprite, g = this.h.clear(); let hurt = false;
    for (const [x, y, r] of this.a.hazards) {
      g.fillStyle(0xc8ff4d, on ? .4 : .1).fillCircle(x, y, r).lineStyle(2, 0xc8ff4d, .7).strokeCircle(x, y, r);
      if (on && Math.hypot(p.x - x, p.y - y) < r && player.hit(10)) hurt = true;
    }
    return hurt;
  }
}
