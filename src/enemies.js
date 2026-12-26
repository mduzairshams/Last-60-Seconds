import Phaser from 'phaser';
import { ARENA, ENEMIES, PHASES } from './config.js';
import { Pool } from './combat.js';
export class EnemyManager {
  constructor(scene) { this.scene = scene; this.pool = new Pool(scene, 'runner', 4); }
  get items() { return this.pool.items; }
  free(e) { this.pool.free(e); }
  reset(mult) { this.pool.clear(); this.timer = .5; this.mult = mult; }
  spawn(type, x, y, time) {
    const d = ENEMIES[type], e = this.pool.get();
    e.setTexture(type).setScale(d.scale).setPosition(x, y).clearTint();
    e.def = d; e.wander = Math.random() * 6.283; e.detour = 0; e.side = Math.random() < .5 ? -1 : 1; e.hp = d.hp * (1 + time / 70) * this.mult; e.kx = e.ky = e.flash = 0;
  }
  update(dt, time, player, world) {
    // while the player is hidden, spawns use the last seen spot and enemies drift aimlessly
    const hidden = player.hidden, p = player.sprite;
    if (!hidden || !this.seen) this.seen = { x: p.x, y: p.y };
    const c = this.seen, view = this.scene.cameras.main.worldView;
    const ring = Phaser.Math.Clamp(Math.hypot(view.width, view.height) / 2 + 30, 450, 800);
    if ((this.timer -= dt) <= 0) {
      const phase = PHASES.find(f => time < f.until) || PHASES.at(-1);
      this.timer = phase.interval / this.mult;
      const type = phase.types[Math.random() * phase.types.length | 0];
      // spawn on a ring around the player, clamped to the arena but never on top of them
      let x, y, a = Math.random() * 6.283;
      do { x = Phaser.Math.Clamp(c.x + Math.cos(a) * ring, 0, ARENA); y = Phaser.Math.Clamp(c.y + Math.sin(a) * ring, 0, ARENA); a += 1; }
      while (Math.hypot(x - p.x, y - p.y) < 300);
      for (let i = 0, n = type === 'swarm' ? 6 : 1; i < n; i++) this.spawn(type, x + (i % 3) * 22, y + (i / 3 | 0) * 22, time);
    }
    for (const e of this.pool.items) {
      if (!e.active) continue;
      const dx = p.x - e.x, dy = p.y - e.y, len = Math.hypot(dx, dy) || 1;
      const turn = (e.detour -= dt) > 0 ? e.side * 1.45 : 0, a = (hidden ? e.wander : Math.atan2(dy, dx)) + turn, speed = e.def.speed * (hidden ? .35 : 1);
      e.x += (Math.cos(a) * speed + e.kx) * dt; e.y += (Math.sin(a) * speed + e.ky) * dt;
      if (world.push(e, e.def.r) && e.detour <= 0) { e.detour = .7; if (Math.random() < .25) e.side *= -1; }
      e.kx *= .85; e.ky *= .85; if (!hidden) e.setFlipX(dx < 0);
      if (e.flash > 0 && (e.flash -= dt) <= 0) e.clearTint();
    }
  }
}
