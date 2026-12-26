import Phaser from 'phaser';
import { ARENA, DURATION, CHARACTERS, ARENAS, SKINS, PERMS, ACHIEVEMENTS } from './config.js';
import { weapon } from './weapons.js';
import { stop } from './fx.js';
import { Shadow, shadowLevel } from './shadow.js';
import { World } from './world.js';
import { save, persist, buy } from './persistence.js';
import { sfx, unlock, suspend } from './audio.js';
import { Player } from './player.js';
import { EnemyManager } from './enemies.js';
import { Combat } from './combat.js';
import { UpgradeManager } from './upgrades.js';
import { UI } from './ui.js';

const ART = ['..XXXX..', '.XXXXXX.', 'XXoXXoXX', 'XXXXXXXX', 'XXXXXXXX', '.XXXXXX.', '.XX..XX.', '.X....X.'];
const COLORS = { hero: '#ffffff', runner: '#7dff6b', brute: '#ff8a3d', swarm: '#c77dff', hunter: '#ff3d5a' };

export class GameScene extends Phaser.Scene {
  create() {
    for (const key in COLORS) {
      const t = this.textures.createCanvas(key, 8, 8), c = t.getContext();
      ART.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') { c.fillStyle = ch === 'o' ? '#0b1026' : COLORS[key]; c.fillRect(x, y, 1, 1); } }));
      t.refresh();
    }
    for (const [key, r, color] of [['shot', 6, 0x56f0ff], ['orb', 5, 0xffd23f], ['dot', 3, 0xffffff]]) {
      const g = this.make.graphics({ add: false });
      g.fillStyle(color, .25).fillCircle(r * 2, r * 2, r * 2).fillStyle(color).fillCircle(r * 2, r * 2, r);
      g.generateTexture(key, r * 4, r * 4); g.destroy();
    }
    this.world = new World(this);
    this.player = new Player(this); this.enemies = new EnemyManager(this);
    this.combat = new Combat(this); this.upgrades = new UpgradeManager();
    this.ui = new UI((a, v) => this.action(a, v));
    this.cameras.main.startFollow(this.player.sprite, false, .15, .15);
    this.shadow = new Shadow(this);
    const fit = () => { const { width: w, height: h } = this.scale; this.cameras.main.setSize(w, h).setZoom(Math.max(w / ARENA, h / ARENA, .65, Math.max(w, h) / 1300)).setBounds(0, 0, ARENA, ARENA); };
    this.scale.on('resize', fit); fit();
    this.bindInput(); this.reset(); this.state = 'menu'; this.ui.menu();
  }
  bindInput() {
    const ac = new AbortController(), o = { signal: ac.signal };
    const keys = this.keys = new Set(), stick = document.querySelector('#stick'), nub = stick.firstElementChild;
    const touch = this.touch = { x: 0, y: 0, id: null };
    addEventListener('keydown', e => {
      const live = ['play', 'paused', 'level'].includes(this.state);
      if (e.code.startsWith('Arrow') && live || e.code === 'Space' && live) e.preventDefault();
      if (['Space', 'Escape', 'KeyP'].includes(e.code)) { if (!e.repeat) this.action(this.state === 'paused' ? 'resume' : 'pause'); }
      else if (this.state === 'level') {
        const c = [...document.querySelectorAll('.card')], i = c.indexOf(document.activeElement);
        if (/^Digit[123]$/.test(e.code)) this.action('pick', e.code.at(-1) - 1);
        else if (e.code.startsWith('Arrow')) c[(i + (/Left|Up/.test(e.code) ? c.length - 1 : 1)) % c.length]?.focus();
      } else if (e.code === 'KeyQ') { if (!e.repeat) this.action('shadow'); }
      else keys.add(e.code);
    }, o);
    addEventListener('keyup', e => { if (e.code === 'Space' && ['play', 'paused', 'level'].includes(this.state)) e.preventDefault(); keys.delete(e.code); }, o);
    const release = () => { touch.id = null; touch.x = touch.y = 0; stick.hidden = true; };
    this.release = () => { release(); keys.clear(); };
    addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' || this.state !== 'play' || touch.id !== null || e.target.closest('button')) return;
      touch.id = e.pointerId; touch.ox = e.clientX; touch.oy = e.clientY; nub.style.transform = '';
      stick.style.left = `${e.clientX}px`; stick.style.top = `${e.clientY}px`; stick.hidden = false;
    }, o);
    addEventListener('pointerdown', e => { if (e.target.closest('#shadow')) this.action('shadow'); }, o);
    addEventListener('pointermove', e => {
      if (e.pointerId !== touch.id) return;
      const dx = e.clientX - touch.ox, dy = e.clientY - touch.oy, k = Math.max(45, Math.hypot(dx, dy));
      touch.x = dx / k; touch.y = dy / k; nub.style.transform = `translate(${touch.x * 40}px,${touch.y * 40}px)`;
    }, o);
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === touch.id) release(); }, o);
    addEventListener('blur', () => this.action('pause'), o);
    document.addEventListener('visibilitychange', () => document.hidden && this.action('pause'), o);
    this.dir = { x: 0, y: 0 };
    this.events.once('destroy', () => { ac.abort(); document.removeEventListener('click', this.ui.click); });
  }
  reset() {
    this.time60 = 0; this.kills = 0; this.level = 1; this.xp = 0; this.need = 4;
    const char = CHARACTERS.find(c => c.id === save.char) || CHARACTERS[0], skin = SKINS.find(k => k.id === save.skin);
    this.world.load(ARENAS.find(m => m.id === save.map) || ARENAS[0]);
    this.player.reset({ ...char, color: skin?.color ?? char.color });
    const st = this.player.stats;
    for (const [id, , stat, step] of PERMS) {
      const l = save.perm[id] || 0;
      if (id === 'shield') { if (l) { st.shieldEvery = 14 - l; this.player.shield = true; } } else st[stat] += step * l;
    }
    this.player.hp = st.maxHp;
    this.shadow.reset(); this.enemies.seen = null;
    this.enemies.reset(1 + Math.min(save.wins, 8) * .05);
    this.combat.reset(weapon(save.weapon)); this.upgrades.reset();
    this.run = { shards: 0, power: 0, xp: 0, hurt: false };
  }
  action(a, v) {
    const s = this.state;
    if (a === 'shadow') { if (s === 'play') this.shadow.activate(this.player); return; }
    stop(false);
    if (a === 'arsenal') { this.state = 'menu'; return this.ui.arsenal(v); }
    if (a === 'weapon') {
      const w = weapon(v);
      if (!save.weapons.includes(v)) { if (!buy(w.money, w.cost)) return; save.weapons.push(v); }
      save.weapon = v; persist(); return this.ui.arsenal(v);
    }
    if (a === 'play') { unlock(); this.release(); this.reset(); this.resume(); }
    else if (a === 'pause' && s === 'play') { this.state = 'paused'; this.release(); suspend(); this.ui.paused(); }
    else if (a === 'resume' && s === 'paused') { unlock(); this.resume(); }
    else if (a === 'pick' && s === 'level' && this.choices[v]) { this.upgrades.apply(this.choices[v], this.player); this.resume(); }
    else if (a === 'menu') { this.state = 'menu'; this.ui.menu(); }
    else if (a === 'chars') this.ui.chars();
    else if (a === 'settings') this.ui.settings();
    else if (a === 'toggle') { save[v] = !save[v]; persist(); this.ui.settings(); }
    else if (a === 'vault') { this.state = 'menu'; this.ui.vault(); }
    else if (a === 'char' || a === 'map' || a === 'skin') {
      const [list, owned, money] = { char: [CHARACTERS, 'owned', 'credits'], map: [ARENAS, 'maps', 'shards'], skin: [SKINS, 'skins', 'tokens'] }[a];
      const item = list.find(x => x.id === v);
      if (!save[owned].includes(v)) { if (!buy(money, item.cost)) return; save[owned].push(v); }
      save[a] = v; persist(); a === 'char' ? this.ui.chars() : this.ui.vault();
    } else if (a === 'perm') {
      const l = save.perm[v] || 0;
      if (l < 5 && buy('credits', 40 * (l + 1))) { save.perm[v] = l + 1; persist(); this.ui.vault(); }
    }
  }
  resume() { this.state = 'play'; this.ui.show(''); this.ui.hud.hidden = false; document.activeElement?.blur(); }
  end(win) {
    this.state = 'over'; this.release(); sfx.end(win);
    const time = Math.floor(Math.min(this.time60, DURATION));
    const R = this.run, score = this.kills * 10 + time * 5 + (win ? 1000 : 0), prev = save.best;
    const bonus = 1 + this.player.stats.greed;
    const lines = [['Enemies, by difficulty', 'credits', Math.round(R.power / 2 * bonus)], ['Survival milestones', 'credits', Math.floor(time / 15) * 5]];
    if (win) lines.push(['Victory', 'credits', 30], ['Victory', 'shards', 1]);
    if (R.shards) lines.push(['Rare drops', 'shards', R.shards]);
    save.best = Math.max(save.best, score); save.runs++;
    const before = save.shadow; save.shadow = shadowLevel(); this.shadow.t = 0; save.kills += this.kills; save.xp += R.xp; if (win) save.wins++;
    const got = [];
    for (const [id, name, , goal, f, tokens] of ACHIEVEMENTS) {
      if (save.ach.includes(id) || f(save, { time, win, hurt: R.hurt }) < goal) continue;
      save.ach.push(id); got.push(name); lines.push([name, 'tokens', tokens]);
    }
    for (const [, money, value] of lines) save[money] += value;
    save.last = score;
    const record = persist() && score > prev;
    this.ui.result({ win, time, score, record, prev, shadow: save.shadow > before && save.shadow, lines, got, kills: this.kills });
  }
  update(_, ms) {
    if (this.state !== 'play') return;
    const dt = Math.min(ms, 50) / 1000, k = this.keys, d = this.dir, P = this.player;
    const has = (a, b) => k.has(a) || k.has(b) ? 1 : 0;
    d.x = has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft'); d.y = has('KeyS', 'ArrowDown') - has('KeyW', 'ArrowUp');
    if (d.x && d.y) { d.x *= .707; d.y *= .707; }
    if (this.touch.id !== null) { d.x = this.touch.x; d.y = this.touch.y; }
    this.time60 += dt;
    P.update(dt, d); this.world.push(P.sprite, 16);
    const hp = P.hp;
    this.world.hazards(dt, P);
    this.shadow.update(dt, P);
    this.enemies.update(dt, this.time60, P, this.world);
    this.combat.update(dt, P, this.enemies, def => { this.kills++; this.run.power += def.xp; if (def.xp >= 3 && Math.random() < .07) this.run.shards++; }, n => { this.xp += n; this.run.xp += n; }, this.world);
    for (const e of this.enemies.items) {
      if (!P.hidden && e.active && Math.hypot(e.x - P.sprite.x, e.y - P.sprite.y) < e.def.r + 13 && P.hit(e.def.dmg)) {
        sfx.hurt(); if (save.shake) this.cameras.main.shake(120, .008);
        e.kx = (e.x - P.sprite.x) * 12; e.ky = (e.y - P.sprite.y) * 12;
      }
    }
    if (P.hp < hp - .01) this.run.hurt = true;
    this.ui.ability(this.shadow);
    this.ui.update(this.time60, P.hp, P.stats.maxHp, Math.min(this.xp, this.need), this.need, this.kills, this.level);
    if (P.hp <= 0) return this.end(false);
    if (this.time60 >= DURATION) return this.end(true);
    if (this.xp >= this.need) {
      this.xp -= this.need; this.need += 3; this.level++;
      this.choices = this.upgrades.roll(P.stats.luck, this.combat.w);
      if (this.choices.length) { this.state = 'level'; this.release(); sfx.level(); this.ui.levelUp(this.choices); }
    }
  }
}
