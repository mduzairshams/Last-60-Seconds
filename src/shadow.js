import { SHADOW } from './config.js';
import { save } from './persistence.js';
import { sfx } from './audio.js';
// Never lower than a level already stored.
export const shadowLevel = () => Math.max(save.shadow, SHADOW.runs.filter(n => save.runs >= n).length);
export class Shadow {
  constructor(scene) { this.scene = scene; this.aura = scene.add.circle(0, 0, 34, 0x7c3aed, .25).setStrokeStyle(3, 0xa78bfa).setDepth(4).setVisible(false); }
  reset() { this.t = this.cd = this.puff = 0; this.duration = 4 + shadowLevel(); this.aura.setVisible(false); }
  activate(player) {
    if (this.t > 0 || this.cd > 0) return;
    this.t = this.duration; this.cd = SHADOW.cooldown; player.hidden = true;
    this.scene.cameras.main.flash(250, 60, 20, 110); this.scene.combat.burst(player.sprite.x, player.sprite.y, 0x8b5cf6, 16); sfx.shadow();
  }
  update(dt, player) {
    this.cd = Math.max(0, this.cd - dt);
    if (this.t <= 0) return;
    const s = player.sprite;
    this.t -= dt; s.setAlpha(.35).setTint(0x8b5cf6);
    this.aura.setVisible(true).setPosition(s.x, s.y).setScale(1 + Math.sin(this.t * 8) * .08);
    if ((this.puff -= dt) <= 0) { this.puff = .08; this.scene.combat.burst(s.x, s.y, 0x4c2a85, 1, 25, 2.5); }
    if (this.t <= 0) {
      this.t = 0; player.hidden = false; player.safe = .5; s.setTint(player.color).setAlpha(1); this.aura.setVisible(false);
      this.scene.combat.burst(s.x, s.y, 0xc4b5fd, 10);
    }
  }
}
