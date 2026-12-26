// Base values only; run upgrades never modify these objects.
const W = (id, name, rarity, money, cost, o, text) => Object.freeze({ id, name, rarity, money, cost, text, count: 1, spread: .16, jitter: 0, pierce: 0, crit: .05, aoe: 0, mag: 0, reload: 0, size: 1, ...o });
export const WEAPONS = [
 W('pistol','Pistol','Common','credits',0,{damage:13,delay:.45,speed:560,range:300,color:0x56e0ff,tone:620},'Reliable, no reload.'),
 W('rifle','Assault Rifle','Common','credits',120,{damage:9,delay:.18,speed:700,range:340,jitter:.05,mag:30,reload:1.3,color:0xffd166,tone:420},'Steady automatic fire.'),
 W('shotgun','Shotgun','Rare','credits',180,{damage:9,delay:.8,speed:520,range:210,count:7,spread:.11,mag:6,reload:1.5,falloff:true,color:0xff8a5c,tone:180},'Pellet spread, strongest up close.'),
 W('sniper','Sniper Rifle','Rare','credits',260,{damage:70,delay:1.15,speed:1300,range:560,pierce:3,crit:.25,size:1.6,color:0xffffff,tone:900},'Long shots that pierce.'),
 W('smg','SMG','Rare','credits',220,{damage:5,delay:.085,speed:620,range:250,jitter:.2,mag:45,reload:1.2,size:.7,color:0x7dff9b,tone:520},'Very fast, loose aim.'),
 W('laser','Laser Blaster','Epic','shards',5,{damage:11,delay:.22,speed:0,range:330,beam:true,color:0xff4fd8,tone:1200},'Instant beam through every enemy in line.'),
 W('rocket','Rocket Launcher','Epic','shards',8,{damage:40,delay:1.2,speed:360,range:380,aoe:90,mag:4,reload:2,size:2,color:0xff5a36,tone:110},'Explodes on impact.'),
 W('plasma','Plasma Cannon','Legendary','shards',15,{damage:34,delay:.85,speed:300,range:360,chain:3,size:2.6,color:0xb778ff,tone:260},'Slow orb that arcs to 3 nearby enemies.'),
];
export const weapon = id => WEAPONS.find(w => w.id === id) || WEAPONS[0];
