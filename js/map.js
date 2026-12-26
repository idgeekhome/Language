// The living world map: camera, clouds, landmarks, weather and pins. Map units are 1900 x 1250.
'use strict';
const MAP = { w: 1900, h: 1250 };
// name: [x1, y1, x2, y2, movement, where it lives]
const SPRITES = {
  rockies: [254, 268, 354, 345, 'still'], goldengate: [136, 408, 246, 474, 'still'], niagara: [332, 342, 412, 400, 'still'], glacier: [618, 220, 712, 306, 'still'], cntower: [486, 312, 528, 380, 'still'], chichen: [204, 586, 268, 629, 'still'],
  angel: [542, 740, 610, 820, 'still'], machu: [418, 948, 486, 999, 'still'], moai: [296, 972, 336, 1028, 'still'], andes: [408, 1014, 484, 1071, 'still'], windmill: [782, 446, 822, 495, 'still'], colosseum: [870, 462, 932, 500, 'still'],
  baobab: [734, 600, 838, 704, 'still'], mosque: [840, 610, 920, 690, 'still'], acacia: [902, 660, 994, 744, 'still'], kili: [996, 730, 1084, 787, 'still'], tablemt: [931, 912, 1019, 971, 'still'],
  himalaya: [1108, 518, 1208, 591, 'still'], burj: [1060, 566, 1124, 658, 'still'], pagoda: [1408, 470, 1482, 577, 'still'], yurt: [1372, 330, 1430, 371, 'still'], angkor: [1326, 528, 1394, 573, 'still'], fuji: [1614, 483, 1686, 530, 'still'],
  uluru: [1470, 920, 1534, 949, 'still'], opera: [1606, 928, 1660, 964, 'still'],
  iceberg: [226, 84, 330, 150, 'float'], iceberg2: [428, 86, 500, 132, 'float'], iceberg3: [70, 176, 150, 227, 'float'], sailboat: [584, 418, 692, 512, 'sail'], isle: [462, 596, 542, 668, 'still'], lighthouse: [752, 856, 852, 947, 'still'],
  ship: [542, 984, 724, 1098, 'sail'], ship2: [1128, 1034, 1296, 1112, 'sail'], atoll: [1198, 912, 1318, 968, 'still'], seastack: [1690, 396, 1742, 442, 'still'], volcisle: [1722, 452, 1802, 518, 'still'], buoy: [1510, 1070, 1554, 1117, 'float'],
  plane: [1424, 156, 1602, 252, 'fly'], plane2: [664, 1108, 836, 1164, 'fly2'],
};
const LOOKS = { iceberg2: 'iceberg', iceberg3: 'iceberg' }; // drawn like another one
// More islands, ice and boats in the open water above and below the map on tall screens.
const MORE = [['volcisle', 260, -190], ['isle', 1320, -120], ['ship2', 820, -330], ['iceberg', 1560, -300], ['iceberg2', 420, -480], ['iceberg3', 1150, -560], ['seastack', 660, -80], ['isle', 1480, 1290], ['buoy', 380, 1290], ['atoll', 860, 1390], ['sailboat', 1220, 1480], ['volcisle', 360, 1530], ['lighthouse', 1620, 1580], ['isle', 900, 1700], ['seastack', 240, 1760], ['ship', 1380, 1800], ['sailboat', 420, -760], ['iceberg', 1500, -820], ['buoy', 900, -900]];
// Where to look when a continent is chosen, and where its name goes.
const CONTS = {
  na: { box: [70, 225, 780, 725], at: [300, 420] }, sa: { box: [335, 690, 620, 1155], at: [480, 865] }, eu: { box: [760, 265, 1115, 530], at: [935, 428] },
  af: { box: [715, 520, 1120, 1020], at: [945, 790] }, as: { box: [980, 235, 1690, 855], at: [1300, 506] }, au: { box: [1450, 790, 1810, 1100], at: [1588, 965] },
};
// Where each language can be learned: only on continents where it is widely spoken.
// Every pin stands on plain land: clear of the landmarks (SPRITES here, SCENERY in art.js).
// The first continent is the best fit. continent -> [x, y, stars], placed inside countries that speak it.
const PINS = {
  en: { na: [[128, 362, 1], [262, 395, 2], [205, 510, 3], [369, 462, 4]], eu: [[802, 394, 1], [796, 376, 2], [778, 402, 3], [800, 414, 4]], au: [[1500, 985, 1], [1598, 1015, 2], [1668, 935, 3], [1728, 1078, 4]], af: [[945, 993, 1], [1045, 830, 2], [862, 716, 3], [985, 871, 4]], as: [[1258, 668, 1], [1553, 723, 2], [1224, 575, 3], [1535, 655, 4]] },
  zh: { as: [[1275, 495, 1], [1350, 512, 2], [1465, 450, 3], [1450, 602, 4]], au: [[1664, 1000, 1], [1636, 1028, 2], [1690, 950, 3], [1480, 990, 4]] },
  hi: { as: [[1240, 548, 1], [1333, 617, 2], [1262, 655, 3], [1290, 653, 4]] },
  es: { sa: [[401, 765, 1], [425, 880, 2], [490, 1000, 3], [455, 1095, 4]], eu: [[774, 468, 1], [827, 486, 2], [790, 509, 3], [812, 510, 4]], na: [[205, 575, 1], [250, 640, 2], [312, 682, 3], [370, 621, 4]] },
  ar: { as: [[1026, 602, 1], [1158, 628, 2], [1081, 687, 3], [1052, 556, 4]], af: [[772, 578, 1], [900, 575, 2], [1005, 644, 3], [985, 600, 4]], au: [[1668, 992, 1], [1632, 1026, 2], [1560, 990, 3], [1485, 985, 4]] },
  fr: { eu: [[816, 440, 1], [842, 472, 2], [828, 476, 3], [795, 438, 4]], na: [[500, 415, 1], [459, 365, 2], [430, 399, 3], [490, 456, 4]], af: [[775, 730, 1], [892, 721, 2], [940, 790, 3], [878, 752, 4]] },
  bn: { as: [[1337, 600, 1], [1347, 610, 2], [1335, 618, 3], [1348, 594, 4]] },
  pt: { sa: [[529, 832, 1], [470, 830, 2], [533, 868, 3], [552, 929, 4]], eu: [[775, 475, 1], [775, 485, 2], [776, 495, 3], [778, 505, 4]], af: [[925, 855, 1], [1035, 895, 2], [957, 865, 3], [1024, 868, 4]] },
  id: { as: [[1415, 795, 1], [1523, 785, 2], [1480, 834, 3], [1615, 800, 4]] },
  ur: { as: [[1211, 593, 1], [1225, 545, 2], [1211, 562, 3], [1220, 575, 4]] },
  ru: { eu: [[989, 314, 1], [1060, 392, 2], [1096, 330, 3], [1022, 460, 4]], as: [[1180, 334, 1], [1290, 350, 2], [1480, 330, 3], [1610, 345, 4]] },
  de: { eu: [[876, 416, 1], [876, 436, 2], [884, 454, 3], [902, 446, 4]] },
  ja: { as: [[1573, 466, 1], [1586, 490, 2], [1597, 515, 3], [1566, 536, 4]] },
  pcm: { af: [[850, 714, 1], [878, 713, 2], [852, 732, 3], [871, 730, 4]] },
  arz: { af: [[975, 580, 1], [1008, 586, 2], [975, 612, 3], [1008, 622, 4]] },
  mr: { as: [[1244, 652, 1], [1268, 652, 2], [1254, 668, 3], [1287, 652, 4]] },
  vi: { as: [[1430, 622, 1], [1434, 645, 2], [1452, 682, 3], [1449, 711, 4]], au: [[1636, 1028, 1], [1668, 991, 2], [1688, 945, 3], [1575, 995, 4]] },
  te: { as: [[1282, 652, 1], [1262, 655, 2], [1280, 672, 3], [1262, 692, 4]] },
  sw: { af: [[1040, 808, 1], [1016, 808, 2], [1045, 832, 3], [1025, 850, 4]] },
  ha: { af: [[850, 706, 1], [885, 706, 2], [867, 715, 3], [884, 725, 4]] },
  it: { eu: [[873, 469, 1], [894, 465, 2], [868, 504, 3], [899, 522, 4]] },
  ko: { as: [[1527.2, 509.4, 1], [1534.2, 526.4, 2], [1512.2, 500.4, 3], [1503.2, 483.4, 4]] },
  tr: { as: [[1035, 509, 1], [984, 516, 2], [1011, 510, 3], [1061, 511, 4]] },
  pl: { eu: [[926, 432, 1], [915, 415, 2], [896, 413, 3], [940, 410, 4]] },
  nl: { eu: [[841.3, 416.4, 1], [838.3, 434.4, 2], [827.3, 426.4, 3], [834.3, 421.4, 4]] },
  el: { eu: [[945.6, 506.9, 1], [944.6, 520.9, 2], [946.6, 493.9, 3], [960.6, 490.9, 4]] },
  sv: { eu: [[911, 367, 1], [884, 380, 2], [888, 342, 3], [917, 329, 4]] },
  uk: { eu: [[996, 430, 1], [955, 433, 2], [974, 433, 3], [1029, 446, 4]] },
  he: { as: [[1018.8, 573, 1], [1013.8, 573, 2], [1016.3, 566.5, 3], [1021.3, 560, 4]] },
  th: { as: [[1402.7, 673.3, 1], [1405.7, 740.3, 2], [1401.7, 642.3, 3], [1426.7, 657.3, 4]] },
  fil: { as: [[1532.7, 651.3, 1], [1526.7, 665.3, 2], [1543.7, 715.3, 3], [1555.7, 713.3, 4]] },
  yue: { as: [[1443, 591, 1], [1413, 589, 2], [1407, 621, 3], [1467, 615, 4]] },
};

// Where the golden pin of the endless mode stands, for every language and continent.
const GOLD_PINS = {
  en: { na: [252, 454], eu: [809, 432], au: [1649, 996], af: [950, 864], as: [1442, 664] }, zh: { as: [1385, 512], au: [1586, 1012] }, hi: { as: [1310, 638] }, es: { sa: [447, 935], eu: [802, 508], na: [313, 637] },
  ar: { as: [1054, 606], af: [940, 633], au: [1595, 1001] }, fr: { eu: [807, 442], na: [440, 436], af: [845, 737] }, bn: { as: [1328, 608] }, pt: { sa: [473, 868], eu: [797, 504], af: [989, 876] }, id: { as: [1553, 840] }, ur: { as: [1241, 556] },
  ru: { eu: [944, 340], as: [1366, 342] }, de: { eu: [899, 432] }, ja: { as: [1586, 502] }, pcm: { af: [836, 724] }, arz: { af: [991, 600] }, mr: { as: [1258, 656] }, vi: { as: [1409, 664], au: [1647, 993] }, te: { as: [1259, 668] }, sw: { af: [1022, 824] }, ha: { af: [845, 720] }, it: { eu: [910, 507] },
  ko: { as: [1517.2, 482.4] }, tr: { as: [985, 488] }, pl: { eu: [947, 431] }, nl: { eu: [841.3, 425.4] }, el: { eu: [935.6, 503.9] }, sv: { eu: [916, 300] }, uk: { eu: [1014, 426] }, he: { as: [1015.8, 580] }, th: { as: [1405.7, 702.3] }, fil: { as: [1553.7, 728.3] }, yue: { as: [1471, 590] },
};

// How hard the levels on the map are, and what they pay. Harder ones only pay when every bonus goal is met.
const DIFF = { easy: { nm: 'dEasy', stars: [1, 2, 3, 4], xp: 1, coin: 3 }, hard: { nm: 'dHard', stars: [3, 4, 5], xp: 1.5, coin: 8, all: 1 }, insane: { nm: 'dInsane', stars: [4, 5, 6], xp: 2.5, coin: 20, all: 1 } };
const endlessOpen = l => !!(S && S.prog[l] && S.prog[l].s && S.prog[l].s.star.slice(3).some(n => n > 0));

/* ---------- Clouds ---------- */
// A bank of cloud whose fluffy side is its top edge. Sides and ceiling reuse it, turned round.
function cloudBank(seed, h = 300, w = 1200) {
  const r = seeded(seed), puff = (y, lo, hi) => { let s = '', x = -60; while (x < w + 60) { const q = lo + r() * (hi - lo); s += `<circle cx="${x | 0}" cy="${(y + r() * 26) | 0}" r="${q | 0}"/>`; x += q * 1.05; } return s; };
  let marks = ''; for (let i = 0, n = Math.round(9 * w / 1200 * Math.max(1, h / 420)); i < n; i++) { const x = (40 + i * 138) % w + r() * 50, y = 120 + r() * (h - 170), q = 26 + r() * 30; marks += `<path d="M${x | 0} ${y | 0}q${q | 0} ${-q | 0} ${(q * 2) | 0} ${(q * .2) | 0}q${-q | 0} ${(-q * .45) | 0} ${(-q * 2) | 0} ${(-q * .2) | 0}z"/>`; }
  const layer = (n, inner) => `<div class="cl${n}"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMin slice">${inner}</svg></div>`; // two layers, so they can move apart
  return `<div class="cloud">${layer(1, `<g class="cb"><g>${puff(74, 46, 72)}</g><rect y="84" width="${w}" height="${h}"/></g>`)}${layer(2, `<g class="cf"><g>${puff(112, 44, 76)}</g><rect y="124" width="${w}" height="${h}"/></g><g class="cb">${marks}</g>`)}</div>`;
}
// A wooden sign hanging from two strings, used for the buttons on the map and in levels.
function woodSign(w, h) {
  const x1 = w * .2, x2 = w * .8, r = seeded('w' + w), knot = (x, y) => `<ellipse cx="${x | 0}" cy="${y | 0}" rx="6" ry="3" fill="none" stroke="#8a5426" stroke-width="1.600"/><ellipse cx="${x | 0}" cy="${y | 0}" rx="2" ry="1" fill="#8a5426"/>`;
  let grain = ''; for (let y = 10; y < h - 6; y += 9) { const x = 10 + r() * w * .25, l = w * (.3 + r() * .4); grain += `<path d="M${x | 0} ${y}q${(l / 4) | 0} -3 ${(l / 2) | 0} 0t${(l / 2) | 0} 0"/>`; }
  return `<svg class="sign" viewBox="0 0 ${w} ${h + 4}" preserveAspectRatio="none" aria-hidden="true"><path d="M${x1} 8V-260M${x2} 8V-260" stroke="#7a5a35" stroke-width="4.500"/><path d="M${x1} 8V-260M${x2} 8V-260" stroke="#e3c48f" stroke-width="2.500" stroke-dasharray="5 2.500"/>
<path d="M7 5 ${w * .3} 3 ${w * .62} 6 ${w - 6} 3 ${w - 3} ${h * .45} ${w - 6} ${h} ${w * .55} ${h + 2} ${w * .25} ${h - 1} 5 ${h + 1} 2 ${h * .5}Z" fill="#8a5426" stroke="#5b3516" stroke-width="2.500" stroke-linejoin="round"/><path d="M7 3 ${w * .3} 1 ${w * .62} 4 ${w - 6} 1 ${w - 3} ${h * .45} ${w - 6} ${h - 4} ${w * .55} ${h - 2} ${w * .25} ${h - 5} 5 ${h - 3} 2 ${h * .5}Z" fill="#c98a4b"/><path d="M9 6H${w - 9}" stroke="#e6b277" stroke-width="3" stroke-linecap="round"/><g fill="none" stroke="#a96d35" stroke-width="1.800" stroke-linecap="round">${grain}</g>${knot(w * .12, h * .68)}${w > 100 ? knot(w * .88, h * .36) : ''}
<circle cx="${x1}" cy="9" r="4" fill="#5b6478" stroke="#2f3646" stroke-width="1.500"/><circle cx="${x2}" cy="9" r="4" fill="#5b6478" stroke="#2f3646" stroke-width="1.500"/></svg>`;
}

const World = {
  cam: { x: 950, y: 690, z: .2 }, mode: 'world', cont: null, busy: false, raf: 0,
  build() {
    const img = (n, x, y, w, h, mv, i) => `<button class="spr m-${mv}${n.startsWith('plane') ? ' plane veiled' : ''}" data-spr="${n}" tabindex="-1" aria-hidden="true" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;--d:${(-i * 1.37 % 9).toFixed(2)}s;--t:${(3 + i * .73 % 2.5).toFixed(2)}s">${artSvg(LOOKS[n] || n)}</button>`;
    let i = 0, h = '';
    const r = seeded('sea'); for (let k = 0; k < 40; k++) h += `<i class="wave" style="left:${(r() * 2100 - 100) | 0}px;top:${(r() * 2900 - 900) | 0}px;--d:${(-r() * 6).toFixed(1)}s"></i>`;
    const atSea = new Set(['iceberg', 'iceberg2', 'iceberg3', 'sailboat', 'isle', 'lighthouse', 'moai', 'ship', 'ship2', 'atoll', 'seastack', 'volcisle', 'buoy']);
    for (const [n, x, y] of MORE) { const s = SPRITES[n]; h += img(n, x, y, s[2] - s[0], s[3] - s[1], s[4], i++); }
    for (const n in SPRITES) if (atSea.has(n)) { const s = SPRITES[n]; h += img(n, s[0], s[1], s[2] - s[0], s[3] - s[1], s[4], i++); }
    h += landArt();
    for (const n in SPRITES) if (!atSea.has(n) && !SPRITES[n][4].startsWith('fly')) { const s = SPRITES[n]; h += img(n, s[0], s[1], s[2] - s[0], s[3] - s[1], s[4], i++); }
    h += [['arctic', 1722, 212, 12], ['atlantic', 635, 720, 62], ['pacific', 1735, 690, 62], ['pacific', 205, 800, 62], ['indian', 1290, 880, 14]].map(([k, x, y, a]) => `<span class="ocean" data-t="${k}" style="left:${x}px;top:${y}px;--a:${a}deg"></span>`).join('');
    h += Object.entries(CONTS).map(([k, c]) => `<button class="clabel" data-cont="${k}" data-t="${k}" style="left:${c.at[0]}px;top:${c.at[1]}px"></button>`).join('');
    for (const n of ['plane', 'plane2']) { const s = SPRITES[n]; h += img(n, 0, 0, s[2] - s[0], s[3] - s[1], s[4], i++); } // below the clouds
    const banks = (id, bh, bw) => `<div id="${id}">` + ['top', 'bottom', 'left', 'right'].map(p => `<div class="wbank ${p}"><div class="drift">${cloudBank(id + p, bh, bw)}</div></div>`).join('') + '</div>'; h += banks('ring', 420) + banks('near', 1400, 3000) + '<div id="pins"></div>';
    $('#world').innerHTML = h;
    $('#clouds').innerHTML = '<svg id="bolt" viewBox="0 0 120 400" aria-hidden="true"><path d="M70 0 30 150H64L20 280H58L40 400 104 220H68L108 100H74L96 0Z"/></svg>';
    this.ring(); this.texts(); this.events(); addEventListener('resize', () => { this.ring(); if (this.mode === 'cont') this.nearRing(); if (!this.busy) this.jump(this.frame()); });
    this.jump(this.frame());
  },
  // Clouds around the edge of the world. They are part of the map, so they move and zoom with it.
  ring() {
    const f = this.home(), vw = View.w / f.z, vh = View.h / f.z, L = f.x - vw / 2, T = f.y - vh / 2, m = Math.min(vw, vh) * .5;
    const e = this.edge = { l: Math.min(-150, L + vw * .05), r: Math.max(2050, L + vw * .95), t: Math.min(10, T + vh * .08), b: Math.max(1330, T + vh * .88), m }, D = m + 420, w = e.r - e.l + 2 * m, h = e.b - e.t + 2 * m;
    this.banks('ring', e, D, w, h);
    const st = $('#world').style; st.setProperty('--fx0', e.l - 420 + 'px'); st.setProperty('--fx1', e.r + 420 + 'px'); // planes come from behind the clouds and leave behind them
  },
  // The clouds around the part of the map where a language is learned. They belong to that spot, so they move and zoom with the map too.
  nearRing() {
    const f = this.frame(), vw = View.w / f.z, vh = View.h / f.z, m = Math.max(vw, vh) * 1.05, tall = vh > vw;
    const e = this.clear = { l: f.x - vw * (tall ? .47 : .425), r: f.x + vw * (tall ? .47 : .425), t: f.y - vh * .36, b: f.y + vh * .33, m };
    this.banks('near', e, m, e.r - e.l + 2 * m, e.b - e.t + 2 * m);
  },
  banks(id, e, D, w, h) {
    const put = (p, x, y, len, rot) => { $(`#${id} .${p}`).style.cssText = `left:${x}px;top:${y}px;width:${len}px;height:${D}px;transform:rotate(${rot}deg)`; }, m = e.m;
    put('top', e.r + m, e.t, w, 180); put('bottom', e.l - m, e.b, w, 0); put('left', e.l, e.t - m, h, 90); put('right', e.r, e.b + m, h, -90);
  },
  // Planes fade away as they fly into a cloud and appear again on the other side.
  planes() {
    const e = this.mode === 'cont' ? this.clear : this.edge, c = this.cam, z = View.rect($('#world')); if (!e || !animOn()) return $$('#world .plane').forEach(p => p.classList.remove('veiled'));
    for (const p of $$('#world .plane')) { const q = View.rect(p), x = (q.left + q.width / 2 - z.left) / c.z, y = (q.top + q.height / 2 - z.top) / c.z, k = 70; p.classList.toggle('veiled', !p.classList.contains('hot') && (x < e.l + k || x > e.r - k || y < e.t + k / 2 || y > e.b - k / 2)); }
  },
  // Keeps the camera where there is something to see: the map and a good stretch of the clouds around it.
  limit(c) {
    const f = this.frame(), W = View.w, H = View.h;
    if (this.mode === 'cont') { const z = clamp(c.z, f.z * .8, f.z * 2.5), rx = W * .24 / f.z, ry = H * .24 / f.z; return { z, x: clamp(c.x, f.x - rx, f.x + rx), y: clamp(c.y, f.y - ry, f.y + ry) }; }
    const z = clamp(c.z, f.z, f.z * 7), e = this.edge, fit = (v, lo, hi) => lo > hi ? (lo + hi) / 2 : clamp(v, lo, hi);
    return { z, x: fit(c.x, e.l - e.m + W / 2 / z, e.r + e.m - W / 2 / z), y: fit(c.y, e.t - e.m + H / 2 / z, e.b + e.m - H / 2 / z) };
  },
  // Zoom while the point under the pointer stays where it is.
  zoom(k, x, y) { const c = this.cam, px = (x - View.w / 2) / c.z + c.x, py = (y - View.h / 2) / c.z + c.y, z = this.limit({ ...c, z: c.z * k }).z; this.cam = this.limit({ z, x: px - (x - View.w / 2) / z, y: py - (y - View.h / 2) / z }); this.soon(); },
  texts() { $$('#world [data-t]').forEach(e => e.textContent = t(e.dataset.t)); if ($('#langBtn .cl-text')) { this.langButton(); $('#boardBtn .cl-text').textContent = t('board'); this.diffButton(); $('#backBtn').setAttribute('aria-label', t('map')); } },
  apply() {
    const c = this.cam, W = View.w, H = View.h, w = $('#world');
    w.style.transform = `translate3d(${W / 2 - c.x * c.z}px,${H / 2 - c.y * c.z}px,0) scale(${c.z})`; if (c.z !== this.iz) { this.iz = c.z; for (const e of this.steady ||= [$('#pins'), ...$$('#world .clabel')]) e.style.setProperty('--iz', 1 / c.z); const h = $('#world .hot'); if (h) h.style.setProperty('--iz', 1 / c.z); }
  },
  // While the map moves, the browser only stretches the picture it already has. It is drawn sharply again right after.
  moving() { const w = $('#world'); w.classList.add('moving'); clearTimeout(this.still); this.still = setTimeout(() => { if (!this.busy) { w.classList.remove('moving'); this.ink(); } }, 180); },
  // Coastlines get thinner as they come closer.
  ink() { const w = Math.min(2.4, 5 / this.cam.z); if (w !== this.inked) { this.inked = w; $$('#world .shore').forEach(e => e.style.strokeWidth = w); } },
  // Fingers and mice report more often than the screen can show, so the map is moved once per picture.
  soon() { this.moving(); this.next ||= requestAnimationFrame(() => { this.next = 0; this.apply(); }); },
  jump(c) { cancelAnimationFrame(this.raf); this.cam = { ...c }; this.apply(); this.ink(); },
  fly(to, ms = 1300) {
    cancelAnimationFrame(this.raf); if (!animOn()) { this.jump(to); return Promise.resolve(); }
    const a = { ...this.cam }, t0 = performance.now(), la = Math.log(a.z), lb = Math.log(to.z); this.busy = true; $('#world').classList.add('moving');
    return new Promise(ok => {
      const done = () => { clearTimeout(guard); this.busy = false; $('#world').classList.remove('moving'); this.jump(to); ok(); }, guard = setTimeout(done, ms + 400);
      const step = now => { const p = clamp((now - t0) / ms, 0, 1), e = p < .5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2; this.cam = { x: a.x + (to.x - a.x) * e, y: a.y + (to.y - a.y) * e, z: Math.exp(la + (lb - la) * e) }; this.apply(); p < 1 ? this.raf = requestAnimationFrame(step) : done(); };
      this.raf = requestAnimationFrame(step);
    });
  },
  fit(x1, y1, x2, y2, max = 9) {
    const W = View.w, H = View.h, tall = H > W, padX = tall ? 34 : 110, top = tall ? 150 : 90, bot = tall ? 170 : 110;
    const z = Math.min((W - padX * 2) / (x2 - x1), (H - top - bot) / (y2 - y1), max); return { x: (x1 + x2) / 2, y: (y1 + y2) / 2 + (bot - top) / 2 / z, z };
  },
  frame() {
    if (this.mode === 'cont') { const pins = this.pins(); if (pins.length) { const xs = pins.map(p => p[0]), ys = pins.map(p => p[1]); // Just close enough that no two pins touch.
        let near = 60; for (let i = 0; i < pins.length; i++) for (let j = 0; j < i; j++) near = Math.min(near, Math.hypot((pins[i][0] - pins[j][0]) / 1.7, pins[i][1] - pins[j][1]));
        const g = Math.min(34, near * 1.1); return this.fit(Math.min(...xs) - g, Math.min(...ys) - g * 1.5, Math.max(...xs) + g * 1.4, Math.max(...ys) + g, clamp(58 / near, 1.1, 9)); } return this.fit(...CONTS[this.cont].box); }
    return this.home();
  },
  // The whole world.
  home() {
    const W = View.w, H = View.h, z = W / 1800; return { x: 925, y: 690, z: H < W ? Math.min(W / 1900, (H - 215) / 965) : z };
  },
  // The chosen language, if it is widely spoken on this continent.
  lang() { const l = S && S.learn && S.learn.lang; return l && this.cont && PINS[l] && PINS[l][this.cont] ? l : null; },
  // How hard the levels are depends on the difficulty that was picked. A golden pin with the endless mode joins them once a hard level is done.
  pins() {
    const l = this.lang(); if (!l) return []; const d = DIFF[S.set.level].stars, p = d.map((s, i) => [...PINS[l][this.cont][i].slice(0, 2), s]);
    return endlessOpen(l) ? [...p, [...GOLD_PINS[l][this.cont], 0]] : p;
  },
  clouds(m) { const on = m === 'close'; if (on) this.nearRing(); $('#near').classList.toggle('on', on); },
  diffButton() { const b = $('#diffBtn'), k = S ? S.set.level : 'easy'; $('.cl-text', b).textContent = t(DIFF[k].nm); b.dataset.level = k; b.setAttribute('aria-label', t('diff') + ': ' + t(DIFF[k].nm)); },
  async toWorld(quiet) {
    if (this.busy) return; this.mode = 'world'; this.cont = null; Device.set({ cont: null }); document.body.dataset.view = 'world'; $('#pins').innerHTML = ''; this.langButton(); if (!quiet) Sound.play('down');
    this.clouds('hide'); await this.fly(this.frame());
  },
  // Flies to a continent to learn one of its languages. Without a continent, the one that fits the language best (listed first in PINS).
  async choose(code, k = Object.keys(PINS[code])[0]) {
    if (this.busy) return; this.dark(); Sound.play('whoosh'); S.learn = { lang: code }; save(); this.mode = 'cont'; this.cont = k; Device.set({ cont: k }); document.body.dataset.view = 'cont'; $('#pins').innerHTML = '';
    this.langButton(); if ($('#near.on')) { this.clouds('hide'); await wait(280); } this.clouds('close'); await Promise.all([loadLang(code).catch(() => { }), this.fly(this.frame())]); this.dropPins();
  },
  langButton() { const l = this.lang(); $('#langBtn .cl-text').textContent = l ? langName(l) : t('pickLang'); },
  dropPins() {
    $('#pins').innerHTML = this.pins().map(([x, y, s], i) => `<div class="pinwrap" style="left:${x}px;top:${y}px;z-index:${y | 0}"><button class="pin ${s ? '' : 'golden'}" data-pin="${i}" style="--i:${i}" aria-label="${esc(langName(S.learn.lang))} ${s ? s + '★' : esc(t('endless'))}"><svg viewBox="0 0 48 64"><ellipse cx="24" cy="61" rx="10" ry="3" fill="#000" opacity=".25"/><path d="M24 2C11 2 2 12 2 24 2 38 24 60 24 60S46 38 46 24C46 12 37 2 24 2Z" fill="${s ? '#e8112d' : '#ffc21f'}" stroke="#1d2340" stroke-width="3"/>${s ? '' : '<path d="M8 20C9 12 15 7 21 6" fill="none" stroke="#fff6c2" stroke-width="4" stroke-linecap="round"/>'}<circle cx="24" cy="23" r="${s ? 10 : 12}" fill="#fff" stroke="#1d2340" stroke-width="3"/>${s ? '' : '<text x="24" y="31" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="22" fill="#a86c00">?</text>'}</svg><span class="pstars">${s ? '★'.repeat(s) : '?'}</span></button></div>`).join('');
    this.room(); this.pins().forEach((_, i) => setTimeout(() => Sound.play('pin'), animOn() ? 180 + i * 160 : 0));
  },
  // Pins keep their size on screen while the map shrinks on small phones, so a drawing that would end up behind one steps aside.
  room() {
    const at = this.mode === 'cont' ? $$('.pinwrap').map(w => { const { left: x, top: y } = View.rect(w); return { w, x, y, n: $('.pstars', w).offsetWidth }; }) : [];
    // The stars sit on the right of a pin, or on the left when they would cover another pin or leave the screen.
    const pins = at.map(p => { const bad = s => { const l = s ? p.x - 20 - p.n : p.x + 20, r = l + p.n; return (l < 24 || r > View.w - 24) + at.filter(q => q !== p && l < q.x + 22 && r > q.x - 22 && p.y - 60 < q.y && p.y - 32 > q.y - 60).length; }, left = bad(1) < bad(0); p.w.classList.toggle('left', left); return [p.x - 17 - (left ? p.n : 0), p.y - 56, p.x + 17 + (left ? 0 : p.n), p.y - 3]; });
    const see = (el, more) => { const r = View.rect(el), p = pins.some(([a, b, c, d]) => r.left + r.width * .12 < c && r.right - r.width * .12 > a && r.top + r.height * .1 < d && r.bottom > b); el.classList.toggle('aside', p); more?.classList.toggle('aside', p); };
    const under = $('#shadows').children; [...$('#scenery').children].forEach((g, i) => see(g, under[i])); $$('.land ~ .spr:not([class*=m-fly])').forEach(x => see(x));
  },
  hit(x, y) {
    const wx = (x - View.w / 2) / this.cam.z + this.cam.x, wy = (y - View.h / 2) / this.cam.z + this.cam.y, g = this.ctx ||= document.createElement('canvas').getContext('2d');
    this.paths ||= Object.entries(LAND).map(([k, d]) => [k, new Path2D(d)]); g.lineWidth = 34;
    return (this.paths.find(([, p]) => g.isPointInPath(p, wx, wy)) || this.paths.find(([, p]) => g.isPointInStroke(p, wx, wy)) || [null])[0];
  },
  events() {
    const m = $('#map'), at = new Map(); let d = null, gap = 0; const spread = () => { const [a, b] = [...at.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    const grab = (x, y, moved) => { d = { x, y, cx: this.cam.x, cy: this.cam.y, moved }; };
    m.addEventListener('pointerdown', e => { if (this.busy || !document.body.dataset.view) return; at.set(e.pointerId, { x: View.x(e), y: View.y(e) }); if (at.size === 2) { gap = spread(); if (d) d.moved = true; } else if (at.size === 1) grab(View.x(e), View.y(e), false); });
    addEventListener('pointermove', e => {
      if (!d || !at.has(e.pointerId)) return; at.set(e.pointerId, { x: View.x(e), y: View.y(e) });
      if (at.size > 1) { const g = spread(), [a, b] = [...at.values()]; if (gap > 0 && g > 0) this.zoom(g / gap, (a.x + b.x) / 2, (a.y + b.y) / 2); gap = g; return; }
      const dx = View.x(e) - d.x, dy = View.y(e) - d.y; if (!d.moved && Math.hypot(dx, dy) < 9) return; d.moved = true;
      this.cam = this.limit({ z: this.cam.z, x: d.cx - dx / this.cam.z, y: d.cy - dy / this.cam.z }); this.soon();
    });
    // With a mouse, the continent under it turns yellow on the world map.
    let over = null, spot = 0; const light = k => { if (k === over) return; over = k; $$('#world .lit').forEach(x => x.classList.remove('lit')); if (k) $$(`#world [data-c=${k}]`).forEach(x => x.classList.add('lit')); m.style.cursor = k ? 'pointer' : ''; };
    const look = () => { spot = 0; const e = this.mouse, free = e && this.mode === 'world' && !this.busy && !(d && d.moved) && tabNow === 'map' && document.body.dataset.view && !Lesson.on; if (!free || !e.target.closest || !e.target.closest('#map')) return light(null); const lab = e.target.closest('.clabel'); light(lab ? lab.dataset.cont : this.hit(View.x(e), View.y(e))); };
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; this.mouse = e; spot ||= requestAnimationFrame(look); }); document.addEventListener('pointerleave', () => { this.mouse = null; light(null); }); this.dark = () => light(null);
    const end = e => { at.delete(e.pointerId); const rest = [...at.values()][0]; if (rest) grab(rest.x, rest.y, true); else setTimeout(() => { if (!at.size) d = null; }, 0); };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    m.addEventListener('wheel', e => { e.preventDefault(); if (!this.busy && document.body.dataset.view) this.zoom(Math.exp(-clamp(e.deltaY, -120, 120) / 420), View.x(e), View.y(e)); }, { passive: false });
    m.addEventListener('click', e => {
      if (d && d.moved || this.busy || !S || !document.body.dataset.view) return;
      const pin = e.target.closest('.pin'), spr = e.target.closest('.spr'), lab = e.target.closest('.clabel');
      if (spr && spr.classList.contains('hot')) return startChallenge(spr);
      if (pin) { const p = this.pins()[pin.dataset.pin]; return p && startPin(p); }
      if (this.mode === 'world') { const k = lab ? lab.dataset.cont : this.hit(View.x(e), View.y(e)); if (k) return pickLanguage(k); }
      if (spr) return this.pet(spr); this.ripple(View.x(e), View.y(e));
    });
  },
  // Shows the boat or plane that has a challenge right now, with a clock that counts down. It fades when time is up.
  challenge() {
    if (Lesson.on) return; const c = S && S.chal, left = c ? c.end - Date.now() : 0, calm = x => { x.classList.remove('hot', 'fade'); $('.clock', x)?.remove(); }; let hot = $('.spr.hot:not(.fade)');
    if (c && left <= 0) { S.chal = null; save(); if (hot) { hot.classList.add('fade'); setTimeout(calm, animOn() ? 900 : 0, hot); } if (tabNow === 'map') toast(ICON.gTime, t('chalGone')); return; }
    if (hot && (!c || hot.dataset.spr !== c.s)) { calm(hot); hot = null; } if (!c) return;
    if (!hot) { hot = $$(`.spr[data-spr=${c.s}]`).at(-1); hot.style.setProperty('--iz', 1 / this.cam.z); hot.classList.add('hot'); hot.insertAdjacentHTML('beforeend', `<span class="clock">${ICON.gTime}<b></b></span>`); hot.setAttribute('aria-label', t('chalOn')); }
    const s = Math.ceil(left / 1000); $('.clock b', hot).textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); $('.clock', hot).classList.toggle('low', s < 60);
  },
  pet(b) {
    const boat = /ship|boat|plane/.test(b.dataset.spr); Sound.play('pop'); const im = $('svg', b); im.classList.remove('poke'); void im.offsetWidth; im.classList.add('poke');
    if (!boat) { S.st.pets++; save(); checkAch(); }
  },
  ripple(x, y) { Sound.play('splash'); const r = document.createElement('i'); r.className = 'ripple'; r.style.left = x + 'px'; r.style.top = y + 'px'; $('#map').append(r); setTimeout(() => r.remove(), 900); },
  // Ends a shower or lightning at once, sound included, when the player leaves the world map.
  clearSky() { clearTimeout(this.weather); this.weather = 0; $('#rain')?.remove(); document.body.classList.remove('strike'); Sound.hush(); },
  rain() {
    if (!animOn()) return;
    $('#rain')?.remove(); const r = document.createElement('div'); r.id = 'rain'; r.innerHTML = [...Array(70)].map(() => `<i style="left:${rnd(108)}%;--d:${(-Math.random() * 1.2).toFixed(2)}s;--t:${(.65 + Math.random() * .5).toFixed(2)}s"></i>`).join('');
    $('#clouds').before(r); Sound.play('rain'); this.weather = setTimeout(() => this.clearSky(), 11000);
  },
  strike() {
    const b = $('#bolt'); b.style.left = 15 + rnd(60) + '%'; document.body.classList.remove('strike'); void b.offsetWidth; document.body.classList.add('strike'); setTimeout(() => this.outside() && Sound.play('thunder'), 260); this.weather = setTimeout(() => this.clearSky(), 2700);
    if (S) { S.st.bolt++; save(); checkAch(); }
  },
};
// Weather is only for the whole world map: not for a single language, a level or any other screen.
World.outside = () => !!S && document.body.dataset.view === 'world' && tabNow === 'map' && !Lesson.on && !document.hidden;
// Every 3 minutes there is a 1 in 10 chance of weather: lightning in dark mode, a rain shower in light mode.
setInterval(() => { if (World.weather && !World.outside()) World.clearSky(); }, 100);
setInterval(() => { if (World.outside() && (S.set.dark ? S.set.boltDark : S.set.rain) && Math.random() < .1) S.set.dark ? World.strike() : World.rain(); }, 180000);
setInterval(() => { if (document.body.dataset.view && !Lesson.on) World.planes(); }, 200);
setInterval(() => { if (!document.body.dataset.view) return; World.challenge(); if (!Lesson.on && !World.busy && (World.mode === 'cont' || $('#world .aside'))) World.room(); }, 1000);
