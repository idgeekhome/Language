// Starter clothes, passes, shop stock and achievements.
'use strict';
// Everyone starts with a few plain shapes in three colors each. More colors are unlocked in the shop; hair can be any color.
const START_COLORS = { shirt: ['ff5a1f:ffffff', '1c9cea:ffffff', '2fb457:ffffff'], pants: ['2f5fa8:ffffff', '2b3147:ffffff', '8a5a34:ffffff'], shoes: ['2b3147:ffffff', 'e02d3c:ffffff', 'f2f4f8:2b3147'] };
const STARTER = {
  shirt: START_COLORS.shirt.flatMap(c => ['tee', 'hoodie', 'polo', 'jacket'].map(s => `shirt:${s}:plain:${c}`)), pants: START_COLORS.pants.flatMap(c => ['long', 'shorts', 'skirt', 'baggy'].map(s => `pants:${s}:plain:${c}`)),
  shoes: START_COLORS.shoes.flatMap(c => ['sneaker', 'boot', 'sandal', 'high'].map(s => `shoes:${s}:plain:${c}`)), face: ['hat:top:plain:2b3147:e02d3c', 'glasses:round:plain:2b3147:bfe6ff', 'glasses:clown:plain:ffffff:ff5a1f', 'glasses:shades:plain:15171f:7d8596'],
  extra: [], badge: [], scene: ['scene:-:plain:bfeaff:ffffff'], title: ['title:newcomer:plain:ffffff:000000'],
};
const START_FACES = [0, 1, 2, 5, 6, 7], START_HAIR = [1, 3, 4, 5, 6, 7, 8, 9, 10, 0];
const TINT = new Set(['shirt', 'pants', 'shoes']); // slots whose items come in several colors
// Two ids are the same item when only the color is different.
const itemKey = id => TINT.has(cut(id).k) ? id.split(':').slice(0, 3).join(':') : id;
// Hue 0-360, saturation and brightness 0-1, to a hex color.
function hsv(h, s, v) { const f = n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0'); }; return f(5) + f(3) + f(1); }
function toHsv(hex) { const n = parseInt(hex, 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, m = Math.max(r, g, b), c = m - Math.min(r, g, b); return [c ? 60 * ((m === r ? (g - b) / c : m === g ? 2 + (b - r) / c : 4 + (r - g) / c) + 6) % 360 : 0, m ? c / m : 0, m]; }
const lum = h => { const n = parseInt(h, 16); return ((n >> 16) * 3 + (n >> 8 & 255) * 6 + (n & 255)) / 10; };
function tint(id, hex) { const { k, s, p, b } = cut(id); return [k, s, p, hex, Math.abs(lum(hex) - lum(b)) < 36 ? (lum(hex) > 130 ? '2b3147' : 'ffffff') : b].join(':'); }
/* ---------- Titles and rarity ---------- */
const titleId = k => `title:${k}:plain:ffffff:000000`;
const PASS_TITLES = { learner: ['bookworm', 'chatterbox'], festive: ['snowstar', 'giftgiver'], creepy: ['nightowl', 'ghostwhisperer'], super: ['sidekick', 'superhero'], space: ['stargazer', 'explorer'], greedy: ['collector', 'golden'], cops: ['detective', 'mastermind'], pirate: ['sailor', 'captain'], dino: ['fossil', 'dinorider'], dragon: ['tamer', 'firebreather'], ninja: ['shadow', 'ninjamaster'] };
const SHOP_TITLES = ['earlybird', 'coffeelover', 'traveler', 'coolcat', 'lucky', 'daydreamer', 'musicfan', 'speedster', 'bigbrain', 'trendsetter', 'legend'];
const TROPHY_TITLES = { a_obj: 'challenger', a_perfect: 'perfectionist', a_time: 'fastthinker', a_combo: 'unstoppable', a_streak: 'nevermiss', a_perf4: 'genius', a_allobj: 'allrounder' };
// From plain to special. Shop items get theirs from the price, pass items from how late they come, starting items are basic.
const RARITY = ['basic', 'common', 'uncommon', 'cool', 'awesome', 'limited'];
const costRarity = c => c <= 7 ? 'common' : c <= 13 ? 'uncommon' : c <= 25 ? 'cool' : 'awesome';
const lateRarity = p => p < .35 ? 'common' : p < .65 ? 'uncommon' : p < .87 ? 'cool' : 'awesome';
const RARE = {}; // itemKey -> rarity, for everything in a pass or won with a trophy
const rarity = id => { const k = itemKey(id); if (/^\w+:[tb]-/.test(id)) return 'limited'; return FREE.has(k) ? 'basic' : S && S.rare[k] || RARE[k] || 'common'; };
const themeName = k => (DATA[uiLang()] || DATA.en).themes?.[k] || DATA.en.themes[k];
const titleText = id => themeOf(cut(id).s) ? themeName(cut(id).s.slice(2)) : (DATA[uiLang()] || DATA.en).titles[cut(id).s] || DATA.en.titles[cut(id).s] || '';
const SLOT_NAME = { glasses: 'faceAcc', look: 'face', extra: 'pet', back: 'backs', neck: 'necks' };
// Extras are worn in three places: around the neck, on the back, or as a pet beside the player. One of each can be worn.
const NECK = new Set(['scarf', 'chain', 'medal', 'tie']), BACK = new Set(['cape', 'wings', 'pack', 'jet', 'tail', 'balloon', 'guitar', 'sack']);
const slotOf = id => { const { k, s } = cut(id); return k !== 'extra' ? k : NECK.has(s) ? 'neck' : BACK.has(s) || s.startsWith('b-') ? 'back' : 'extra'; };
const itemName = id => { const { k, s, p } = cut(id); return k === 'title' ? titleText(id) : themeOf(s) ? themeName(s.slice(2)) + ' · ' + t(SLOT_NAME[slotOf(id)] || k) : p === 'gold' ? ((DATA[uiLang()] || DATA.en).names[s] || s) + ' · ' + t('gold') : k === 'badge' ? t('badge') : k === 'look' ? t('face') : k === 'scene' ? t('scene') : (DATA[uiLang()] || DATA.en).names[s] || s; };
const FREE = new Set(Object.values(STARTER).flat().map(itemKey));
const FREE_IDS = new Set(Object.values(STARTER).flat());
const owns = id => !id || FREE_IDS.has(id) || !!(S && S.owned[id]);
// Every color of an item that the player has unlocked.
const colorsOf = id => { const k = itemKey(id); return [...FREE_IDS, ...(S ? Object.keys(S.owned) : [])].filter(o => itemKey(o) === k); };
const DEFAULT_AV = () => ({ skin: rnd(SKINS.length - 1), face: 0, look: '', hair: START_HAIR[rnd(8)], hairC: rnd(6), shirt: STARTER.shirt[0], pants: STARTER.pants[0], shoes: STARTER.shoes[0], glasses: '', hat: '', extra: '', badge: '', scene: STARTER.scene[0], title: STARTER.title[0] });

const TIERS = {
  basic: { cost: 25, n: 50, coins: [5, 5, 5, 10] }, cool: { cost: 50, n: 100, coins: [5, 5, 10, 5, 10, 5, 10, 10] },
  limited: { cost: 300, n: 11 }, awesome: { cost: 100, n: 150, coins: Array(8).fill([5, 10]).flat() }, legendary: { cost: 150, n: 200, coins: Array(12).fill([5, 10]).flat() },
};
const TIER_XP = 60, stepXp = id => PASS[id].step || TIER_XP; // XP needed for each reward
const PASSES = [
  { id: 'learner', nm: 'pLearner', tier: 'basic', free: 1, bg: ['ff8a1f', 'e0301e'], pal: ['ff7a1a', 'e0301e', 'a01228', 'ffd23f', '1c9cea', 'ffffff'], hats: ['grad', 'cap', 'beanie', 'phones', 'top'], glasses: ['kitty', 'round', 'square', 'star', 'monocle'], extras: ['pack', 'scarf', 'medal', 'tie', 'dog', 'cat'], em: ['talk', 'star', 'leaf', 'heart'], shirts: ['tee', 'hoodie', 'polo', 'jacket', 'vest'], shoes: ['sneaker', 'boot'] },
  { id: 'festive', nm: 'pFestive', tier: 'basic', bg: ['d8263a', '14713d'], pal: ['d8263a', '14823f', 'ffffff', 'f7c948', 'a8182c', '9ad7f5'], hats: ['santa', 'antlers', 'beanie', 'party', 'bow'], glasses: ['kitty', 'star', 'round', 'heart'], extras: ['scarf', 'tie', 'balloon', 'sack', 'dog', 'drake'], em: ['snow', 'tree', 'gift', 'star'], shirts: ['hoodie', 'tee', 'jacket', 'robe'], shoes: ['boot', 'sneaker'] },
  { id: 'creepy', nm: 'pCreepy', tier: 'basic', bg: ['5b2a86', 'f07a13'], pal: ['5b2a86', 'f07a13', '1d1830', '7bd13b', 'e9e4f5', '8e1b2f'], hats: ['witch', 'pumpkin', 'horns', 'top', 'ears'], glasses: ['skull', 'heart', 'patch', 'shades', 'monocle'], extras: ['ghost', 'cape', 'wings', 'cat', 'chain', 'balloon'], em: ['skull', 'pumpkin', 'web', 'moon'], shirts: ['robe', 'tee', 'hoodie', 'suit'], shoes: ['boot', 'claw'] },
  { id: 'super', nm: 'pSuper', tier: 'basic', bg: ['1f5be0', 'e0252f'], pal: ['1f5be0', 'e0252f', 'ffd21f', '16b98a', '20243a', 'ffffff'], hats: ['ears', 'cap', 'halo', 'phones', 'horns'], glasses: ['robot', 'mask', 'visor', 'goggles', 'shades'], extras: ['cape', 'jet', 'medal', 'dog', 'bot', 'wings'], em: ['bolt', 'star', 'flame', 'gem'], shirts: ['armor', 'tee', 'vest', 'hoodie'], shoes: ['boot', 'rocket'] },
  { id: 'space', nm: 'pSpace', tier: 'cool', bg: ['1a1f5c', '7a3df0'], pal: ['e9eef8', '2a2f7a', '7a3df0', '55e07a', 'ff7a3d', '29c4e8', '10142e'], hats: ['space', 'antenna', 'phones', 'halo', 'beanie'], glasses: ['robot', 'visor', 'goggles', 'star', 'shades'], extras: ['jet', 'ufo', 'bot', 'pack', 'balloon', 'cape'], em: ['alien', 'rocket', 'star', 'moon'], shirts: ['armor', 'jacket', 'hoodie', 'tee'], shoes: ['rocket', 'boot', 'sneaker'] },
  { id: 'greedy', nm: 'pGreedy', tier: 'cool', bg: ['f7b500', '9a5b00'], pal: ['f7c21f', 'c98a00', '1f1a10', 'fff3c4', '15803d', '7a1fa0', 'ffffff'], hats: ['crown', 'top', 'cowboy', 'cap', 'halo'], glasses: ['kitty', 'monocle', 'shades', 'star', 'round'], extras: ['chain', 'sack', 'medal', 'cape', 'cat', 'bird'], em: ['coin', 'gem', 'star'], shirts: ['suit', 'jacket', 'robe', 'tee'], shoes: ['sneaker', 'boot'] },
  { id: 'cops', nm: 'pCops', tier: 'cool', bg: ['1d3f8f', '20222e'], pal: ['1d3f8f', '14161f', 'f3f4f8', 'f0b400', '7f8797', 'c9252d', '5a4632'], hats: ['police', 'robber', 'cowboy', 'cap', 'beanie'], glasses: ['clown', 'mask', 'shades', 'visor', 'monocle'], extras: ['sack', 'dog', 'medal', 'chain', 'tie', 'bot'], em: ['badge', 'print', 'coin', 'star'], shirts: ['jacket', 'tee', 'polo', 'suit'], shoes: ['boot', 'sneaker'], stripes: 1 },
  { id: 'pirate', nm: 'pPirate', tier: 'awesome', bg: ['0d6e80', '3a1f14'], pal: ['14202e', 'c52233', 'f1e7d0', 'd9a521', '0d6e80', '6b3f22', 'e8752a'], hats: ['pirate', 'ninja', 'cowboy', 'robber', 'crown'], glasses: ['skull', 'patch', 'monocle', 'goggles', 'round'], extras: ['bird', 'sack', 'chain', 'cape', 'scarf', 'pack', 'cat'], em: ['anchor', 'skull', 'bone', 'gem', 'coin'], shirts: ['vest', 'jacket', 'robe', 'tee', 'suit'], shoes: ['boot', 'sandal'] },
  { id: 'dino', nm: 'pDino', tier: 'awesome', bg: ['4caf3a', '8a5a22'], pal: ['4caf3a', '1f7a4a', 'f28a1c', '8a5a34', 'f6e3b0', '6b4fc4', 'd83c34'], hats: ['dino', 'horns', 'cowboy', 'cap', 'flower'], glasses: ['kitty', 'goggles', 'round', 'square', 'shades'], extras: ['tail', 'drake', 'pack', 'scarf', 'balloon', 'bird', 'medal'], em: ['bone', 'paw', 'leaf', 'scale', 'flame'], shirts: ['hoodie', 'vest', 'tee', 'polo', 'jacket'], shoes: ['claw', 'boot', 'sandal'] },
  { id: 'dragon', nm: 'pDragon', tier: 'legendary', bg: ['a3122a', 'ff9a1f'], pal: ['a3122a', 'ff7a1a', 'f7c21f', '1a1420', '0f8a7a', '5a2fa8', 'e8e4f0', '2f62d8'], hats: ['horns', 'knight', 'crown', 'dino', 'halo'], glasses: ['skull', 'visor', 'mask', 'goggles', 'monocle', 'star'], extras: ['wings', 'tail', 'drake', 'cape', 'chain', 'medal', 'sack'], em: ['flame', 'scale', 'gem', 'bolt', 'skull'], shirts: ['armor', 'robe', 'jacket', 'hoodie', 'vest'], shoes: ['claw', 'boot', 'rocket'] },
  { id: 'ninja', nm: 'pNinja', tier: 'legendary', bg: ['14161f', 'd01f3c'], pal: ['14161f', 'd01f3c', '3a4052', 'f1f1f4', '1f6fd0', '6a2fc0', '17906a', 'f0b400'], hats: ['ninja', 'robber', 'halo', 'ears', 'phones', 'horns'], glasses: ['kitty', 'mask', 'visor', 'shades', 'goggles', 'patch'], extras: ['scarf', 'cape', 'pack', 'cat', 'bird', 'jet', 'ghost'], em: ['shuriken', 'moon', 'bolt', 'flame', 'leaf'], shirts: ['robe', 'hoodie', 'armor', 'vest', 'tee'], shoes: ['sandal', 'boot', 'sneaker'] },
];
// Time limited passes: ten items that nothing else has, and 50 coins at the very end. Three are for sale at a time,
// two that change every week and one that changes every month. A pass that was bought is kept for good.
const LIMITED = { cost: 300, coins: 50, step: 90, week: 2973, month: 24323,
  months: ['samurai', 'phoenix', 'mermaid', 'pharaoh', 'unicorn', 'vampire', 'wizard', 'butterfly', 'volcano', 'yeti', 'gladiator', 'diver'],
  weeks: ['nightowl', 'snowman', 'rockstar', 'beekeeper', 'baker', 'polar', 'gamer', 'mushroom', 'firefighter', 'fairy', 'clockmaker', 'surfer', 'magician', 'gardener', 'hacker', 'lumberjack', 'blossom', 'racer', 'candy', 'jungle', 'scientist', 'soccer', 'jester', 'farmer', 'dj', 'fisher', 'painter', 'wanderer', 'moviestar', 'miner', 'rainwalker', 'archer', 'pizza', 'balloonist', 'boxer', 'scarecrow', 'mailcarrier', 'skater', 'chess', 'acrobat'],
};
const LIMITED_PASSES = [...LIMITED.weeks, ...LIMITED.months].map(k => {
  const T = TIMED[k], id = (slot, s = 't-' + k) => ({ item: `${slot}:${s}:plain:${six(T.bg[0])}:${six(T.bg[1])}` });
  return { id: k, tier: 'limited', cost: LIMITED.cost, step: LIMITED.step, n: 11, gain: LIMITED.coins, bg: T.bg, rewards: [id('badge'), id('shoes'), id('pants'), id(T.look ? 'look' : 'glasses'), id('shirt'), id('scene'), id('extra', 'b-' + k), id('extra'), id('title'), id('hat'), { coins: LIMITED.coins }] };
});
const PASS = Object.fromEntries([...PASSES, ...LIMITED_PASSES].map(p => [p.id, p])), passName = p => p.nm ? t(p.nm) : t('passOf', { x: themeName(p.id) });
// The three that can be bought today, with the moment each one goes away.
function limitedNow() {
  const at = periods(), w = LIMITED.weeks, m = LIMITED.months, i = ((at.wk - LIMITED.week) * 2 % w.length + w.length) % w.length, j = ((at.mo - LIMITED.month) % m.length + m.length) % m.length;
  return [{ p: PASS[w[i]], end: +at.week }, { p: PASS[w[i + 1]], end: +at.week }, { p: PASS[m[j]], end: +at.month }];
}
const PATS = ['plain', 'stripes', 'bars', 'slant', 'dots', 'checks', 'plaid', 'zig', 'camo', 'fade', 'spark'];
const ALL = { shirt: ['tee', 'hoodie', 'polo', 'jacket', 'vest', 'suit', 'robe', 'armor'], pants: ['long', 'shorts', 'skirt', 'baggy', 'flare', 'cargo', 'overall'], shoes: ['sneaker', 'boot', 'sandal', 'high', 'slipper', 'claw', 'rocket'] };
// Shapes that only the shop sells.
const SHOP_ONLY = { id: 'shop', pal: ['e6334a', '1c9cea', 'ffcf3a', '2fb457', '7a4fe0', 'ff8a3c', '22304a', 'ffffff', 'f06bb0', '8a5a34'], hats: ['chef', 'viking', 'propeller', 'headband'], glasses: ['three', 'snorkel'], extras: ['guitar', 'penguin', 'fox', 'panda'], em: ['star', 'heart', 'bolt', 'paw', 'gem', 'flame', 'moon'], shirts: ['tee', 'jacket', 'suit', 'vest', 'hoodie'], shoes: ['sneaker', 'boot'] };
const used = new Set(FREE);
// Every shirt, pair of pants and pair of shoes is a new shape or pattern, never just a new color.
function makeItem(p, r, slot) {
  const g = a => a[Math.floor(r() * a.length)], pat = () => r() < .5 ? g(p.em) : p.stripes && r() < .3 ? 'stripes' : g(PATS);
  for (let i = 0; ; i++) {
    const wide = i > 60, a = g(p.pal); let b = g(p.pal); if (a === b || TINT.has(slot) && Math.abs(lum(a) - lum(b)) < 36) continue;
    const id = {
      shirt: () => `shirt:${g(wide ? ALL.shirt : p.shirts)}:${pat()}:${a}:${b}`, pants: () => `pants:${g(ALL.pants)}:${r() < .15 ? 'side' : pat()}:${a}:${b}`, shoes: () => `shoes:${g(wide ? ALL.shoes : [...p.shoes, 'high', 'slipper'])}:${pat()}:${a}:${b}`,
      glasses: () => `glasses:${g(p.glasses)}:plain:${a}:${b}`, hat: () => `hat:${g(p.hats)}:${pat()}:${a}:${b}`, extra: () => `extra:${g(p.extras)}:${g(p.em)}:${a}:${b}`, badge: () => `badge:${g(['disc', 'shield', 'hex', 'burst'])}:${g(p.em)}:${a}:${b}`, scene: () => `scene:-:${r() < .6 ? g(p.em) : g(PATS.slice(1))}:${a}:${b}`,
    }[slot]();
    // Items whose pattern is not drawn would look the same with another pattern, so compare them without it.
    const full = /^(shoes:(sandal)|hat:(crown|space|antenna|santa|horns|halo|phones|flower|antlers|pumpkin|knight|grad|ears|police|robber|dino|bow|chef|viking|propeller)|extra:(guitar|penguin|fox|panda|wings|pack|jet|scarf|tie|tail|cat|dog|ghost|ufo|bird|drake|bot))/.test(id) ? id.replace(/^(\w+:\w+):[\w-]+/, '$1:plain') : id, k = itemKey(full);
    if (!used.has(k) || i > 2000) { used.add(k); return full; }
  }
}
for (const p of PASSES) {
  const T = TIERS[p.tier], r = seeded('pass-' + p.id), order = ['shirt', 'hat', 'pants', 'glasses', 'shoes', 'extra', 'shirt', 'hat', 'scene', 'glasses', 'extra', 'hat'];
  const at = new Map(T.coins.map((c, i) => [Math.round((i + 1) * T.n / (T.coins.length + .35)) - 1, c]));
  p.n = T.n; p.cost = p.free ? 0 : T.cost; p.gain = T.coins.reduce((x, y) => x + y, 0); let k = 0;
  p.rewards = Array.from({ length: T.n }, (_, i) => at.has(i) ? { coins: at.get(i) } : { item: makeItem(p, r, order[k++ % order.length]) });
  // Two titles and a few badges, each in place of an ordinary item. The best title is the last reward.
  const swap = (at, id) => { let i = Math.min(T.n - 1, Math.round(at * T.n)); while (p.rewards[i].coins) i--; p.rewards[i] = { item: id }; };
  for (const x of T.n > 50 ? [.12, .28, .52, .71, .9] : [.16, .56, .84]) swap(x, makeItem(p, r, 'badge')); swap(.38, titleId(PASS_TITLES[p.id][0])); swap(1, titleId(PASS_TITLES[p.id][1]));
  PASS_LOOKS[p.id].forEach((k, j, l) => { let i = Math.round((j + 1) / (l.length + 1) * T.n) - 1; while (!p.rewards[i].item || /^(title|badge)/.test(p.rewards[i].item)) i--; p.rewards[i] = { item: lookId(k) }; }); // whole faces
  p.rewards.forEach((x, i) => { if (x.item) RARE[itemKey(x.item)] ||= lateRarity(i / T.n); });
}
const passLevel = id => S.passes[id] ? Math.min(PASS[id].n, Math.floor(S.passes[id].xp / stepXp(id))) : 0;
const passDone = id => S.passes[id] && passLevel(id) >= PASS[id].n;

/* Shop stock is worked out from the date, so everyone sees the same items until they pay for an early refresh. */
const dayNo = (d = new Date()) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
const REFRESH = 5; // coins for new items before the time is up
// Which day, week and month it is, and when each one ends.
function periods(d = new Date()) {
  const day = dayNo(d); return { day, wk: Math.floor((day + 3) / 7), mo: d.getFullYear() * 12 + d.getMonth(), mid: new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), week: new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7 - (day + 3) % 7), month: new Date(d.getFullYear(), d.getMonth() + 1, 1) };
}
// Shapes that look right in solid gold. One of each kind is for sale every week.
const GOLD = { cost: 1000, shapes: [['shirt', ['jacket', 'hoodie', 'armor', 'suit', 'robe', 'tee']], ['hat', ['crown', 'cowboy', 'knight', 'top', 'viking', 'cap', 'horns', 'police']], ['shoes', ['sneaker', 'boot', 'high', 'rocket']], ['extra', ['wings', 'dog', 'cape', 'drake', 'cat', 'bot', 'fox', 'medal', 'penguin']], ['pants', ['long', 'baggy', 'cargo']], ['glasses', ['shades', 'visor', 'skull', 'mask', 'clown']]] };
const goldStock = wk => GOLD.shapes.map(([k, l], i) => ({ id: `${k}:${l[(wk + i) % l.length]}:gold:f7c21f:${TINT.has(k) ? 'fff3c4' : k === 'extra' || k === 'glasses' ? '8a5200' : 'fff3c4'}`, cost: GOLD.cost }));
// New colors of clothes the player already has, different every day.
const COLORS = ['e02d3c', 'ff8a3c', 'ffcf3a', '8fd14a', '17906a', '29c4e8', '2f62d8', '7a4fe0', 'c46bf0', 'f06bb0', '5a3a24', '1c1c28', '8f9aad', 'f7f7fb'];
function colorStock(day) {
  const all = new Map(); for (const id of [...FREE_IDS, ...Object.keys(S.owned)]) if (TINT.has(cut(id).k) && !/:[tb]-|:gold:/.test(id) && !all.has(itemKey(id))) all.set(itemKey(id), id);
  return [...all].map(([k, id]) => { const r = seeded('color-' + day + k); return { at: r(), id: tint(id, COLORS[Math.floor(r() * COLORS.length)]), cost: 3 + Math.floor(r() * 4) }; }).sort((a, b) => a.at - b.at).slice(0, 8);
}
function shopStock() {
  const { day, wk, mid, week, month: mon } = periods(), d = new Date(), themes = [...PASSES, ...Array(5).fill(SHOP_ONLY)];
  const make = (k, end, seed, slots, lo, hi) => {
    const extra = S.fresh[k] && S.fresh[k][0] === seed ? S.fresh[k][1] : 0, r = seeded('shop-' + seed + (extra ? '+' + extra : '')), keep = new Set(used), theme = () => themes[Math.floor(r() * themes.length)];
    const items = slots.map(s => ({ id: s === 'title' ? titleId(SHOP_TITLES[(Math.floor(r() * SHOP_TITLES.length) + extra) % SHOP_TITLES.length]) : s === 'look' ? lookId(SHOP_LOOKS[(Math.floor(r() * SHOP_LOOKS.length) + extra) % SHOP_LOOKS.length]) : makeItem(theme(), r, s), cost: Math.round(lo + r() * (hi - lo)) })); used.clear(); keep.forEach(x => used.add(x)); return { k, end: +end, seed, items };
  };
  // Three outfits a week, each sold as a whole for less than its parts.
  const bundles = [['shirt', 'pants', 'shoes'], ['hat', 'glasses', 'shirt', 'extra'], ['hat', 'shirt', 'pants', 'shoes', 'extra', 'scene']].map((slots, i) => {
    const r = seeded(`bundle-${wk}-${i}`), p = themes[Math.floor(r() * PASSES.length)], keep = new Set(used), items = slots.map(s => ({ id: makeItem(p, r, s), cost: Math.round(7 + r() * 14) })); used.clear(); keep.forEach(x => used.add(x));
    const left = items.filter(x => !owns(x.id)), full = left.reduce((n, x) => n + x.cost, 0); return { id: i, items, left, full, cost: Math.round(full * .85) };
  });
  return [
    { k: 'goldItems', end: +week, items: goldStock(wk) }, { k: 'bundles', end: +week, items: [], bundles },
    make('daily', mid, 'd' + day, ['shirt', 'pants', 'shoes', 'glasses', 'hat', 'scene', 'badge', 'hat', 'extra', 'title', 'look'], 4, 12),
    make('weekly', week, 'w' + wk, ['shirt', 'hat', 'extra', 'glasses', 'badge', 'title', 'pants', 'shoes', 'look'], 12, 24),
    { k: 'colors', end: +mid, items: colorStock(day) },
    make('monthly', mon, 'm' + d.getFullYear() + '-' + d.getMonth(), ['extra', 'hat', 'extra', 'title', 'glasses', 'scene', 'look'], 26, 45),
  ];
}

/* ---------- 100 achievements in three groups ----------
   Pathways and challenges are earned separately in every language, the other group once per player.
   A language keeps its own counters in S.prog[lang]: n levels, w words, xp, and s for the rest. */
const newCount = () => ({ star: [0, 0, 0, 0, 0, 0], endless: 0, obj: 0, perfect: 0, perf4: 0, time: 0, combo: 0, allobj: 0, best: 0, streak: { day: 0, n: 0 } });
const val = {
  words: () => Object.values(S.prog).reduce((n, p) => n + Object.keys(p.w).length, 0), langs: () => Object.values(S.prog).filter(p => p.n > 0).length, conts: () => Object.keys(S.st.conts).length,
  own: () => Object.keys(S.owned).length, passDone: () => Object.keys(S.passes).filter(passDone).length, meet: n => S.st.meet[n] ? 1 : 0, meetall: () => Object.keys(S.st.meet).length,
};
const ST = '★', NO_LANG = { n: 0, w: {}, xp: 0, s: newCount(), ach: {} };
const row = (g, k, get, ns, x = {}) => ns.map(n => ({ id: k + (x.tag || '') + n, g, n, get, text: () => t(k === 'a_levels' && n === 1 ? 'a_first' : k === 'a_obj' && n === 1 ? 'a_firstc' : k, { n: n.toLocaleString(), ...x }) }));
const ACH = [
  ...row('pathways', 'a_levels', p => p.n, [1, 3, 5, 10, 20, 35, 50, 75, 100, 150, 200]), ...row('pathways', 'a_words', p => Object.keys(p.w).length, [5, 10, 25, 50, 75, 96]), ...row('pathways', 'a_xp', p => p.xp || 0, [100, 250, 500, 1000, 2500, 5000, 10000]),
  ...[1, 2, 3, 4].flatMap(s => row('pathways', 'a_star', p => p.s.star[s - 1], [1, 10], { s: ST.repeat(s), tag: s + '_' })),
  ...row('challenges', 'a_obj', p => p.s.obj, [1, 5, 10, 25, 50, 100, 200]), ...row('challenges', 'a_perfect', p => p.s.perfect, [1, 3, 5, 10, 25, 50, 100]), ...row('challenges', 'a_time', p => p.s.time, [1, 5, 10, 25, 50]),
  ...row('challenges', 'a_combo', p => p.s.combo, [5, 10, 15, 20, 30]), ...row('challenges', 'a_streak', p => p.s.best, [2, 3, 7, 14, 30, 60, 100]), ...row('challenges', 'a_perf4', p => p.s.perf4, [1, 5, 10]), ...row('challenges', 'a_allobj', p => p.s.allobj, [1]),
  ...row('other', 'a_langs', val.langs, [2, 3, 5, 10, 19]), ...row('other', 'a_cont', val.conts, [2, 4, 6]),
  ...['Justin', 'Cali', 'Dawson'].flatMap(x => row('other', 'a_meet', () => val.meet(x), [1], { x, tag: x })), ...row('other', 'a_meetall', val.meetall, [3]), ...row('other', 'a_own', val.own, [10, 25, 50, 100, 250]), ...row('other', 'a_buy', () => S.st.buy, [1, 5, 20]),
  ...row('other', 'a_coins', () => S.st.coins, [25, 100, 250, 500]), ...row('other', 'a_pass', val.passDone, [1, 3, 5]), ...row('other', 'a_getpass', () => S.st.passes - 1, [1]), ...row('other', 'a_pet', () => S.st.pets, [1, 25]), ...row('other', 'a_bolt', () => S.st.bolt, [1]),
  ...row('other', 'a_char', () => S.st.char, [1]), ...row('other', 'a_talk', () => S.st.talk, [50]),
];
const progOf = l => { const p = S.prog[l] ||= { n: 0, w: {} }; p.x ||= {}; p.s ||= newCount(); p.ach ||= {}; return p; };
// What each one takes is a surprise: until it is won, a player only sees a nickname that hints at it, numbered when there are several.
for (const a of ACH) { a.kind = a.id.match(/^a_(star\d|perf4|[a-z]+)/)[1]; const l = ACH.filter(q => q.kind === a.kind); a.step = l.length; }
const nick = a => t('n' + a.kind[0].toUpperCase() + a.kind.slice(1)) + (ACH.filter(q => q.kind === a.kind).length > 1 ? ' ' + a.step : '');
const achDone = (a, l) => a.g === 'other' ? S.ach[a.id] : S.prog[l]?.ach?.[a.id];
// Trophies in the challenges group come with a prize: coins, then a badge, and a title for the hardest one.
for (const k in TROPHY_TITLES) {
  const l = ACH.filter(a => a.id === k + a.n), r = seeded('trophy-' + k);
  l.forEach((a, i) => { const p = (i + 1) / l.length; a.prize = i === l.length - 1 ? { item: titleId(TROPHY_TITLES[k]) } : i % 3 === 2 ? { item: makeItem({ ...SHOP_ONLY, em: ['star', 'bolt', 'flame', 'gem'] }, r, 'badge') } : { coins: 3 + 2 * i }; if (a.prize.item) RARE[itemKey(a.prize.item)] ||= p === 1 ? 'awesome' : 'cool'; });
}
function checkAch() {
  if (!S) return; let any = 0;
  const give = (a, l) => {
    const box = l ? S.prog[l].ach : S.ach, id = l ? l + ':' + a.id : a.id; if (!box[a.id] && a.get(l ? S.prog[l] : null) >= a.n) { box[a.id] = Date.now(); any++; toast(ICON.trophy, (l ? langName(l) + ': ' : '') + nick(a) + ': ' + a.text()); }
    if (!a.prize || !box[a.id] || S.won[id]) return; S.won[id] = 1; any++; // an item already won in another language becomes coins
    const it = a.prize.item, c = it && owns(it) ? 10 : a.prize.coins; if (c) addCoins(c); else S.owned[it] = Date.now(); toast(c ? ICON.coin : it.startsWith('title') ? ICON.trophy : `<i class="tprize">${itemArt(it)}</i>`, c ? '+' + c : itemName(it));
  };
  for (const l in S.prog) { if (S.prog[l].n) { progOf(l); for (const a of ACH) if (a.g !== 'other') give(a, l); } } for (const a of ACH) if (a.g === 'other') give(a);
  if (any) { save(); badge(); }
}
function addCoins(n) { S.coins += n; S.st.coins += n; }
// The three characters you can bump into while talking to someone in a level.
const GUESTS = {
  Justin: { skin: 1, face: 1, hair: 1, hairC: 1, shirt: 'shirt:hoodie:bolt:1c9cea:ffd21f', pants: 'pants:long:plain:2b3147:ffffff', shoes: 'shoes:sneaker:plain:ffffff:e02d3c', hat: 'hat:cap:talk:e02d3c:ffffff', glasses: '', extra: '' },
  Cali: { skin: 3, face: 3, hair: 4, hairC: 3, shirt: 'shirt:tee:heart:ffd23f:f06bb0', pants: 'pants:shorts:plain:2f9fd8:ffffff', shoes: 'shoes:sandal:plain:f06bb0:ffffff', hat: 'hat:flower:plain:ff7a3d:ffd23f', glasses: 'glasses:heart:plain:f06bb0:ffd6ea', extra: '' },
  Dawson: { skin: 5, face: 2, hair: 3, hairC: 0, shirt: 'shirt:jacket:plain:2fb457:ffffff', pants: 'pants:baggy:camo:8a7a4a:5a5230', shoes: 'shoes:boot:plain:8a5a34:2b3147', hat: '', glasses: 'glasses:round:plain:2b3147:bfe6ff', extra: 'extra:chain:star:f7c21f:f7c21f' },
};
function stranger() {
  const hue = () => hsv(rnd(360), .35 + Math.random() * .6, .45 + Math.random() * .55), p = pick(PASSES), item = k => { const won = p.rewards.filter(r => r.item && r.item.startsWith(k + ':')); return tint(Math.random() < .5 && won.length ? pick(won).item : pick(STARTER[k]), hue()); };
  const worn = Math.random() < .35 ? pick(STARTER.face) : '';
  return { skin: rnd(SKINS.length - 1), face: rnd(FACES), hair: rnd(HAIR_STYLES), hairC: rnd(8), shirt: item('shirt'), pants: item('pants'), shoes: item('shoes'), glasses: worn.startsWith('glasses') ? worn : '', hat: worn.startsWith('hat') ? worn : '', extra: '' };
}
