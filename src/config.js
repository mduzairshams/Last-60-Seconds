export const DURATION = 60, ARENA = 2200;
export const SHADOW = { cooldown: 25, runs: [0, 5, 15, 30, 50] }; // level N lasts 4 + N seconds
export const ENEMIES = {
  runner: { hp: 18, speed: 125, dmg: 8, r: 12, scale: 3, color: 0x7dff6b, xp: 1 },
  brute:  { hp: 110, speed: 52, dmg: 22, r: 22, scale: 5, color: 0xff8a3d, xp: 4 },
  swarm:  { hp: 8, speed: 88, dmg: 4, r: 9, scale: 2, color: 0xc77dff, xp: 1 },
  hunter: { hp: 40, speed: 155, dmg: 14, r: 14, scale: 3.5, color: 0xff3d5a, xp: 3 },
};
// interval = seconds between spawns; types are picked at random (repeats add weight)
export const PHASES = [
  { until: 15, interval: .8, types: ['runner'] },
  { until: 30, interval: .6, types: ['runner', 'runner', 'swarm'] },
  { until: 45, interval: .55, types: ['runner', 'swarm', 'brute', 'hunter'] },
  { until: 60, interval: .4, types: ['runner', 'swarm', 'brute', 'hunter', 'hunter'] },
];
export const CHARACTERS = [
  { id: 'rookie', name: 'Rookie', cost: 0, text: 'No bonus', color: 0x56f0ff, mod: {} },
  { id: 'scout', name: 'Scout', cost: 60, text: '+15% movement speed', color: 0xffd23f, mod: { speed: 30 } },
  { id: 'tank', name: 'Warden', cost: 150, text: '+50 maximum health', color: 0x7dff6b, mod: { maxHp: 50 } },
  { id: 'gunner', name: 'Gunner', cost: 300, text: '+1 projectile', color: 0xff3d7f, mod: { shots: 1 } },
];
// rects are [x,y,w,h]; hazards are [x,y,radius]. Gaps stay wide enough to walk through.
export const ARENAS = [
 { id:'lab', name:'Abandoned Lab', cost:0, floor:0x101c2c, line:0x1c3148, block:0x4f7f99, trim:0x7ef0ff, step:55,
   rects:[[240,240,180,50],[680,240,180,50],[240,810,180,50],[680,810,180,50],[150,500,60,100],[890,500,60,100]], hazards:[] },
 { id:'neon', name:'Neon Underground', cost:3, floor:0x150f2b, line:0x33215c, block:0x50348c, trim:0xff4fd8, step:110,
   rects:[[260,260,70,70],[515,200,70,70],[770,260,70,70],[200,515,70,70],[830,515,70,70],[260,770,70,70],[515,830,70,70],[770,770,70,70]], hazards:[] },
 { id:'city', name:'Ruined City', cost:6, floor:0x1d1c1f, line:0x34313a, block:0x8a5a46, trim:0xf2b36b, step:137,
   rects:[[180,200,150,70],[700,170,70,150],[330,760,70,150],[760,800,150,70],[360,350,60,60],[690,690,60,60],[130,540,150,40],[830,500,150,40]], hazards:[] },
 { id:'waste', name:'Toxic Wasteland', cost:10, floor:0x131f17, line:0x203526, block:0x6b7d35, trim:0xc8ff4d, step:80,
   rects:[[230,330,60,60],[800,230,60,60],[250,780,60,60],[810,720,60,60],[500,190,100,40],[500,870,100,40]], hazards:[[320,560,70],[780,520,70],[560,330,60],[540,780,60]] },
];
export const SKINS = [ {id:'none',name:'Character colour',cost:0}, {id:'ember',name:'Ember',cost:3,color:0xff7a45}, {id:'ghost',name:'Ghost',cost:6,color:0xdfe8ff} ];
export const PERMS = [ ['hp','Starting health','maxHp',10], ['dmg','Starting damage','damage',1], ['spd','Starting speed','speed',6], ['mag','XP radius','magnet',10], ['shield','Starting shield','shieldEvery',0] ];
// [id, name, description, goal, progress(save, run), tokens]
export const ACHIEVEMENTS = [
 ['blood','First Blood','Defeat an enemy',1,s=>s.kills,1], ['survivor','Survivor','Survive 30 seconds',30,(s,r)=>r.time,1],
 ['unbreakable','Unbreakable','Win a run',1,s=>s.wins,2], ['slayer','Slayer','Defeat 100 enemies in total',100,s=>s.kills,2],
 ['collector','Collector','Collect 500 XP in total',500,s=>s.xp,2], ['untouchable','Untouchable','Win without losing health',1,(s,r)=>r.win&&!r.hurt?1:0,5],
 ['veteran','Veteran','Complete 25 runs',25,s=>s.runs,4],
];

// Each layout is repeated in four mirrored quarters. The margins keep the centre spawn clear.
for (const a of ARENAS) {
  const quad = fn => [0, 1, 2, 3].flatMap(q => fn(q % 2, q >> 1));
  const { rects, hazards } = a;
  a.rects = quad((i, j) => rects.map(([x, y, w, h]) => [i ? 2200 - x - w : x, j ? 2200 - y - h : y, w, h]));
  a.hazards = quad((i, j) => hazards.map(([x, y, r]) => [i ? 2200 - x : x, j ? 2200 - y : y, r]));
}
