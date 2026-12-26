const KEY = 'last60.v1';
const fresh = () => ({ v: 2, best: 0, credits: 0, shards: 0, tokens: 0, wins: 0, runs: 0, kills: 0, xp: 0,
  owned: ['rookie'], char: 'rookie', maps: ['lab'], map: 'lab', skins: ['none'], skin: 'none', weapons: ['pistol'], weapon: 'pistol', last: 0, shadow: 1, perm: {}, ach: [], sound: true, shake: true });
let data = fresh();
try {
  const old = JSON.parse(localStorage.getItem(KEY)) || {};
  if (old.coins && old.credits === undefined) old.credits = old.coins;
  for (const k in data) {
    const v = old[k], d = data[k];
    if (typeof v === typeof d && Array.isArray(v) === Array.isArray(d) && v !== null) data[k] = typeof v === 'number' ? Math.max(0, v || 0) : v;
  }
  data.v = 2;
} catch {}
export const save = data;
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; } };
export const buy = (money, cost) => { if (!(save[money] >= cost)) return false; save[money] -= cost; return true; };
