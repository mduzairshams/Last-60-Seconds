import { CHARACTERS, ARENAS, SKINS, PERMS, ACHIEVEMENTS } from './config.js';
import { RARITY } from './upgrades.js';
import { save } from './persistence.js';
import { WEAPONS, weapon } from './weapons.js';
import { shadowLevel } from './shadow.js';
import { SHADOW } from './config.js';
import * as fx from './fx.js';
import { sync, ICONS } from './wallet.js';
const gun = w => `<svg class="gun" viewBox="0 0 64 32" style="--c:${hex(w.color)}"><path d="${GUNS[w.id]}"/></svg>`;
const GUNS = { pistol: 'M14 9h32v8H30l-3 11h-9l3-11h-7z', rifle: 'M4 10h40V8h4v2h14v5H40l2 12h-8l-3-12h-6l-4 10h-8l3-10H4z', shotgun: 'M3 9h58v4H3zM20 15h30v4H20zM3 13h18l-7 13H3z', sniper: 'M2 14h62v3H34l-4 4h-8l-6 7H6l4-11zM18 5h22v6H18z', smg: 'M12 9h38v9H38v12h-7V18h-7l-3 9h-8l3-9h-4z', laser: 'M8 8h32l8 5h14v5H48l-8 5H26l-3 7h-9l3-9H8z', rocket: 'M4 8h46l12 8-12 8H36l-2 7h-8v-7H4z', plasma: 'M6 12h18a12 12 0 0124 0h14v10H46l-6 8H22l-4-8H6z' };
const $ = s => document.querySelector(s);
const btn = (a, label, cls = '') => `<button data-a="${a}" class="${cls}">${label}</button>`;
const hex = c => '#' + c.toString(16).padStart(6, '0');
const svg = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const ICON = { Offence: 'M14 3h7v7L10 21l-7-7z', Defence: 'M12 2l9 4v6c0 5-4 8-9 10-5-2-9-5-9-10V6z', Mobility: 'M13 2L4 14h6l-1 8 11-13h-7z', Utility: 'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z' };
const MONEY = { credits: ['Credits', '#ffd166', 'M12 2a10 10 0 100 20 10 10 0 100-20z'], shards: ['Shards', '#56e0ff', 'M12 2l7 9-7 11-7-11z'], tokens: ['Tokens', '#d49bff', ICON.Utility] };
const cash = (k, v) => `<span class="cash" style="color:${MONEY[k][1]}" title="${MONEY[k][0]}">${svg(MONEY[k][2])}${v} ${MONEY[k][0]}</span>`;
const card = (a, color, body) => `<button class="card" data-a="${a}" style="--c:${color}">${body}</button>`;
const state = (owned, on, money, cost) => `<span>${on ? 'Equipped' : owned ? 'Equip' : 'Unlock: ' + cash(money, cost)}</span>`;
const preview = a => `<svg class="map" viewBox="0 0 2200 2200" style="background:${hex(a.floor)}">${a.rects.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${hex(a.trim)}"/>`).join('')}${a.hazards.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c8ff4d88"/>`).join('')}</svg>`;
export class UI {
  constructor(onAction) {
    this.ui = $('#ui'); this.hud = $('#hud');
    this.hud.innerHTML = `<div id="time"></div><div class="bar"><i id="hp"></i></div><div class="bar"><i id="xp"></i></div><div id="info"></div><button id="pause" data-a="pause">Pause</button><button id="shadow" aria-label="Shadow Mode (Q)"><b></b><small></small></button>`;
    this.click = e => { const b = e.target.closest('[data-a]'); if (b) onAction(...b.dataset.a.split(':')); };
    document.addEventListener('click', this.click);
  }
  show(html, title) { this.ui.innerHTML = html ? `<div class="panel">${title ? `<h2>${title}</h2>` : ''}${html}</div>` : ''; this.ui.querySelector('.again, button')?.focus(); sync(); }
  menu() {
    this.hud.hidden = true;
    this.show(`<h1>Last 60<br>Seconds</h1><p>Move to survive. Your blaster aims itself.</p><p>Best score <b>${save.best}</b></p>${btn('play', 'Play', 'main')}<div class="row">${btn('arsenal', 'Weapon arsenal')}${btn('chars', 'Characters')}${btn('vault', 'Rewards and inventory')}${btn('settings', 'Settings')}</div>`);
  }
  chars() {
    this.show(`<div class="row">${CHARACTERS.map(c => card(`char:${c.id}`, hex(c.color), `<b>${c.name}</b><small>${c.text}</small>${state(save.owned.includes(c.id), save.char === c.id, 'credits', c.cost)}`)).join('')}</div>${btn('menu', 'Back')}`, 'Characters');
  }
  vault() {
    this.show(`${cash('tokens', save.tokens)}${this.shadowInfo()}<h3>Arenas</h3><div class="row">${ARENAS.map(a => card(`map:${a.id}`, hex(a.trim), `${preview(a)}<b>${a.name}</b>${state(save.maps.includes(a.id), save.map === a.id, 'shards', a.cost)}`)).join('')}</div>
      <h3>Permanent upgrades</h3><div class="row">${PERMS.map(([id, name]) => { const l = save.perm[id] || 0; return card(`perm:${id}`, '#7dff9b', `<b>${name}</b><small>Level ${l} of 5</small><span>${l < 5 ? cash('credits', 40 * (l + 1)) : 'Maxed'}</span>`); }).join('')}</div>
      <h3>Skins (looks only)</h3><div class="row">${SKINS.map(s => card(`skin:${s.id}`, s.color ? hex(s.color) : '#56e0ff', `<b>${s.name}</b>${state(save.skins.includes(s.id), save.skin === s.id, 'tokens', s.cost)}`)).join('')}</div>
      <h3>Achievements</h3><ul>${ACHIEVEMENTS.map(([id, name, text, goal, f, t]) => `<li class="${save.ach.includes(id) ? 'done' : ''}"><b>${name}</b> ${text}. ${save.ach.includes(id) ? 'Unlocked' : `${Math.min(goal, f(save, {}) || 0)}/${goal}`} ${cash('tokens', t)}</li>`).join('')}</ul>${btn('chars', 'Characters')}${btn('menu', 'Back')}`, 'Rewards and inventory');
  }
  arsenal(id = save.weapon) {
    const w = weapon(id), eq = weapon(save.weapon), owned = save.weapons.includes(w.id);
    const stats = x => [x.damage * x.count, +(1 / x.delay).toFixed(1), x.range, x.speed || 'Instant', x.count, `${x.crit * 100 | 0}%`, x.aoe || '-', x.pierce, x.reload ? x.reload + 's' : '-'];
    const a = stats(w), b = stats(eq);
    this.show(`<div class="preview">${gun(w)}<h3>${w.name} (${w.rarity})</h3><p>${w.text}</p></div><table><tr><th></th><th>This</th><th>Equipped</th></tr>${['Damage per shot', 'Shots per second', 'Range', 'Projectile speed', 'Projectiles', 'Critical chance', 'Blast radius', 'Penetration', 'Reload'].map((n, i) => `<tr><td>${n}</td><td>${a[i]}</td><td>${b[i]}</td></tr>`).join('')}</table>${save.weapon === w.id ? '<p>Equipped</p>' : btn(`weapon:${w.id}`, owned ? 'Equip' : `Unlock: ${cash(w.money, w.cost)}`, 'main')}<div class="row">${WEAPONS.map(x => card(`arsenal:${x.id}`, hex(x.color), `${gun(x)}<b>${x.name}</b><small>${save.weapon === x.id ? 'Equipped' : save.weapons.includes(x.id) ? 'Owned' : cash(x.money, x.cost)}</small>`)).join('')}</div>${btn('menu', 'Back')}`, 'Weapon arsenal');
  }
  settings() { this.show(`${btn('toggle:sound', `Sound: ${save.sound ? 'on' : 'off'}`)}${btn('toggle:shake', `Screen shake: ${save.shake ? 'on' : 'off'}`)}<p>Space or Esc pauses. Keys 1 to 3 pick an upgrade.</p>${btn('menu', 'Back')}`, 'Settings'); }
  levelUp(list) {
    this.show(`<div class="row">${list.map(({ u, r, level }, i) => card(`pick:${i}`, RARITY[r][1], `<em>${RARITY[r][0]}</em>${svg(ICON[u[2]])}<b>${u[1]}</b><small>${u[2]}</small><p>${u[4](RARITY[r][3])}</p><span>Level ${level} → ${level + 1}</span>`)).join('')}</div>`, 'Choose an upgrade');
  }
  paused() { this.show(`${btn('resume', 'Resume', 'main')}${btn('play', 'Restart')}${btn('menu', 'Main menu')}`, 'Paused'); }
  result(r) {
    this.hud.hidden = true;
    const gain = {};
    for (const [, k, v] of r.lines) gain[k] = (gain[k] || 0) + v;
    const earned = (k, name) => `<div id="earn-${k}" class="${k}">${ICONS[k]}<b>+<span data-n="${gain[k] || 0}">0</span></b><small>${name}</small></div>`;
    this.show(`<div class="score" data-n="${r.score}">0</div><small>Final score</small>${r.record ? '<p class="record">New personal best</p>' : ''}
      <div class="stats"><p><b data-n="${r.kills}">0</b> enemies defeated</p><p><b data-n="${r.time}">0</b> seconds survived</p></div>
      <div class="earned">${earned('credits', 'Credits')}${earned('shards', 'Energy Shards')}</div>
      ${r.shadow ? `<p class="toast">Shadow Mode level ${r.shadow}: ${4 + r.shadow} seconds</p>` : ''}
      ${r.got.length ? `<p class="toast">Achievement unlocked: <b>${r.got.join(', ')}</b></p>` : ''}
      ${btn('play', 'Play again', 'again')}<div class="row small">${btn('arsenal', 'Weapons')}${btn('vault', 'Spend rewards')}${btn('menu', 'Main menu')}</div>`, r.win ? 'Survival complete!' : 'Game over');
    fx.results(r.record, r.score, r.prev, gain);
  }
  ability(s) {
    const el = $('#shadow'), on = s.t > 0, wait = !on && s.cd > 0;
    el.className = on ? 'on' : wait ? 'wait' : 'ready';
    el.style.setProperty('--p', `${(on ? s.t / s.duration : 1 - s.cd / SHADOW.cooldown) * 360}deg`);
    el.children[0].textContent = on ? Math.ceil(s.t) : wait ? Math.ceil(s.cd) : `${s.duration}s`;
    el.children[1].textContent = on ? 'Hidden' : wait ? 'Recharging' : 'Shadow (Q)';
  }
  shadowInfo() {
    const l = shadowLevel(), next = SHADOW.runs[l];
    return `<h3>Shadow Mode, level ${l}</h3><p>Duration ${4 + l} seconds. ${next ? `Next: ${5 + l} seconds` : 'Fully upgraded'}</p><progress max="${next || 1}" value="${next ? save.runs : 1}"></progress><p>Runs completed: ${save.runs}${next ? ` / ${next}` : ''}</p>`;
  }
  update(time, hp, max, xp, need, kills, level) {
    const t = Math.ceil(60 - time);
    $('#time').textContent = t; $('#time').className = t <= 15 ? 'hot' : '';
    $('#hp').style.width = `${Math.max(0, hp / max) * 100}%`; $('#xp').style.width = `${xp / need * 100}%`;
    $('#info').textContent = `Level ${level}, ${kills} kills`;
  }
}
