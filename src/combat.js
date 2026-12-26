import { weapon } from './weapons.js';
import { sfx } from './audio.js';
export class Pool {
  constructor(scene, tex, depth) { this.scene = scene; this.tex = tex; this.depth = depth; this.items = []; }
  get() {
    let o = this.items.find(i => !i.active);
    if (!o) this.items.push(o = this.scene.add.image(0, 0, this.tex).setDepth(this.depth));
    return o.setActive(true).setVisible(true).setAlpha(1);
  }
  free(o) { o.setActive(false).setVisible(false); }
  clear() { this.items.forEach(o => this.free(o)); }
}
export class Combat {
  constructor(scene) {
    this.scene = scene;
    this.shots = new Pool(scene, 'shot', 6); this.orbs = new Pool(scene, 'orb', 2); this.fx = new Pool(scene, 'dot', 7);
    this.lines = scene.add.graphics().setDepth(6);
    this.texts = Array.from({ length: 30 }, () => scene.add.text(0, 0, '', { fontFamily: 'Arial', fontSize: 18, fontStyle: 'bold', stroke: '#000', strokeThickness: 3 }).setDepth(8).setVisible(false));
  }
  reset(w = weapon()) {
    this.w = w; this.ammo = w.mag; this.shots.clear(); this.orbs.clear(); this.fx.clear(); this.lines.clear();
    this.texts.forEach(t => t.setVisible(false));
    this.cool = 0; this.boost = 0; this.boostT = 12; this.next = 0; this.fade = 0;
  }
  text(x, y, str, color) {
    this.texts[this.next++ % 30].setText(str).setColor(color).setPosition(x, y).setAlpha(1).setVisible(true);
  }
  burst(x, y, color, n, power = 150, size = 1) {
    for (let i = 0; i < n; i++) {
      const f = this.fx.get().setTexture('dot').setPosition(x, y).setTint(color).setScale(size);
      f.vx = (Math.random() * 2 - 1) * power; f.vy = (Math.random() * 2 - 1) * power; f.life = .4;
    }
  }
  damage(e, mult, enemies, onKill) {
    const st = this.st, crit = Math.random() < this.w.crit + st.crit - .05;
    const dmg = Math.round(this.w.damage * st.damage / 12 * mult * (crit ? 2 : 1) * (this.boost > 0 ? 1.6 : 1));
    e.hp -= dmg; e.flash = .08; e.setTintFill(0xffffff);
    this.text(e.x - 8, e.y - 22, dmg, crit ? '#ffd23f' : '#ffffff');
    if (e.hp > 0) return;
    enemies.free(e); this.burst(e.x, e.y, e.def.color, 8); sfx.kill();
    const o = this.orbs.get().setPosition(e.x, e.y); o.value = e.def.xp; o.pull = false; onKill(e.def);
  }
  explode(x, y, radius, mult, enemies, onKill) {
    this.burst(x, y, 0xffb627, 16, radius * 3, 2);
    this.lines.fillStyle(0xff8a3d, .35).fillCircle(x, y, radius); this.fade = .2;
    for (const e of enemies.items) if (e.active && Math.hypot(e.x - x, e.y - y) < radius + e.def.r) this.damage(e, mult, enemies, onKill);
  }
  fire(dt, p, enemies, world, onKill) {
    const w = this.w, st = this.st;
    if (st.surge && (this.boostT -= dt) <= 0) { this.boostT = 12; this.boost = 2 + st.surge; this.text(p.x - 30, p.y - 50, 'SURGE', '#ffd23f'); }
    this.boost -= dt;
    if ((this.cool -= dt) > 0) return;
    const range = w.range + st.range - 300;
    let best, bd = range;
    for (const e of enemies.items) { if (!e.active) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd && world.clear(p, e)) { bd = d; best = e; } }
    if (!best) return;
    this.cool = w.delay * st.delay / .5;
    if (w.mag && --this.ammo <= 0) { this.ammo = w.mag; this.cool = w.reload * st.reload; this.text(p.x - 35, p.y - 45, 'Reloading', '#aab4c8'); }
    sfx.gun(w.tone);
    const aim = Math.atan2(best.y - p.y, best.x - p.x), count = w.count + st.shots - 1;
    this.burst(p.x + Math.cos(aim) * 24, p.y + Math.sin(aim) * 24, w.color, 2, 50, 2);
    for (let i = 0; i < count; i++) {
      const a = aim + (i - (count - 1) / 2) * w.spread + (Math.random() - .5) * w.jitter, cx = Math.cos(a), cy = Math.sin(a);
      if (w.beam) {
        let len = 0; while (len < range && !world.blocked(p.x + cx * len, p.y + cy * len)) len += 10;
        this.lines.lineStyle(7, w.color, .5).lineBetween(p.x, p.y, p.x + cx * len, p.y + cy * len).lineStyle(2, 0xffffff).lineBetween(p.x, p.y, p.x + cx * len, p.y + cy * len); this.fade = .1;
        for (const e of enemies.items) {
          const t = (e.x - p.x) * cx + (e.y - p.y) * cy;
          if (e.active && t > 0 && t < len && Math.abs((e.y - p.y) * cx - (e.x - p.x) * cy) < e.def.r + 5) {
            const x = e.x, y = e.y; this.damage(e, 1, enemies, onKill); if (st.blast) this.explode(x, y, st.blast, .4, enemies, onKill);
          }
        }
        continue;
      }
      const s = this.shots.get().setPosition(p.x, p.y).setTint(w.color).setRotation(a).setScale(w.size * (w.speed > 600 ? 2 : 1), w.size * .8);
      s.vx = cx * w.speed; s.vy = cy * w.speed; s.life = s.max = range / w.speed; s.pierce = w.pierce + st.pierce;
      (s.seen ||= new Set()).clear();
    }
  }
  update(dt, player, enemies, onKill, onXp, world) {
    const p = player.sprite, st = this.st = player.stats, w = this.w;
    if ((this.fade -= dt) <= 0) this.lines.clear();
    this.fire(dt, p, enemies, world, onKill);
    const aoe = w.aoe + st.blast;
    for (const s of this.shots.items) {
      if (!s.active) continue;
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (w.aoe) this.burst(s.x, s.y, 0x888888, 1, 20);
      if ((s.life -= dt) <= 0 || world.blocked(s.x, s.y)) { if (aoe) this.explode(s.x, s.y, aoe, .6, enemies, onKill); this.shots.free(s); continue; }
      for (const e of enemies.items) {
        if (!e.active || s.seen.has(e) || Math.hypot(e.x - s.x, e.y - s.y) > e.def.r + 5 * w.size) continue;
        s.seen.add(e); e.kx = s.vx * .3; e.ky = s.vy * .3; this.burst(s.x, s.y, w.color, 3);
        const mult = w.falloff ? .6 + s.life / s.max : 1;
        this.damage(e, mult, enemies, onKill);
        if (aoe) this.explode(s.x, s.y, aoe, w.aoe ? .6 : .4, enemies, onKill);
        if (w.chain) {
          let left = w.chain;
          for (const n of enemies.items) {
            if (!left || !n.active || n === e || Math.hypot(n.x - s.x, n.y - s.y) > 130) continue;
            left--; this.lines.lineStyle(3, w.color).lineBetween(s.x, s.y, n.x, n.y); this.fade = .12; this.damage(n, .5, enemies, onKill);
          }
        }
        if (s.pierce-- <= 0) { this.shots.free(s); break; }
      }
    }
    for (const o of this.orbs.items) {
      if (!o.active) continue;
      const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy) || 1;
      if (d < st.magnet) o.pull = true;
      if (d < 20) { this.orbs.free(o); sfx.xp(); onXp(o.value); }
      else if (o.pull) { o.x += dx / d * 420 * dt; o.y += dy / d * 420 * dt; }
    }
    for (const f of this.fx.items) {
      if (!f.active) continue;
      f.x += f.vx * dt; f.y += f.vy * dt; f.setAlpha(f.life * 2.5);
      if ((f.life -= dt) <= 0) this.fx.free(f);
    }
    for (const t of this.texts) if (t.visible) { t.y -= 40 * dt; t.alpha -= 1.6 * dt; if (t.alpha <= 0) t.setVisible(false); }
  }
}
