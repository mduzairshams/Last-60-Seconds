import { ARENA } from './config.js';
export const newStats = mod => {
  const s = { maxHp: 100, speed: 200, damage: 12, delay: .5, shots: 1, pierce: 0, range: 300, crit: .05, regen: 0, shieldEvery: 0, magnet: 80, surge: 0, armor: 0, luck: 0, greed: 0, blast: 0, reload: 1 };
  for (const k in mod) s[k] += mod[k];
  return s;
};
export class Player {
  constructor(scene) {
    this.sprite = scene.add.image(0, 0, 'hero').setScale(3.5).setDepth(5);
    this.ring = scene.add.circle(0, 0, 28).setStrokeStyle(3, 0x56f0ff).setDepth(5);
  }
  reset(char) {
    this.stats = newStats(char.mod); this.hp = this.stats.maxHp;
    this.shield = false; this.shieldT = 0; this.safe = 0;
    this.hidden = false; this.color = char.color;
    this.sprite.setPosition(ARENA / 2, ARENA / 2).setTint(char.color).setAlpha(1);
  }
  update(dt, dir) {
    const s = this.sprite, st = this.stats;
    s.x = Math.min(ARENA - 20, Math.max(20, s.x + dir.x * st.speed * dt));
    s.y = Math.min(ARENA - 20, Math.max(20, s.y + dir.y * st.speed * dt));
    s.angle = dir.x || dir.y ? Math.sin(performance.now() / 60) * 8 : 0;
    this.hp = Math.min(st.maxHp, this.hp + st.regen * dt);
    if (st.shieldEvery && !this.shield && (this.shieldT += dt) >= st.shieldEvery) { this.shield = true; this.shieldT = 0; }
    this.safe -= dt;
    this.ring.setPosition(s.x, s.y).setVisible(this.shield);
    s.setAlpha(this.safe > 0 ? .5 : 1);
  }
  hit(dmg) {
    if (this.safe > 0) return false;
    this.safe = .6;
    if (this.shield) this.shield = false; else this.hp -= dmg * (1 - this.stats.armor);
    return true;
  }
}
