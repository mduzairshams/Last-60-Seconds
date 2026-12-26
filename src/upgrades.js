export const RARITY = [['Common','#aab4c8',60,1],['Rare','#4da8ff',27,1.5],['Epic','#b778ff',10,2],['Legendary','#ffb627',3,3]];
const n = v => Math.round(v);
// [id, name, category, max level, text(power), apply(player, power, level), fixed rarity]
export const UPGRADES = [
 ['dmg','Heavy rounds','Offence',5,m=>`+${n(25*m)}% base damage`,(p,m)=>p.stats.damage+=3*m],
 ['rate','Quick trigger','Offence',5,m=>`${n(10*m)}% shorter attack delay`,(p,m)=>p.stats.delay*=1-.1*m],
 ['pierce','Piercing','Offence',3,()=>'Shots pass through 1 more enemy',p=>p.stats.pierce++,1,w=>!w.beam],
 ['multi','Split shot','Offence',3,()=>'+1 projectile',p=>p.stats.shots++,2],
 ['crit','Weak spots','Offence',5,m=>`+${n(8*m)}% critical chance`,(p,m)=>p.stats.crit+=.08*m],
 ['surge','Surge','Offence',3,()=>'Damage boost every 12 seconds',p=>p.stats.surge++,2],
 ['blast','Explosive ammo','Offence',3,()=>'Adds or widens explosions',p=>p.stats.blast+=30,2,w=>!w.chain],
 ['reload','Quick reload','Offence',3,()=>'18% faster reload',p=>p.stats.reload*=.82,0,w=>w.mag>0],
 ['hp','Vitality','Defence',5,m=>`+${n(20*m)} max health, healed`,(p,m)=>{p.stats.maxHp+=n(20*m);p.hp+=n(20*m)}],
 ['regen','Recovery','Defence',4,m=>`+${m} health per second`,(p,m)=>p.stats.regen+=m],
 ['shield','Energy shield','Defence',3,()=>'Recharging shield blocks a hit',(p,m,l)=>{p.stats.shieldEvery=11-l*2;p.shield=true},1],
 ['armor','Plating','Defence',4,m=>`${n(5*m)}% less damage taken`,(p,m)=>p.stats.armor=Math.min(.6,p.stats.armor+.05*m)],
 ['speed','Light boots','Mobility',4,m=>`+${n(14*m)} movement speed`,(p,m)=>p.stats.speed+=14*m],
 ['magnet','Magnet','Utility',4,m=>`+${n(30*m)} XP pickup radius`,(p,m)=>p.stats.magnet+=30*m],
 ['range','Long barrel','Utility',4,m=>`+${n(40*m)} attack range`,(p,m)=>p.stats.range+=40*m],
 ['greed','Salvager','Utility',3,m=>`+${n(15*m)}% credits this run`,(p,m)=>p.stats.greed+=.15*m],
 ['luck','Fortune','Utility',3,()=>'Better upgrade rarity',p=>p.stats.luck++,1],
];
export class UpgradeManager {
  reset() { this.levels = {}; }
  rarity(luck) {
    const w = RARITY.map((r, i) => r[2] * (i ? 1 + luck * .4 : 1));
    let x = Math.random() * w.reduce((a, b) => a + b);
    return w.findIndex(v => (x -= v) < 0);
  }
  roll(luck, w) {
    return UPGRADES.filter(u => (this.levels[u[0]] || 0) < u[3] && (!u[7] || u[7](w))).sort(() => Math.random() - .5).slice(0, 3)
      .map(u => ({ u, r: u[6] ?? this.rarity(luck), level: this.levels[u[0]] || 0 }));
  }
  apply({ u, r }, player) { const l = this.levels[u[0]] = (this.levels[u[0]] || 0) + 1; u[5](player, RARITY[r][3], l); }
}
