// Starter clothes, passes, shop stock and achievements.
'use strict';
// Everyone starts with a few plain shapes in three colors each. More colors are unlocked in the shop; hair can be any color.
const START_COLORS = { shirt: ['ff5a1f:ffffff', '1c9cea:ffffff', '2fb457:ffffff'], pants: ['2f5fa8:ffffff', '2b3147:ffffff', '8a5a34:ffffff'], shoes: ['2b3147:ffffff', 'e02d3c:ffffff', 'f2f4f8:2b3147'] };
const STARTER = {
  shirt: START_COLORS.shirt.flatMap(c => ['tee', 'hoodie', 'polo', 'jacket'].map(s => `shirt:${s}:plain:${c}`)), pants: START_COLORS.pants.flatMap(c => ['long', 'shorts', 'skirt', 'baggy'].map(s => `pants:${s}:plain:${c}`)),
  shoes: START_COLORS.shoes.flatMap(c => ['sneaker', 'boot', 'sandal', 'high'].map(s => `shoes:${s}:plain:${c}`)), face: ['hat:top:plain:2b3147:e02d3c', 'glasses:round:plain:2b3147:bfe6ff', 'glasses:clown:plain:ffffff:ff5a1f', 'glasses:shades:plain:15171f:7d8596', ...['53301c', '1c1c28', 'c98a4b', 'e6e9ee'].flatMap(c => ['stache', 'beard'].map(s => `glasses:${s}:plain:${c}:ffffff`))],
  extra: [], emote: ['emote:cheer:plain:ffd23f:ff5a1f'], idle: Idles.FIRST.map(k => `idle:${k}:plain:ffd23f:ff5a1f`), scene: ['scene:-:plain:bfeaff:ffffff'], title: ['title:newcomer:plain:ffffff:000000'],
};
const START_FACES = [0, 1, 2, 5, 6, 7], START_HAIR = [1, 3, 4, 5, 6, 7, 8, 9, 10, 0];
const TINT = new Set(['shirt', 'pants', 'shoes']); // slots whose items come in several colors
// Two ids are the same item when only the color is different.
const itemKey = id => TINT.has(cut(id).k) ? id.split(':').slice(0, 3).join(':') : id;
// The same for the lists a player picks from: there, everything but titles and faces has one tile for all its colors.
const tileKey = id => /^(title|look|emote|idle)/.test(id) ? id : id.split(':').slice(0, 3).join(':');
// Hue 0-360, saturation and brightness 0-1, to a hex color.
function hsv(h, s, v) { const f = n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0'); }; return f(5) + f(3) + f(1); }
const lum = h => { const n = parseInt(h, 16); return ((n >> 16) * 3 + (n >> 8 & 255) * 6 + (n & 255)) / 10; };
function tint(id, hex) { const { k, s, p, b } = cut(id); return [k, s, p, hex, Math.abs(lum(hex) - lum(b)) < 36 ? (lum(hex) > 130 ? '2b3147' : 'ffffff') : b].join(':'); }
/* ---------- Titles and rarity ---------- */
const titleId = k => `title:${k}:plain:ffffff:000000`;
const PASS_TITLES = { learner: ['bookworm', 'chatterbox'], festive: ['snowstar', 'giftgiver'], creepy: ['nightowl', 'ghostwhisperer'], super: ['sidekick', 'superhero'], space: ['stargazer', 'explorer'], greedy: ['collector', 'golden'], cops: ['detective', 'mastermind'], toys: ['toymaker'], ocean: ['deepdiver'], bugs: ['bugwhisperer'], west: ['sheriff'], robots: ['inventor'], knights: ['roundtable'], gods: ['olympian'], neon: ['neonrider'], crystal: ['gemheart'], pirate: ['sailor', 'captain'], dino: ['fossil', 'dinorider'], dragon: ['tamer', 'firebreather'], ninja: ['shadow', 'ninjamaster'] };
const SHOP_TITLES = ['earlybird', 'coffeelover', 'traveler', 'coolcat', 'lucky', 'daydreamer', 'musicfan', 'speedster', 'bigbrain', 'trendsetter', 'legend', 'challenger', 'perfectionist', 'fastthinker', 'unstoppable', 'nevermiss', 'genius', 'allrounder'];
// From plain to special. Shop items get theirs from the price, pass items from how late they come, starting items are basic.
const RARITY = ['basic', 'common', 'uncommon', 'cool', 'awesome', 'limited'];
const costRarity = c => c <= 7 ? 'common' : c <= 13 ? 'uncommon' : c <= 25 ? 'cool' : 'awesome';
const lateRarity = p => p < .35 ? 'common' : p < .65 ? 'uncommon' : p < .87 ? 'cool' : 'awesome';
const RARE = {}; // itemKey -> rarity, for everything in a pass
const rarity = id => { const k = itemKey(id); if (/^\w+:[tbn]-/.test(id)) return 'limited'; return FREE.has(k) || k.startsWith('emote:cheer') ? 'basic' : S && S.rare[k] || RARE[k] || 'common'; };
const themeName = k => (DATA[uiLang()] || DATA.en).themes?.[k] || DATA.en.themes[k];
const titleText = id => themeOf(cut(id).s) ? themeName(cut(id).s.slice(2)) : (DATA[uiLang()] || DATA.en).titles[cut(id).s] || DATA.en.titles[cut(id).s] || '';
const SLOT_NAME = { glasses: 'faceAcc', look: 'face', extra: 'pet', back: 'backs', neck: 'necks', emote: 'emotes', idle: 'idles' };
// Extras are worn in three places: around the neck, on the back, or as a pet beside the player. One of each can be worn.
const NECK = new Set(['scarf', 'chain', 'medal', 'tie', 'apron', 'stetho', 'lei']), BACK = new Set(['cape', 'wings', 'pack', 'jet', 'tail', 'balloon', 'guitar', 'sack', 'surfboard']);
const slotOf = id => { const { k, s } = cut(id), P = propOf(s); return k !== 'extra' ? k : P ? (P.slot === 'pet' ? 'extra' : P.slot) : NECK.has(s) || s.startsWith('n-') ? 'neck' : BACK.has(s) || s.startsWith('b-') ? 'back' : 'extra'; };
const itemName = id => { const { k, s, p } = cut(id); return k === 'title' ? titleText(id) : k === 'emote' ? t('em_' + s) : k === 'idle' ? t('id_' + s) : propOf(s) ? t(PASS[propOf(s).pass].nm) + ' · ' + t(SLOT_NAME[slotOf(id)] || k) : themeOf(s) ? themeName(s.slice(2)) + ' · ' + t(SLOT_NAME[slotOf(id)] || k) : p === 'gold' ? ((DATA[uiLang()] || DATA.en).names[s] || s) + ' · ' + t('gold') : k === 'look' ? t('face') : k === 'scene' ? t('scene') : (DATA[uiLang()] || DATA.en).names[s] || s; };
const FREE = new Set(Object.values(STARTER).flat().map(itemKey));
const FREE_IDS = new Set(Object.values(STARTER).flat());
const owns = id => !id || FREE_IDS.has(id) || !!(S && S.owned[id]);
// Badges were taken out. The steps of passes that had one, and the badges players own, become something else with the same emblem.
const unbadge = id => typeof id === 'string' && id.startsWith('badge:') ? id.replace(/^badge:t-/, 'extra:n-').replace(/^badge:(disc|shield|hex|burst)/, (_, s) => ({ disc: 'hat:headband', shield: 'extra:pack', hex: 'extra:scarf', burst: 'extra:guitar' })[s]) : id;
// Every color of an item that the player has unlocked.
const colorsOf = id => { const k = tileKey(id); return [...FREE_IDS, ...(S ? Object.keys(S.owned) : [])].filter(o => tileKey(o) === k); };
const DEFAULT_AV = () => ({ skin: rnd(SKINS.length - 1), face: 0, look: '', hair: START_HAIR[rnd(8)], hairC: rnd(6), shirt: STARTER.shirt[0], pants: STARTER.pants[0], shoes: STARTER.shoes[0], glasses: '', hat: '', extra: '', scene: STARTER.scene[0], title: STARTER.title[0], emote: STARTER.emote[0] });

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
  { id: 'toys', nm: 'pToys', tier: 'basic', bg: ['29a8e0', 'ff5a5a'], pal: ['ff4b4b', '29a8e0', 'ffd23f', '3fbf5a', 'ff8fc4', 'ffffff'], hats: ['party', 'propeller', 'cap', 'bow', 'beanie'], glasses: ['star', 'round', 'clown', 'heart', 'three'], extras: ['balloon', 'bot', 'dog', 'pack', 'tie', 'medal'], em: ['star', 'heart', 'rocket', 'gift'], shirts: ['tee', 'hoodie', 'polo', 'vest'], shoes: ['sneaker', 'boot'] },
  { id: 'space', nm: 'pSpace', tier: 'cool', bg: ['1a1f5c', '7a3df0'], pal: ['e9eef8', '2a2f7a', '7a3df0', '55e07a', 'ff7a3d', '29c4e8', '10142e'], hats: ['space', 'antenna', 'phones', 'halo', 'beanie'], glasses: ['robot', 'visor', 'goggles', 'star', 'shades'], extras: ['jet', 'ufo', 'bot', 'pack', 'balloon', 'cape'], em: ['alien', 'rocket', 'star', 'moon'], shirts: ['armor', 'jacket', 'hoodie', 'tee'], shoes: ['rocket', 'boot', 'sneaker'] },
  { id: 'greedy', nm: 'pGreedy', tier: 'cool', bg: ['f7b500', '9a5b00'], pal: ['f7c21f', 'c98a00', '1f1a10', 'fff3c4', '15803d', '7a1fa0', 'ffffff'], hats: ['crown', 'top', 'cowboy', 'cap', 'halo'], glasses: ['kitty', 'monocle', 'shades', 'star', 'round'], extras: ['chain', 'sack', 'medal', 'cape', 'cat', 'bird'], em: ['coin', 'gem', 'star'], shirts: ['suit', 'jacket', 'robe', 'tee'], shoes: ['sneaker', 'boot'] },
  { id: 'cops', nm: 'pCops', tier: 'cool', bg: ['1d3f8f', '20222e'], pal: ['1d3f8f', '14161f', 'f3f4f8', 'f0b400', '7f8797', 'c9252d', '5a4632'], hats: ['police', 'robber', 'cowboy', 'cap', 'beanie'], glasses: ['clown', 'mask', 'shades', 'visor', 'monocle'], extras: ['sack', 'dog', 'medal', 'chain', 'tie', 'bot'], em: ['badge', 'print', 'coin', 'star'], shirts: ['jacket', 'tee', 'polo', 'suit'], shoes: ['boot', 'sneaker'], stripes: 1 },
  { id: 'ocean', nm: 'pOcean', tier: 'cool', bg: ['0f9fd0', '0a3f8a'], pal: ['0f9fd0', '0a3f8a', 'ff7a6b', 'ffd98a', '5fe0d0', 'ffffff', 'ff9f3a'], hats: ['cap', 'headband', 'flower', 'beanie', 'cowboy'], glasses: ['goggles', 'shades', 'round', 'visor', 'snorkel'], extras: ['penguin', 'pack', 'bird', 'chain', 'scarf', 'balloon'], em: ['anchor', 'star', 'scale', 'moon'], shirts: ['tee', 'polo', 'vest', 'hoodie'], shoes: ['sandal', 'sneaker'] },
  { id: 'bugs', nm: 'pBugs', tier: 'cool', bg: ['7ac943', 'e0342f'], pal: ['7ac943', 'e0342f', '1d1a1a', 'ffcf3a', '3f7a2f', 'ff8a3c', 'f4f0dc'], hats: ['antenna', 'flower', 'cap', 'cowboy', 'beanie'], glasses: ['round', 'goggles', 'heart', 'square', 'shades'], extras: ['wings', 'pack', 'scarf', 'medal', 'bird', 'balloon'], em: ['leaf', 'web', 'star', 'heart'], shirts: ['tee', 'vest', 'polo', 'hoodie'], shoes: ['boot', 'sneaker'] },
  { id: 'pirate', nm: 'pPirate', tier: 'awesome', bg: ['0d6e80', '3a1f14'], pal: ['14202e', 'c52233', 'f1e7d0', 'd9a521', '0d6e80', '6b3f22', 'e8752a'], hats: ['pirate', 'ninja', 'cowboy', 'robber', 'crown'], glasses: ['skull', 'patch', 'monocle', 'goggles', 'round'], extras: ['bird', 'sack', 'chain', 'cape', 'scarf', 'pack', 'cat'], em: ['anchor', 'skull', 'bone', 'gem', 'coin'], shirts: ['vest', 'jacket', 'robe', 'tee', 'suit'], shoes: ['boot', 'sandal'] },
  { id: 'dino', nm: 'pDino', tier: 'awesome', bg: ['4caf3a', '8a5a22'], pal: ['4caf3a', '1f7a4a', 'f28a1c', '8a5a34', 'f6e3b0', '6b4fc4', 'd83c34'], hats: ['horns', 'viking', 'cowboy', 'cap', 'flower'], glasses: ['skull', 'goggles', 'round', 'square', 'shades'], extras: ['tail', 'pack', 'scarf', 'balloon', 'medal', 'sack'], em: ['bone', 'paw', 'leaf', 'scale', 'flame'], shirts: ['hoodie', 'vest', 'tee', 'polo', 'jacket'], shoes: ['claw', 'boot', 'sandal'] },
  { id: 'west', nm: 'pWest', tier: 'awesome', bg: ['d98a3a', '7a3a1c'], pal: ['d98a3a', '7a3a1c', 'c9402f', 'f1dcb0', '2f6a8a', '3f7a4a', '23202e'], hats: ['cowboy', 'robber', 'headband', 'cap', 'top'], glasses: ['patch', 'shades', 'monocle', 'round', 'mask'], extras: ['guitar', 'scarf', 'chain', 'sack', 'dog', 'medal', 'tie'], em: ['badge', 'star', 'coin', 'skull', 'flame'], shirts: ['vest', 'jacket', 'polo', 'tee', 'suit'], shoes: ['boot', 'sandal'] },
  { id: 'robots', nm: 'pRobots', tier: 'awesome', bg: ['5a6a8a', '29c4e8'], pal: ['5a6a8a', '29c4e8', 'ff8a1f', 'dfe6f2', '2a3148', '8fe04a', 'e0334f'], hats: ['antenna', 'phones', 'halo', 'cap', 'beanie'], glasses: ['robot', 'visor', 'three', 'goggles', 'square'], extras: ['bot', 'jet', 'pack', 'ufo', 'chain', 'medal', 'cape'], em: ['bolt', 'rocket', 'gem', 'star', 'alien'], shirts: ['armor', 'jacket', 'hoodie', 'tee', 'vest'], shoes: ['rocket', 'boot', 'sneaker'] },
  { id: 'knights', nm: 'pKnights', tier: 'awesome', bg: ['3f5fb8', 'b8912f'], pal: ['3f5fb8', 'b8912f', 'c3ccd6', 'a32a34', '2f6a3a', 'f3eedd', '3a2f4a'], hats: ['knight', 'crown', 'viking', 'horns', 'top'], glasses: ['mask', 'monocle', 'visor', 'patch', 'round'], extras: ['cape', 'medal', 'chain', 'dog', 'drake', 'sack', 'scarf'], em: ['badge', 'gem', 'star', 'leaf', 'flame'], shirts: ['armor', 'robe', 'vest', 'suit', 'jacket'], shoes: ['boot', 'claw'] },
  { id: 'dragon', nm: 'pDragon', tier: 'legendary', bg: ['a3122a', 'ff9a1f'], pal: ['a3122a', 'ff7a1a', 'f7c21f', '1a1420', '0f8a7a', '5a2fa8', 'e8e4f0', '2f62d8'], hats: ['horns', 'knight', 'crown', 'dino', 'halo'], glasses: ['skull', 'visor', 'mask', 'goggles', 'monocle', 'star'], extras: ['wings', 'tail', 'drake', 'cape', 'chain', 'medal', 'sack'], em: ['flame', 'scale', 'gem', 'bolt', 'skull'], shirts: ['armor', 'robe', 'jacket', 'hoodie', 'vest'], shoes: ['claw', 'boot', 'rocket'] },
  { id: 'ninja', nm: 'pNinja', tier: 'legendary', bg: ['14161f', 'd01f3c'], pal: ['14161f', 'd01f3c', '3a4052', 'f1f1f4', '1f6fd0', '6a2fc0', '17906a', 'f0b400'], hats: ['ninja', 'robber', 'halo', 'ears', 'phones', 'horns'], glasses: ['kitty', 'mask', 'visor', 'shades', 'goggles', 'patch'], extras: ['scarf', 'cape', 'pack', 'cat', 'bird', 'jet', 'ghost'], em: ['shuriken', 'moon', 'bolt', 'flame', 'leaf'], shirts: ['robe', 'hoodie', 'armor', 'vest', 'tee'], shoes: ['sandal', 'boot', 'sneaker'] },
  { id: 'gods', nm: 'pGods', tier: 'legendary', bg: ['f0c23a', '3f7fe0'], pal: ['f0c23a', 'fffaf0', '3f7fe0', '7a3fb0', 'c9402f', '2f8a6a', '2a2440', 'dfe8ff'], hats: ['halo', 'crown', 'flower', 'horns', 'headband', 'viking'], glasses: ['star', 'mask', 'monocle', 'visor', 'heart', 'goggles'], extras: ['wings', 'cape', 'bird', 'chain', 'medal', 'dog', 'scarf'], em: ['bolt', 'star', 'moon', 'flame', 'gem'], shirts: ['robe', 'armor', 'vest', 'tee', 'suit'], shoes: ['sandal', 'boot', 'high'] },
  { id: 'neon', nm: 'pNeon', tier: 'legendary', bg: ['ff2fa0', '29e0ff'], pal: ['ff2fa0', '29e0ff', '14062e', '7a2fff', '29ff9a', 'ffe14a', 'ffffff', 'ff8a1f'], hats: ['phones', 'cap', 'headband', 'ears', 'beanie', 'antenna'], glasses: ['shades', 'visor', 'three', 'star', 'heart', 'goggles'], extras: ['guitar', 'jet', 'chain', 'cat', 'wings', 'pack', 'balloon'], em: ['bolt', 'heart', 'star', 'alien', 'skull'], shirts: ['jacket', 'tee', 'hoodie', 'vest', 'suit'], shoes: ['high', 'sneaker', 'rocket'] },
  { id: 'crystal', nm: 'pCrystal', tier: 'legendary', bg: ['8a5ae0', '5fd8f0'], pal: ['8a5ae0', '5fd8f0', 'ffb0e0', 'e8f6ff', '3a2a7a', '4fd0a8', '2f62d8', 'f7e08a'], hats: ['crown', 'halo', 'horns', 'santa', 'beanie', 'ears'], glasses: ['heart', 'monocle', 'star', 'mask', 'round', 'visor'], extras: ['wings', 'cape', 'fox', 'ghost', 'chain', 'medal', 'balloon'], em: ['gem', 'snow', 'star', 'moon', 'heart'], shirts: ['robe', 'suit', 'armor', 'jacket', 'hoodie'], shoes: ['boot', 'high', 'slipper'] },
];
// Time limited passes: ten items that nothing else has, and 50 coins at the very end. Five are for sale at a time,
// three that change every week and two that change every month. A pass that was bought is kept for good.
const LIMITED = { cost: 300, coins: 50, step: 90, week: 2973, month: 24323,
  months: ['samurai', 'phoenix', 'mermaid', 'pharaoh', 'unicorn', 'vampire', 'wizard', 'butterfly', 'volcano', 'yeti', 'gladiator', 'diver'],
  weeks: ['nightowl', 'snowman', 'rockstar', 'beekeeper', 'baker', 'polar', 'gamer', 'mushroom', 'firefighter', 'fairy', 'clockmaker', 'surfer', 'magician', 'gardener', 'hacker', 'lumberjack', 'blossom', 'racer', 'candy', 'jungle', 'scientist', 'soccer', 'jester', 'farmer', 'dj', 'fisher', 'painter', 'wanderer', 'moviestar', 'miner', 'rainwalker', 'archer', 'pizza', 'balloonist', 'boxer', 'scarecrow', 'mailcarrier', 'skater', 'chess', 'acrobat'],
};
const LIMITED_PASSES = [...LIMITED.weeks, ...LIMITED.months].map(k => {
  const T = TIMED[k], id = (slot, s = 't-' + k) => ({ item: `${slot}:${s}:plain:${six(T.bg[0])}:${six(T.bg[1])}` });
  return { id: k, tier: 'limited', cost: LIMITED.cost, step: LIMITED.step, n: T.beard ? 12 : 11, gain: LIMITED.coins, bg: T.bg, rewards: [id('extra', 'n-' + k), id('shoes'), id('pants'), id(T.look != null ? 'look' : 'glasses'), id('shirt'), id('scene'), id('extra', 'b-' + k), id('extra'), id('title'), id('hat'), { coins: LIMITED.coins }, ...(T.beard ? [id('glasses', 'b-' + k)] : [])] };
});
const PASS = Object.fromEntries([...PASSES, ...LIMITED_PASSES].map(p => [p.id, p]));
PASS.alien = { nm: 'nUfo', bg: ['8f7ae8', '8ee07a'] }; // only a name and colors for the alien things, it can't be picked or bought
const passName = p => p.nm ? t(p.nm) : t('passOf', { x: themeName(p.id) });
// The five that can be bought today, with the moment each one goes away.
function limitedNow() {
  const at = periods(), from = (l, now, start, n) => Array.from({ length: n }, (_, i) => PASS[l[((now - start) * n + i) % l.length]]), pick = (l, now, start, n, end, k) => from(l, now + l.length * 1000, start, n).map((p, i) => { const key = k + now + ':' + i, x = Live.slot(key, p); return { p: x, end: +end, key, was: x !== p && p }; });
  return [...pick(LIMITED.weeks, at.wk, LIMITED.week, 3, at.week, 'w'), ...pick(LIMITED.months, at.mo, LIMITED.month, 2, at.month, 'm')].filter((x, i, l) => l.findIndex(y => y.p === x.p) === i && (Admin.on || !Live.off(x.p.id)));
}
const PATS = ['plain', 'stripes', 'bars', 'slant', 'dots', 'checks', 'plaid', 'zig', 'camo', 'fade', 'spark'];
const ALL = { shirt: ['tee', 'hoodie', 'polo', 'jacket', 'vest', 'suit', 'robe', 'armor'], pants: ['long', 'shorts', 'skirt', 'baggy', 'flare', 'cargo', 'overall'], shoes: ['sneaker', 'boot', 'sandal', 'high', 'slipper', 'claw', 'rocket'] };
// Bundles: outfits in one style, like beachwear or sleepwear. The pieces fit the style, not one color; a list holds the choices that take turns. Three other styles are for sale every week.
const BUNDLES = {
  winter: { hat: ['beanie:snow:e02d3c:ffffff', 'beanie:zig:1f7a5a:ffffff'], glasses: 'goggles:plain:2b3147:ffb03a', shirt: ['jacket:snow:2f7fd0:ffffff', 'jacket:plaid:c9342c:f4ead2'], pants: 'long:plain:3a4052:ffffff', shoes: 'boot:plain:8a5a34:f4e4c8', extra: ['scarf:stripes:ffc53a:e02d3c', 'scarf:zig:ffffff:2f7fd0'], scene: '-:snow:a9d8f5:ffffff' },
  beach: { hat: ['sunhat:plain:f2d08a:ff6a5a', 'headband:star:12b5b0:ffffff'], glasses: 'shades:plain:23202e:ff8a3c', shirt: ['vest:slant:ffffff:29b6e8', 'tee:star:ff7a6b:fff3c4'], pants: ['shorts:leaf:12a5a0:ffe14a', 'shorts:dots:ff5a9e:ffffff'], shoes: 'sandal:plain:c98a4b:fff3c4', extra: ['balloon:star:ff5a4a:ffffff', 'balloon:anchor:1c9cea:ffffff'], scene: '-:star:ffe2a0:ff9f5a' },
  sports: { hat: ['headband:bolt:ffffff:e02d3c', 'cap:bolt:23304a:ffd23f'], glasses: 'visor:plain:15171f:29c4e8', shirt: ['polo:bars:e02d3c:ffffff', 'vest:bolt:2fb457:ffffff'], pants: 'shorts:side:23304a:ffffff', shoes: 'sneaker:bolt:f4f6fa:ff6a1f', extra: 'medal:star:f7c21f:1c5fd0', scene: '-:checks:6fc46a:5cb558' },
  royal: { hat: 'crown:plain:f7c21f:e0305a', glasses: 'monocle:plain:f7c21f:dff4ff', shirt: ['suit:gem:23285a:f7c21f', 'robe:gem:a3122a:f7c21f'], pants: 'flare:plain:f3ead8:c9a227', shoes: 'high:gem:3a2030:f7c21f', extra: ['cape:gem:a3122a:fff3d0', 'cape:gem:6a2fa8:ffe9a0'], scene: '-:gem:5a1f7a:8a4fb0' },
  garden: { hat: ['sunhat:leaf:e8d08a:3f9a3a', 'flower:plain:ff7ab0:ffd23f'], glasses: 'round:plain:7a4a28:dff4ff', shirt: ['tee:plaid:f2a03a:fff3d0', 'tee:stripes:e0709f:ffffff'], pants: 'overall:plain:4a7ab0:ffd23f', shoes: 'boot:plain:2f8a4a:ffe14a', extra: 'pack:leaf:a8713c:8fd66e', scene: '-:leaf:c9eaa8:7bc74a' },
  music: { hat: 'phones:plain:15171f:ff2fa0', glasses: ['star:plain:ffd23f:ff2fa0', 'shades:plain:15171f:29e0ff'], shirt: ['jacket:bolt:23202e:e9eef8', 'tee:skull:15171f:ff4a4a'], pants: 'baggy:plaid:8a2f3a:23202e', shoes: 'high:star:f4f6fa:15171f', extra: 'guitar:bolt:e0301e:ffe14a', scene: '-:bolt:3a1f6a:7a4fe0' },
  kitchen: { hat: 'chef:plain:ffffff:f1f4f9', glasses: 'round:plain:2b3147:dff4ff', shirt: 'polo:plain:ffffff:2b3147', pants: 'baggy:checks:3a4052:e9eef5', shoes: 'slipper:plain:15171f:8d96a8', extra: ['apron:heart:e6334a:ffffff', 'apron:leaf:2f8a6a:fff6e0'], scene: '-:checks:fff0dc:ffc9a8' },
  night: { hat: ['nightcap:stripes:5a7fe0:ffffff', 'nightcap:stripes:e0709f:fff3f8'], glasses: ['sleepmask:plain:3a2f7a:ffe08a', 'sleepmask:plain:ff9ac0:ffffff'], shirt: ['hoodie:moon:7a8fe8:fff3c4', 'robe:star:b48ae0:fff3c4'], pants: ['long:moon:4a5fc0:ffe9a0', 'long:dots:ffc9de:e0709f'], shoes: 'slipper:paw:ffffff:ff9ac0', extra: 'ghost:plain:ffffff:c9d8ff', scene: '-:moon:1d2459:ffe08a' },
  viking: { hat: 'viking:plain:8d96a8:f4ead2', glasses: 'patch:plain:3a2818:c98a4b', shirt: 'armor:shuriken:7a4a28:d9a441', pants: 'cargo:plain:4f6a4a:e8d3a8', shoes: 'boot:plain:5a3a22:e8d3a8', extra: 'sack:coin:b08a5a:ffd23f', scene: '-:anchor:5a8aa0:dfeef5' },
  fire: { hat: 'horns:plain:2b1a14:ffc21f', glasses: 'mask:plain:d23a1a:ffc21f', shirt: 'hoodie:flame:23202e:ff7a1a', pants: 'flare:flame:c92a1a:ffc21f', shoes: 'claw:plain:3a2020:ffb02f', extra: 'drake:plain:e0482a:ffc21f', scene: '-:flame:5a1410:ff8a1f' },
  party: { hat: 'party:dots:ff5a9e:ffe14a', glasses: ['star:plain:ffd23f:29a8e0', 'heart:plain:ff5a9e:ffd6ea'], shirt: ['tee:spark:29a8e0:ffe14a', 'suit:spark:8a4fe0:ffe14a'], pants: ['skirt:stripes:ffcf3a:ff7a3c', 'long:dots:2fb457:ffe14a'], shoes: 'high:star:ff6a3c:ffffff', extra: 'balloon:gift:ffd23f:e02d6a', scene: '-:gift:c9f0ff:ff8fc4' },
  pets: { hat: 'ears:plain:8a5a34:ffc9d8', glasses: 'square:plain:2b3147:dff4ff', shirt: 'hoodie:paw:f2c48a:8a5a34', pants: 'overall:plain:5a7fb0:ffd23f', shoes: 'slipper:paw:8a5a34:fff0dc', extra: ['panda:plain:23202e:ffffff', 'fox:plain:ff8a3c:ffffff'], scene: '-:paw:d6f0b8:8a5a34' },
  build: { hat: 'hardhat:plain:ffc91f:ffffff', glasses: 'goggles:plain:3a4052:bfe6ff', shirt: ['vest:stripes:ff7a1f:fff06a', 'tee:plaid:c9342c:23304a'], pants: 'overall:plain:3f6aa8:ffd23f', shoes: 'boot:plain:c98a4b:3a2818', extra: 'pack:bolt:8a5a34:ffc91f', scene: '-:slant:ffd23f:2b3147' },
  doctor: { hat: 'beanie:heart:3fb5a8:ffffff', glasses: 'round:plain:5a6a8a:dff4ff', shirt: 'jacket:plain:ffffff:7fd0c8', pants: 'long:plain:3fb5a8:ffffff', shoes: 'sneaker:plain:f4f6fa:e0334f', extra: 'stetho:plain:3a4052:dfe6f0', scene: '-:heart:e4f6f8:ff8a9a' },
  detective: { hat: 'cowboy:plain:7a5a3c:2b2018', glasses: ['monocle:plain:c9a227:dff4ff', 'stache:plain:53301c:ffffff'], shirt: ['suit:plaid:a8895a:7a2f2f', 'suit:plain:b89a68:23304a'], pants: 'long:plain:4a4038:c8b48a', shoes: 'sneaker:plain:3a2418:c98a4b', extra: 'tie:plain:7a2f2f:e8d3a8', scene: '-:print:c8b48a:7a5a3c' },
  artist: { hat: ['beret:plain:c9283a:ffffff', 'beret:plain:23304a:ffffff'], glasses: 'cateye:plain:2b3147:dff4ff', shirt: ['tee:stripes:ffffff:23304a', 'tee:stripes:ffffff:c9283a'], pants: 'overall:dots:4a7ab0:ffcf3a', shoes: 'slipper:plain:23202e:ffffff', extra: ['scarf:plain:ffcf3a:e0503a', 'scarf:dots:e0503a:ffffff'], scene: '-:heart:fff0dc:f2a07a' },
  picnic: { hat: ['boater:plain:f2d9a0:e0303a', 'boater:plain:f2d9a0:2f7fd0'], glasses: 'flowers:plain:ff8ab8:fff0a8', shirt: ['polo:checks:ffffff:e0303a', 'polo:checks:ffffff:2f7fd0'], pants: ['skirt:plain:fff3dc:e0303a', 'shorts:plain:e8d3a8:7a5a3c'], shoes: 'sandal:plain:a8713c:fff3c4', extra: ['hedgehog:plain:8a5a34:f2d9b0', 'bunny:plain:d9b48a:ffb0c0'], scene: '-:checks:a6e07a:86cc5c' },
};
// Shapes that only the shop sells.
const SHOP_ONLY = { id: 'shop', pal: ['e6334a', '1c9cea', 'ffcf3a', '2fb457', '7a4fe0', 'ff8a3c', '22304a', 'ffffff', 'f06bb0', '8a5a34'], hats: ['chef', 'viking', 'propeller', 'headband', 'beret', 'bucket', 'boater'], glasses: ['three', 'snorkel', 'cateye', 'flowers'], extras: ['guitar', 'penguin', 'fox', 'panda', 'bunny', 'turtle', 'hedgehog', 'lei', 'surfboard'], em: ['star', 'heart', 'bolt', 'paw', 'gem', 'flame', 'moon'], shirts: ['tee', 'jacket', 'suit', 'vest', 'hoodie'], shoes: ['sneaker', 'boot'] };
const used = new Set(FREE);
// Items whose pattern is not drawn would look the same with another pattern, so it is left out of their id.
const plainer = id => /^(shoes:(sandal)|hat:(crown|space|antenna|santa|horns|halo|phones|flower|antlers|pumpkin|knight|grad|ears|police|robber|dino|bow|chef|viking|propeller)|extra:(guitar|penguin|fox|panda|wings|pack|jet|scarf|tie|tail|cat|dog|ghost|ufo|bird|drake|bot|bunny|turtle|hedgehog|lei))/.test(id) ? id.replace(/^(\w+:\w+):[\w-]+/, '$1:plain') : id;
// Every shirt, pair of pants and pair of shoes is a new shape or pattern, never just a new color.
function makeItem(p, r, slot) {
  const g = a => a[Math.floor(r() * a.length)], pat = () => r() < .5 ? g(p.em) : p.stripes && r() < .3 ? 'stripes' : g(PATS);
  for (let i = 0; ; i++) {
    const wide = i > 60, a = g(p.pal); let b = g(p.pal); if (a === b || TINT.has(slot) && Math.abs(lum(a) - lum(b)) < 36) continue;
    const id = {
      shirt: () => `shirt:${g(wide ? ALL.shirt : p.shirts)}:${pat()}:${a}:${b}`, pants: () => `pants:${g(ALL.pants)}:${r() < .15 ? 'side' : pat()}:${a}:${b}`, shoes: () => `shoes:${g(wide ? ALL.shoes : [...p.shoes, 'high', 'slipper'])}:${pat()}:${a}:${b}`,
      glasses: () => `glasses:${g(p.glasses)}:plain:${a}:${b}`, hat: () => `hat:${g(p.hats)}:${pat()}:${a}:${b}`, extra: () => `extra:${g(p.extras)}:${g(p.em)}:${a}:${b}`, scene: () => `scene:-:${r() < .6 ? g(p.em) : g(PATS.slice(1))}:${a}:${b}`,
    }[slot]();
    const full = plainer(id), k = itemKey(full);
    if (!used.has(k) || i > 2000) { used.add(k); return full; }
  }
}
// Victory emotes: the dance a character does after a level. Everyone starts with the first one; the wilder a dance, the harder it is to get.
const PASS_EMOTES = { learner: 'wave', festive: 'clap', creepy: 'twist', toys: 'disco', space: 'moonwalk', dino: 'stomp', robots: 'robot', ninja: 'flip', neon: 'headspin', super: 'fly', greedy: 'rain', cops: 'salute', ocean: 'swim', bugs: 'worm', west: 'lasso', knights: 'bow', gods: 'thunder', crystal: 'magic', pirate: 'row', dragon: 'roar' }, // The shop has three groups that take turns: a few easy ones every day, better ones every week and the wildest every month.
  SHOP_ROTA = { daily: { skip: 10, spin: 12, jacks: 12, zombie: 14, drums: 14, guitar: 16, dab: 20, maracas: 14, kisses: 16 }, weekly: { hula: 26, chicken: 28, surf: 30, running: 32, shuffle: 36, floss: 40, flex: 42, lift: 44, boxing: 30, trumpet: 34, pogo: 38 }, monthly: { kicks: 60, cartwheel: 68, ballet: 74, handstand: 80, karate: 90, float: 110, skate: 72, carpet: 100, trophy: 120 } },
  SHOP_EMOTES = Object.assign({}, ...Object.values(SHOP_ROTA));
// Four passes have a second dance, and every pass one more prop (PASS_MORE in js/props.js). They take the place of plain clothes, so that all other steps stay as they are.
const PASS_ENCORE = { neon: 'dj', festive: 'fireworks', knights: 'sword', toys: 'unicycle' };
const EMOTE_NAMES = ['cheer', ...Object.values(PASS_EMOTES), ...Object.values(PASS_ENCORE), ...Object.keys(SHOP_EMOTES)], emoteId = k => STARTER.emote[0].replace('cheer', k);
const emoteCls = av => 'em-' + (av.emote ? cut(av.emote).s : 'cheer');
for (const k in SHOP_EMOTES) RARE[emoteId(k)] = costRarity(SHOP_EMOTES[k]);
// Idle animations (js/idles.js) that are not there from the start (of all eating and drinking, only the apple is): two at a time in every part of the shop, and one each in eight passes.
const PASS_IDLES = { pirate: 'spyglass', ocean: 'bubbles', toys: 'juggle', super: 'dumbbell', robots: 'drone', creepy: 'flashlight', dino: 'egg', dragon: 'marshmallow' }, SHOP_IDLES = { daily: { coffee: 10, popcorn: 12, soda: 8, gum: 10, icecream: 11, cube: 13 }, weekly: { yoyo: 26, book: 30, taco: 24, burrito: 28, knit: 26, kite: 32, paint: 34 }, monthly: { basketball: 60, umbrella: 68, fishing: 64, ukulele: 70 } };
const idleId = k => `idle:${k}:plain:ffd23f:ff5a1f`, IDLE_NAMES = [...Idles.FIRST, ...Object.values(PASS_IDLES), ...Object.values(SHOP_IDLES).flatMap(Object.keys)];
const idleCost = id => Object.assign({}, ...Object.values(SHOP_IDLES))[cut(id).s];
for (const l of Object.values(SHOP_IDLES)) for (const k in l) RARE[idleId(k)] = costRarity(l[k]);
// Says which kind of animation it is, because both kinds are sold side by side.
const kindName = id => { const k = { emote: 'kEmote', idle: 'kIdle' }[cut(id).k]; return k ? t(k) : ''; };
const kindTag = id => kindName(id) && `<small class="kind">${esc(kindName(id))}</small>`;
// How a character moves when this item is shown on it.
const showCls = (id, av) => cut(id).k === 'emote' ? emoteCls(av) : cut(id).k === 'idle' ? 'em-i_' + cut(id).s : 'idle';
// The same character with an item put on. An idle animation is added to the ones that are on; when there is no room, the first one makes place.
function putOn(av, id) {
  if (cut(id).k !== 'idle') return { ...av, [slotOf(id)]: id }; const k = cut(id).s, on = Idles.picked(av); return { ...av, idles: on.includes(k) ? on : [...on.slice(on.length >= Idles.MAX ? 1 : 0), k] };
}
// The clothes further on in a pass carry an emblem that only this pass has, on a shape it did not have before.
const SIGNED = { shirt: ALL.shirt, pants: ALL.pants, shoes: ALL.shoes.filter(s => s !== 'sandal'), badge: ['disc', 'shield', 'hex', 'burst'], hat: ['cap', 'beanie', 'top', 'party', 'witch', 'cowboy', 'pirate', 'ninja'], extra: ['cape', 'chain', 'medal', 'balloon', 'sack'], scene: ['-'] };
function signedItems(p, r) {
  const em = Object.keys(PASS_PROPS[p.id].em), all = {}; let last = '';
  for (const slot in SIGNED) all[slot] = shuffled(SIGNED[slot].flatMap(s => em.map(e => [s, e])), r);
  return slot => {
    if (!all[slot].length) slot = Object.keys(all).sort((x, y) => all[y].length - all[x].length)[0];
    const [s, e] = all[slot].splice(Math.max(0, all[slot].findIndex(x => x[1] !== last)), 1)[0]; last = e; // never the same emblem twice in a row, if there is a choice
    for (;;) { const a = p.pal[Math.floor(r() * p.pal.length)], b = p.pal[Math.floor(r() * p.pal.length)]; if (Math.abs(lum(a) - lum(b)) >= 36) { const id = `${slot}:${s}:${e}:${a}:${b}`; used.add(itemKey(id)); return id; } }
  };
}
const shuffled = (l, r) => l.map(x => [r(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
// The start of a pass has shapes that others have too, in its own colors. After that everything is new: its props, faces and dance, and clothes with its emblems.
const START_PART = .3;
for (const p of PASSES) {
  const T = TIERS[p.tier], r = seeded('pass-' + p.id), order = ['shirt', 'hat', 'pants', 'glasses', 'shoes', 'extra', 'shirt', 'hat', 'scene', 'glasses', 'extra', 'hat'];
  const at = new Map(T.coins.map((c, i) => [Math.round((i + 1) * T.n / (T.coins.length + .35)) - 1, c]));
  p.n = T.n; p.cost = p.free ? 0 : T.cost; p.gain = T.coins.reduce((x, y) => x + y, 0); let k = 0;
  const own = signedItems(p, r), late = ['shirt', 'badge', 'pants', 'hat', 'shoes', 'shirt', 'extra', 'pants', 'scene', 'shoes'], turn = Math.round(T.n * START_PART); let m = 0;
  p.rewards = Array.from({ length: T.n }, (_, i) => at.has(i) ? { coins: at.get(i) } : { item: i < turn ? makeItem(p, r, order[k++ % order.length]) : '' });
  const set = (at, id) => { let i = Math.max(turn, Math.min(T.n - 1, Math.round(at * T.n) - 1)); while (i >= turn && p.rewards[i].item !== '') i--; if (i < turn) { i = turn; while (p.rewards[i].item !== '') i++; } p.rewards[i] = { item: id }; };
  // The best title is the last reward, right after the dance. The props are spread out, one of each kind after the other, with the best of every kind late.
  const title = PASS_TITLES[p.id], dance = PASS_EMOTES[p.id], P = PASS_PROPS[p.id], props = []; set(1, titleId(title.at(-1))); if (dance) set(.985, emoteId(dance)); if (title[1]) set(.38, titleId(title[0]));
  for (let i = 0; i < 4; i++) for (const slot of ['mask', 'scene', 'hat', 'pet', 'neck', 'back']) { const s = Object.keys(P[slot] || {})[i]; if (s) props.push(`${{ mask: 'glasses', pet: 'extra', neck: 'extra', back: 'extra' }[slot] || slot}:p-${p.id}-${s}${/pet|neck|back/.test(slot) ? '-' + slot[0] : ''}:plain:${p.bg[0]}:${p.bg[1]}`); }
  props.forEach((id, i) => set(START_PART + (i + .6) / props.length * (1 - START_PART), id));
  PASS_LOOKS[p.id].forEach((k, j, l) => set(START_PART + (j + 1) / (l.length + 1) * (1 - START_PART), lookId(k))); // whole faces
  for (const x of p.rewards) if (x.item === '') x.item = unbadge(own(late[m++ % late.length]));
  // Puts something in the place of the plain piece of clothing that is closest to this part of the pass.
  const swap = (part, id) => { const plain = p.rewards.map((x, i) => i).filter(i => i >= turn && /^(shirt|pants|shoes|hat|extra)/.test(p.rewards[i].item || '') && !/:p-/.test(p.rewards[i].item)), at = Math.round(T.n * part); p.rewards[plain.sort((x, y) => Math.abs(x - at) - Math.abs(y - at))[0]] = { item: id }; };
  if (PASS_IDLES[p.id]) swap(.62, idleId(PASS_IDLES[p.id])); if (PASS_ENCORE[p.id]) swap(.8, emoteId(PASS_ENCORE[p.id])); swap(.5, `${propKind(PASS_MORE[p.id])}:${PASS_MORE[p.id]}:plain:${p.bg[0]}:${p.bg[1]}`);
  p.rewards.forEach((x, i) => { if (x.item) RARE[itemKey(x.item)] ||= lateRarity(i / T.n); });
}
// What the UFO on the world map leaves behind for someone who taps it. There is no other way to get these.
const ALIEN = ['shirt:hoodie:greenie:3a2f8a:8ee07a', 'pants:cargo:saucer:241d5c:b8a8ff', 'shoes:high:saucer:8ee07a:3a2f8a', 'look:visitor:plain:ffffff:000000', ...['hat:p-alien-mothership', 'glasses:p-alien-visor', 'extra:p-alien-buddy-p', 'extra:p-alien-tanks-b', 'extra:p-alien-beacon-n', 'scene:p-alien-landing'].map(s => s + ':plain:8f7ae8:8ee07a')];
for (const id of ALIEN) RARE[itemKey(id)] = 'awesome';
const passLevel = id => S.passes[id] ? Math.min(PASS[id].n, Math.floor(S.passes[id].xp / stepXp(id))) : 0;
// The pass that earns XP: the chosen one, or while an admin has disabled that, another one the player has. Null when all of them are disabled.
const passNow = () => !Live.off(S.pass) ? S.pass : (l => l.find(id => !passDone(id)) || l[0] || null)(Object.keys(S.passes).filter(id => PASS[id] && !Live.off(id)));
const passXp = xp => { const id = passNow(); if (id) S.passes[id].xp += xp; };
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
function colorStock(hour) {
  const all = new Map(); for (const id of [...FREE_IDS, ...Object.keys(S.owned)]) if (TINT.has(cut(id).k) && !/:[tbn]-|:gold:/.test(id) && !all.has(itemKey(id))) all.set(itemKey(id), id);
  return [...all].map(([k, id]) => { const r = seeded('color-' + hour + k); return { at: r(), id: tint(id, COLORS[Math.floor(r() * COLORS.length)]), cost: 3 + Math.floor(r() * 4) }; }).sort((a, b) => a.at - b.at).slice(0, 8);
}
function shopStock() {
  const { day, wk, mid, week, month: mon } = periods(), d = new Date(), themes = [...PASSES, ...Array(9).fill(SHOP_ONLY)];
  const hour = Math.floor(Date.now() / 36e5), turn = { daily: day, weekly: wk, monthly: d.getFullYear() * 12 + d.getMonth() };
  const make = (k, end, seed, slots, lo, hi) => {
    const extra = !Admin.on && S.fresh[k] && S.fresh[k][0] === seed ? S.fresh[k][1] : 0, r = seeded('shop-' + seed + (extra ? '+' + extra : '')), keep = new Set(used), theme = () => themes[Math.floor(r() * themes.length)];
    const items = slots.map(s => ({ id: s === 'title' ? titleId(SHOP_TITLES[(Math.floor(r() * SHOP_TITLES.length) + extra) % SHOP_TITLES.length]) : s === 'look' ? lookId(SHOP_LOOKS[(Math.floor(r() * SHOP_LOOKS.length) + extra) % SHOP_LOOKS.length]) : makeItem(theme(), r, s), cost: Math.round(lo + r() * (hi - lo)) }));
    const dances = Object.entries(SHOP_ROTA[k]), at = (turn[k] + extra) * 2; for (let i = 0; i < 2; i++) { const [n, cost] = dances[(at + i) % dances.length]; items.splice(3 + i * 4, 0, { id: emoteId(n), cost }); } const rest = Object.entries(SHOP_IDLES[k]); for (let i = 0; i < 2; i++) { const [n, cost] = rest[(at + i) % rest.length]; items.push({ id: idleId(n), cost }); } used.clear(); keep.forEach(x => used.add(x)); return { k, end: +end, seed, key: seed, items: extra ? items : items.map((it, i) => Live.good(seed, i, it)) };
  };
  // Three outfits a week, each sold as a whole for less than its parts.
  const kinds = Object.keys(BUNDLES), bundles = [['hat', 'shirt', 'pants', 'shoes'], ['hat', 'glasses', 'shirt', 'pants', 'extra'], ['hat', 'glasses', 'shirt', 'pants', 'shoes', 'extra', 'scene']].map((slots, i) => {
    const nm = Live.bundle(wk, i, kinds[(wk * 4 + i * 5) % kinds.length]), look = BUNDLES[nm], r = seeded(`bundle-${wk}-${i}`), turn = Math.floor((wk * 4 + i * 5) / kinds.length);
    const items = slots.map(k => ({ id: `${k}:${[look[k]].flat()[turn % [look[k]].flat().length]}`, cost: Math.round(7 + r() * 14) }));
    const left = items.filter(x => !owns(x.id)), full = left.reduce((n, x) => n + x.cost, 0); return { id: i, nm: 'bu_' + nm, items, left, full, cost: Math.round(full * .85) };
  });
  return [
    { k: 'goldItems', end: +week, key: 'g' + wk, items: goldStock(wk).map((it, i) => Live.good('g' + wk, i, it)) }, { k: 'bundles', end: +week, key: 'b' + wk, items: [], bundles },
    make('daily', mid, 'd' + day, ['shirt', 'pants', 'shoes', 'glasses', 'hat', 'scene', 'hat', 'extra', 'title', 'look'], 4, 12),
    make('weekly', week, 'w' + wk, ['shirt', 'hat', 'extra', 'glasses', 'title', 'pants', 'shoes', 'look'], 12, 24),
    make('monthly', mon, 'm' + d.getFullYear() + '-' + d.getMonth(), ['extra', 'hat', 'extra', 'title', 'glasses', 'scene', 'look'], 26, 45),
    { k: 'colors', end: (hour + 1) * 36e5, items: colorStock(hour) },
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
  ...row('pathways', 'a_levels', p => p.n, [1, 3, 5, 10, 20, 35, 50, 75, 100, 150, 200]), ...row('pathways', 'a_words', p => Object.keys(p.w).length, [5, 10, 25, 50, 75, 96, 120, 144]), ...row('pathways', 'a_xp', p => p.xp || 0, [100, 250, 500, 1000, 2500, 5000, 10000]),
  ...[1, 2, 3, 4, 5, 6].flatMap(s => row('pathways', 'a_star', p => p.s.star[s - 1] || 0, [1, 10], { s: ST.repeat(s), tag: s + '_' })),
  ...row('challenges', 'a_obj', p => p.s.obj, [1, 5, 10, 25, 50, 100, 200]), ...row('challenges', 'a_perfect', p => p.s.perfect, [1, 3, 5, 10, 25, 50, 100]), ...row('challenges', 'a_time', p => p.s.time, [1, 5, 10, 25, 50]),
  ...row('challenges', 'a_combo', p => p.s.combo, [5, 10, 15, 20, 30]), ...row('challenges', 'a_streak', p => p.s.best, [2, 3, 7, 14, 30, 60, 100]), ...row('challenges', 'a_perf4', p => p.s.perf4, [1, 5, 10]), ...row('challenges', 'a_allobj', p => p.s.allobj, [1]), ...row('challenges', 'a_endless', p => p.s.endless || 0, [5, 15, 30, 50]),
  ...row('other', 'a_langs', val.langs, [2, 3, 5, 10, 19]), ...row('other', 'a_cont', val.conts, [2, 4, 6]),
  ...['Justin', 'Cali', 'Dawson'].flatMap(x => row('other', 'a_meet', () => val.meet(x), [1], { x, tag: x })), ...row('other', 'a_meetall', val.meetall, [3]), ...row('other', 'a_own', val.own, [10, 25, 50, 100, 250]), ...row('other', 'a_buy', () => S.st.buy, [1, 5, 20]),
  ...row('other', 'a_coins', () => S.st.coins, [25, 100, 250, 500]), ...row('other', 'a_pass', val.passDone, [1, 3, 5]), ...row('other', 'a_getpass', () => S.st.passes - 1, [1]), ...row('other', 'a_pet', () => S.st.pets, [1, 25]), ...row('other', 'a_ufo', () => S.st.ufo, [1]),
  ...row('other', 'a_char', () => S.st.char, [1]), ...row('other', 'a_talk', () => S.st.talk, [50]),
  ...row('other', 'a_chal', () => S.st.chal || 0, [1, 5, 20]), ...row('other', 'a_chalall', () => Object.keys(S.st.chals || {}).length, [4]), ...row('other', 'a_hang', () => S.st.hang || 0, [1, 10, 50]), ...row('other', 'a_hangok', () => S.st.hangOk || 0, [1]),
  ...row('other', 'a_quiz', () => S.st.quiz || 0, [1, 10, 50]), ...row('other', 'a_quizok', () => S.st.quizOk || 0, [1]), ...row('other', 'a_night', () => S.st.night || 0, [1]), ...row('other', 'a_early', () => S.st.early || 0, [1]),
];
// Each language has its own difficulty. Harder opens after a four star level on Default, and Insane after a five star level on Harder.
const levelLang = () => World.lang() || S?.learn?.lang || null;
const levelOpen = (k, l) => k === 'easy' || !!S?.prog[l]?.un?.[k];
const levelNow = (l = levelLang()) => { const k = S?.prog[l]?.lv; return k && levelOpen(k, l) ? k : 'easy'; };
const progOf = l => { const p = S.prog[l] ||= { n: 0, w: {} }; p.x ||= {}; p.s ||= newCount(); p.ach ||= {}; return p; };
// What each one takes is a surprise: until it is won, a player only sees a nickname that hints at it, numbered when there are several.
for (const a of ACH) { a.kind = a.id.match(/^a_(star\d|perf4|[a-z]+)/)[1]; const l = ACH.filter(q => q.kind === a.kind); a.step = l.length; }
const nick = a => t('n' + a.kind[0].toUpperCase() + a.kind.slice(1)) + (ACH.filter(q => q.kind === a.kind).length > 1 ? ' ' + a.step : '');
const achDone = (a, l) => a.g === 'other' ? S.ach[a.id] : S.prog[l]?.ach?.[a.id];
// Every achievement pays coins, more for the later ones of a kind.
for (const a of ACH) a.prize = { coins: a.kind === 'ufo' ? 25 : a.g === 'pathways' ? 1 + a.step : a.g === 'challenges' ? 1 + 2 * a.step : 5 * a.step };
function checkAch() {
  if (!S) return; const got = []; let coins = 0;
  const give = (a, l) => {
    const box = l ? S.prog[l].ach : S.ach, id = l ? l + ':' + a.id : a.id; if (!box[a.id] && !S.noach?.[id] && a.get(l ? S.prog[l] : null) >= a.n) { box[a.id] = Date.now(); got.push((l ? langName(l) + ': ' : '') + nick(a) + ': ' + a.text()); }
    if (box[a.id] && !S.won[id]) { S.won[id] = 1; coins += a.prize.coins; }
  };
  for (const l in S.prog) { if (S.prog[l].n) { progOf(l); for (const a of ACH) if (a.g !== 'other') give(a, l); } } for (const a of ACH) if (a.g === 'other') give(a);
  for (const x of got) toast(ICON.trophy, x); if (coins) { addCoins(coins); toast(ICON.coin, '+' + coins); } if (got.length || coins) { save(); badge(); }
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
  return { skin: rnd(SKINS.length - 1), face: rnd(FACES), hair: rnd(HAIR_STYLES), hairC: rnd(8), shirt: item('shirt'), pants: item('pants'), shoes: item('shoes'), glasses: worn.startsWith('glasses') ? worn : '', hat: worn.startsWith('hat') ? worn : '', extra: '', emote: emoteId(pick(['cheer', 'wave', 'clap', 'twist', 'disco'])) };
}
