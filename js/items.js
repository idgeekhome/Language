// Starter clothes, passes, shop stock and achievements.
'use strict';
const COL = ['ff5a1f', 'e02d3c', 'f7b500', '2fb457', '1c9cea', '7a4fe0', 'f06bb0', '2b3147', 'ffffff', '8a5a34'];
const STARTER = {
  shirt: ['tee', 'hoodie', 'polo'].flatMap(s => COL.map((c, i) => `shirt:${s}:plain:${c}:${i === 8 ? 'ff5a1f' : 'ffffff'}`)).concat('shirt:tee:talk:ff5a1f:a01228', 'shirt:tee:stripes:1c9cea:ffffff', 'shirt:tee:star:2b3147:f7b500', 'shirt:tee:heart:ffffff:e02d3c'),
  pants: ['long', 'shorts', 'skirt'].flatMap(s => ['2f5fa8', '2b3147', '8a5a34', '7d8596', 'e02d3c', '2fb457'].map(c => `pants:${s}:plain:${c}:ffffff`)),
  shoes: ['sneaker', 'boot', 'sandal'].flatMap(s => ['ffffff', '2b3147', 'e02d3c', '1c9cea', '8a5a34'].map(c => `shoes:${s}:plain:${c}:${c === 'ffffff' ? 'ff5a1f' : 'f1f3f8'}`)),
  glasses: ['round', 'square', 'shades'].flatMap(s => ['2b3147', 'e02d3c', '8a5a34'].map(c => `glasses:${s}:plain:${c}:bfe6ff`)),
  hat: ['cap', 'beanie'].flatMap(s => ['ff5a1f', '1c9cea', '2b3147', '2fb457'].map(c => `hat:${s}:plain:${c}:ffffff`)).concat('hat:flower:plain:f06bb0:f7b500', 'hat:bow:plain:e02d3c:ffffff'),
  extra: ['e02d3c', '1c9cea', '2fb457'].map(c => `extra:scarf:plain:${c}:ffffff`).concat('extra:tie:plain:e02d3c:ffffff'),
  scene: ['bfeaff', 'ffe3b8', 'd9f5c8', 'e8dcff'].map(c => `scene:-:plain:${c}:ffffff`),
};
const FREE = new Set(Object.values(STARTER).flat());
const owns = id => !id || FREE.has(id) || !!(S && S.owned[id]);
const DEFAULT_AV = () => ({ skin: rnd(SKINS.length - 1), face: 0, hair: 1 + rnd(9), hairC: rnd(6), shirt: 'shirt:tee:talk:ff5a1f:a01228', pants: STARTER.pants[0], shoes: STARTER.shoes[0], glasses: '', hat: '', extra: '', scene: STARTER.scene[0] });

const TIERS = {
  basic: { cost: 25, n: 50, coins: [5, 5, 5, 10] }, cool: { cost: 50, n: 100, coins: [5, 5, 10, 5, 10, 5, 10, 10] },
  awesome: { cost: 100, n: 150, coins: Array(8).fill([5, 10]).flat() }, legendary: { cost: 150, n: 200, coins: Array(12).fill([5, 10]).flat() },
};
const TIER_XP = 60; // XP needed for each reward
const PASSES = [
  { id: 'learner', nm: 'pLearner', tier: 'basic', free: 1, bg: ['ff8a1f', 'e0301e'], pal: ['ff7a1a', 'e0301e', 'a01228', 'ffd23f', '1c9cea', 'ffffff'], hats: ['grad', 'cap', 'beanie', 'phones', 'top'], glasses: ['round', 'square', 'star', 'monocle'], extras: ['pack', 'scarf', 'medal', 'tie', 'dog', 'cat'], em: ['talk', 'star', 'leaf', 'heart'], shirts: ['tee', 'hoodie', 'polo', 'jacket', 'vest'], shoes: ['sneaker', 'boot'] },
  { id: 'festive', nm: 'pFestive', tier: 'basic', bg: ['d8263a', '14713d'], pal: ['d8263a', '14823f', 'ffffff', 'f7c948', 'a8182c', '9ad7f5'], hats: ['santa', 'antlers', 'beanie', 'party', 'bow'], glasses: ['star', 'round', 'heart'], extras: ['scarf', 'tie', 'balloon', 'sack', 'dog', 'drake'], em: ['snow', 'tree', 'gift', 'star'], shirts: ['hoodie', 'tee', 'jacket', 'robe'], shoes: ['boot', 'sneaker'] },
  { id: 'creepy', nm: 'pCreepy', tier: 'basic', bg: ['5b2a86', 'f07a13'], pal: ['5b2a86', 'f07a13', '1d1830', '7bd13b', 'e9e4f5', '8e1b2f'], hats: ['witch', 'pumpkin', 'horns', 'top', 'ears'], glasses: ['heart', 'patch', 'shades', 'monocle'], extras: ['ghost', 'cape', 'wings', 'cat', 'chain', 'balloon'], em: ['skull', 'pumpkin', 'web', 'moon'], shirts: ['robe', 'tee', 'hoodie', 'suit'], shoes: ['boot', 'claw'] },
  { id: 'super', nm: 'pSuper', tier: 'basic', bg: ['1f5be0', 'e0252f'], pal: ['1f5be0', 'e0252f', 'ffd21f', '16b98a', '20243a', 'ffffff'], hats: ['ears', 'cap', 'halo', 'phones', 'horns'], glasses: ['mask', 'visor', 'goggles', 'shades'], extras: ['cape', 'jet', 'medal', 'dog', 'bot', 'wings'], em: ['bolt', 'star', 'flame', 'gem'], shirts: ['armor', 'tee', 'vest', 'hoodie'], shoes: ['boot', 'rocket'] },
  { id: 'space', nm: 'pSpace', tier: 'cool', bg: ['1a1f5c', '7a3df0'], pal: ['e9eef8', '2a2f7a', '7a3df0', '55e07a', 'ff7a3d', '29c4e8', '10142e'], hats: ['space', 'antenna', 'phones', 'halo', 'beanie'], glasses: ['visor', 'goggles', 'star', 'shades'], extras: ['jet', 'ufo', 'bot', 'pack', 'balloon', 'cape'], em: ['alien', 'rocket', 'star', 'moon'], shirts: ['armor', 'jacket', 'hoodie', 'tee'], shoes: ['rocket', 'boot', 'sneaker'] },
  { id: 'greedy', nm: 'pGreedy', tier: 'cool', bg: ['f7b500', '9a5b00'], pal: ['f7c21f', 'c98a00', '1f1a10', 'fff3c4', '15803d', '7a1fa0', 'ffffff'], hats: ['crown', 'top', 'cowboy', 'cap', 'halo'], glasses: ['monocle', 'shades', 'star', 'round'], extras: ['chain', 'sack', 'medal', 'cape', 'cat', 'bird'], em: ['coin', 'gem', 'star'], shirts: ['suit', 'jacket', 'robe', 'tee'], shoes: ['sneaker', 'boot'] },
  { id: 'cops', nm: 'pCops', tier: 'cool', bg: ['1d3f8f', '20222e'], pal: ['1d3f8f', '14161f', 'f3f4f8', 'f0b400', '7f8797', 'c9252d', '5a4632'], hats: ['police', 'robber', 'cowboy', 'cap', 'beanie'], glasses: ['mask', 'shades', 'visor', 'monocle'], extras: ['sack', 'dog', 'medal', 'chain', 'tie', 'bot'], em: ['badge', 'print', 'coin', 'star'], shirts: ['jacket', 'tee', 'polo', 'suit'], shoes: ['boot', 'sneaker'], stripes: 1 },
  { id: 'pirate', nm: 'pPirate', tier: 'awesome', bg: ['0d6e80', '3a1f14'], pal: ['14202e', 'c52233', 'f1e7d0', 'd9a521', '0d6e80', '6b3f22', 'e8752a'], hats: ['pirate', 'ninja', 'cowboy', 'robber', 'crown'], glasses: ['patch', 'monocle', 'goggles', 'round'], extras: ['bird', 'sack', 'chain', 'cape', 'scarf', 'pack', 'cat'], em: ['anchor', 'skull', 'bone', 'gem', 'coin'], shirts: ['vest', 'jacket', 'robe', 'tee', 'suit'], shoes: ['boot', 'sandal'] },
  { id: 'dino', nm: 'pDino', tier: 'awesome', bg: ['4caf3a', '8a5a22'], pal: ['4caf3a', '1f7a4a', 'f28a1c', '8a5a34', 'f6e3b0', '6b4fc4', 'd83c34'], hats: ['dino', 'horns', 'cowboy', 'cap', 'flower'], glasses: ['goggles', 'round', 'square', 'shades'], extras: ['tail', 'drake', 'pack', 'scarf', 'balloon', 'bird', 'medal'], em: ['bone', 'paw', 'leaf', 'scale', 'flame'], shirts: ['hoodie', 'vest', 'tee', 'polo', 'jacket'], shoes: ['claw', 'boot', 'sandal'] },
  { id: 'dragon', nm: 'pDragon', tier: 'legendary', bg: ['a3122a', 'ff9a1f'], pal: ['a3122a', 'ff7a1a', 'f7c21f', '1a1420', '0f8a7a', '5a2fa8', 'e8e4f0', '2f62d8'], hats: ['horns', 'knight', 'crown', 'dino', 'halo'], glasses: ['visor', 'mask', 'goggles', 'monocle', 'star'], extras: ['wings', 'tail', 'drake', 'cape', 'chain', 'medal', 'sack'], em: ['flame', 'scale', 'gem', 'bolt', 'skull'], shirts: ['armor', 'robe', 'jacket', 'hoodie', 'vest'], shoes: ['claw', 'boot', 'rocket'] },
  { id: 'ninja', nm: 'pNinja', tier: 'legendary', bg: ['14161f', 'd01f3c'], pal: ['14161f', 'd01f3c', '3a4052', 'f1f1f4', '1f6fd0', '6a2fc0', '17906a', 'f0b400'], hats: ['ninja', 'robber', 'halo', 'ears', 'phones', 'horns'], glasses: ['mask', 'visor', 'shades', 'goggles', 'patch'], extras: ['scarf', 'cape', 'pack', 'cat', 'bird', 'jet', 'ghost'], em: ['shuriken', 'moon', 'bolt', 'flame', 'leaf'], shirts: ['robe', 'hoodie', 'armor', 'vest', 'tee'], shoes: ['sandal', 'boot', 'sneaker'] },
];
const PASS = Object.fromEntries(PASSES.map(p => [p.id, p]));
const PATS = ['plain', 'stripes', 'bars', 'slant', 'dots', 'checks', 'plaid', 'zig', 'camo', 'fade', 'spark'];
const used = new Set(FREE);
function makeItem(p, r, slot) {
  const g = a => a[Math.floor(r() * a.length)], pat = () => r() < .45 ? g(p.em) : p.stripes && r() < .3 ? 'stripes' : g(PATS);
  for (let i = 0; ; i++) {
    const a = g(p.pal); let b = g(p.pal); if (a === b) continue;
    const id = { shirt: () => `shirt:${g(p.shirts)}:${pat()}:${a}:${b}`, pants: () => `pants:${g(['long', 'shorts', 'skirt', 'baggy', 'long'])}:${g(['side', ...PATS])}:${a}:${b}`, shoes: () => `shoes:${g(p.shoes)}:plain:${a}:${b}`, glasses: () => `glasses:${g(p.glasses)}:plain:${a}:${b}`, hat: () => `hat:${g(p.hats)}:${pat()}:${a}:${b}`, extra: () => `extra:${g(p.extras)}:${g(p.em)}:${a}:${b}`, scene: () => `scene:-:${r() < .6 ? g(p.em) : g(PATS.slice(1))}:${a}:${b}` }[slot]();
    // Items whose pattern is not drawn would look the same with another pattern, so compare them without it.
    const k = /^(hat:(crown|space|antenna|santa|horns|halo|phones|flower|antlers|pumpkin|knight|grad|ears|police|robber|dino|bow)|extra:(wings|pack|jet|scarf|tie|tail|cat|dog|ghost|ufo|bird|drake|bot))/.test(id) ? id.replace(/^(\w+:\w+):[\w-]+/, '$1:plain') : id;
    if (!used.has(k) || i > 300) { used.add(k); return k; }
  }
}
for (const p of PASSES) {
  const T = TIERS[p.tier], r = seeded('pass-' + p.id), order = ['shirt', 'hat', 'pants', 'scene', 'shoes', 'extra', 'shirt', 'glasses', 'pants', 'hat'];
  const at = new Map(T.coins.map((c, i) => [Math.round((i + 1) * T.n / (T.coins.length + .35)) - 1, c]));
  p.n = T.n; p.cost = p.free ? 0 : T.cost; p.gain = T.coins.reduce((x, y) => x + y, 0); let k = 0;
  p.rewards = Array.from({ length: T.n }, (_, i) => at.has(i) ? { coins: at.get(i) } : { item: makeItem(p, r, order[k++ % order.length]) });
}
const passLevel = id => S.passes[id] ? Math.min(PASS[id].n, Math.floor(S.passes[id].xp / TIER_XP)) : 0;
const passDone = id => S.passes[id] && passLevel(id) >= PASS[id].n;

/* Shop stock is worked out from the date, so everyone sees the same items. */
const dayNo = (d = new Date()) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
function shopStock() {
  const d = new Date(), day = dayNo(d), wk = Math.floor((day + 3) / 7);
  const make = (seed, slots, lo, hi) => { const r = seeded('shop-' + seed), keep = new Set(used); const out = slots.map(s => ({ id: makeItem(PASSES[Math.floor(r() * PASSES.length)], r, s), cost: Math.round(lo + r() * (hi - lo)) })); used.clear(); keep.forEach(x => used.add(x)); return out; };
  const mid = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), week = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7 - (day + 3) % 7), mon = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  return [
    { k: 'daily', end: +mid, items: make('d' + day, ['shirt', 'pants', 'shoes', 'glasses', 'hat', 'scene'], 4, 10) },
    { k: 'weekly', end: +week, items: make('w' + wk, ['shirt', 'hat', 'extra', 'glasses'], 12, 20) },
    { k: 'monthly', end: +mon, items: make('m' + d.getFullYear() + '-' + d.getMonth(), ['extra', 'hat', 'extra'], 28, 45) },
  ];
}

/* ---------- 100 achievements in three groups ---------- */
const val = {
  levels: () => S.st.levels, words: () => Object.values(S.prog).reduce((n, p) => n + Object.keys(p.w).length, 0), xp: () => S.xp, langs: () => Object.values(S.prog).filter(p => p.n > 0).length, conts: () => Object.keys(S.st.conts).length,
  star: i => S.st.star[i], own: () => Object.keys(S.owned).length, streak: () => S.st.best, passDone: () => PASSES.filter(p => passDone(p.id)).length, meet: n => S.st.meet[n] ? 1 : 0, meetall: () => Object.keys(S.st.meet).length,
};
const ST = '★';
const row = (g, k, get, ns, x = {}) => ns.map(n => ({ id: k + (x.tag || '') + n, g, n, get, text: () => t(k === 'a_levels' && n === 1 ? 'a_first' : k === 'a_obj' && n === 1 ? 'a_firstc' : k, { n: n.toLocaleString(), ...x }) }));
const ACH = [
  ...row('pathways', 'a_levels', val.levels, [1, 3, 5, 10, 20, 35, 50, 75, 100, 150, 200]), ...row('pathways', 'a_words', val.words, [10, 25, 50, 100, 200, 400]), ...row('pathways', 'a_xp', val.xp, [100, 500, 1000, 2500, 5000, 10000, 20000]),
  ...[1, 2, 3, 4].flatMap(s => row('pathways', 'a_star', () => val.star(s - 1), [1, 10], { s: ST.repeat(s), tag: s + '_' })), ...row('pathways', 'a_langs', val.langs, [2, 3, 5, 10, 19]), ...row('pathways', 'a_cont', val.conts, [2, 4, 6]),
  ...row('challenges', 'a_obj', () => S.st.obj, [1, 5, 10, 25, 50, 100, 200]), ...row('challenges', 'a_perfect', () => S.st.perfect, [1, 3, 5, 10, 25, 50, 100]), ...row('challenges', 'a_time', () => S.st.time, [1, 5, 10, 25, 50]),
  ...row('challenges', 'a_combo', () => S.st.combo, [5, 10, 15, 20, 30]), ...row('challenges', 'a_streak', val.streak, [2, 3, 7, 14, 30, 60, 100]), ...row('challenges', 'a_perf4', () => S.st.perf4, [1, 5, 10]), ...row('challenges', 'a_allobj', () => S.st.allobj, [1]),
  ...['Justin', 'Cali', 'Dawson'].flatMap(x => row('other', 'a_meet', () => val.meet(x), [1], { x, tag: x })), ...row('other', 'a_meetall', val.meetall, [3]), ...row('other', 'a_own', val.own, [10, 25, 50, 100, 250]), ...row('other', 'a_buy', () => S.st.buy, [1, 5, 20]),
  ...row('other', 'a_coins', () => S.st.coins, [25, 100, 250, 500]), ...row('other', 'a_pass', val.passDone, [1, 3, 5]), ...row('other', 'a_getpass', () => S.st.passes - 1, [1]), ...row('other', 'a_pet', () => S.st.pets, [1, 25]), ...row('other', 'a_bolt', () => S.st.bolt, [1]),
  ...row('other', 'a_char', () => S.st.char, [1]), ...row('other', 'a_talk', () => S.st.talk, [50]),
];
function checkAch() {
  if (!S) return; let any = 0;
  for (const a of ACH) if (!S.ach[a.id] && a.get() >= a.n) { S.ach[a.id] = Date.now(); any++; toast(ICON.trophy, a.text()); }
  if (any) save();
}
function addCoins(n) { S.coins += n; S.st.coins += n; }
// The three characters you can bump into while talking to someone in a level.
const GUESTS = {
  Justin: { skin: 1, face: 1, hair: 1, hairC: 1, shirt: 'shirt:hoodie:bolt:1c9cea:ffd21f', pants: 'pants:long:plain:2b3147:ffffff', shoes: 'shoes:sneaker:plain:ffffff:e02d3c', hat: 'hat:cap:talk:e02d3c:ffffff', glasses: '', extra: '' },
  Cali: { skin: 3, face: 3, hair: 4, hairC: 3, shirt: 'shirt:tee:heart:ffd23f:f06bb0', pants: 'pants:shorts:plain:2f9fd8:ffffff', shoes: 'shoes:sandal:plain:f06bb0:ffffff', hat: 'hat:flower:plain:ff7a3d:ffd23f', glasses: 'glasses:heart:plain:f06bb0:ffd6ea', extra: '' },
  Dawson: { skin: 5, face: 2, hair: 3, hairC: 0, shirt: 'shirt:jacket:plain:2fb457:ffffff', pants: 'pants:baggy:camo:8a7a4a:5a5230', shoes: 'shoes:boot:plain:8a5a34:2b3147', hat: '', glasses: 'glasses:round:plain:2b3147:bfe6ff', extra: 'extra:chain:star:f7c21f:f7c21f' },
};
function stranger() {
  const any = k => pick(STARTER[k]), p = pick(PASSES), item = k => Math.random() < .5 ? any(k) : (pick(p.rewards.filter(r => r.item && r.item.startsWith(k + ':'))) || { item: any(k) }).item;
  return { skin: rnd(SKINS.length - 1), face: rnd(FACES), hair: rnd(HAIR_STYLES), hairC: rnd(8), shirt: item('shirt'), pants: item('pants'), shoes: any('shoes'), glasses: Math.random() < .3 ? any('glasses') : '', hat: Math.random() < .25 ? any('hat') : '', extra: '' };
}
