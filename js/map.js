// The living world map: camera, clouds, landmarks and pins. What it looks like is drawn by paint.js. Map units are 1900 x 1250.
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
Object.assign(SPRITES, { airport: [586, 540, 694, 616, 'still'], hotel: [1216, 722, 1284, 818, 'still'] }); // both on an islet of their own, see ISLETS
const LOOKS = { iceberg2: 'iceberg', iceberg3: 'iceberg' }; // drawn like another one
// More islands, ice and boats in the open water above and below the map on tall screens.
const MORE = [['volcisle', 260, -190], ['isle', 1320, -120], ['seastack', 660, -80], ['iceberg2', 980, -60], ['isle', 1480, 1290], ['buoy', 380, 1290], ['atoll', 860, 1390], ['sailboat', 1220, 1480], ['volcisle', 360, 1530]];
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
const DIFF = { easy: { nm: 'dEasy', stars: [1, 2, 3, 4], xp: 1, coin: 3, hints: Infinity }, hard: { nm: 'dHard', stars: [3, 4, 5], xp: 1.5, coin: 8, all: 1, hints: 10, clock: .7 }, insane: { nm: 'dInsane', stars: [4, 5, 6], xp: 2.5, coin: 20, all: 1, hints: 3, clock: .5 } };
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
  const rope = (x, c) => `<g class="${c}"><path d="M${x} 8V-260" stroke="#7a5a35" stroke-width="4.500"/><path d="M${x} 8V-260" stroke="#e3c48f" stroke-width="2.500" stroke-dasharray="5 2.500"/></g>`, nail = (x, c) => `<circle class="${c}" cx="${x}" cy="9" r="4" fill="#5b6478" stroke="#2f3646" stroke-width="1.500"/>`;
  let grain = ''; for (let y = 10; y < h - 6; y += 9) { const x = 10 + r() * w * .25, l = w * (.3 + r() * .4); grain += `<path d="M${x | 0} ${y}q${(l / 4) | 0} -3 ${(l / 2) | 0} 0t${(l / 2) | 0} 0"/>`; }
  return `<svg class="sign" viewBox="0 0 ${w} ${h + 4}" preserveAspectRatio="none" aria-hidden="true">${rope(x1, 'r1')}${rope(x2, 'r2')}
<path d="M7 5 ${w * .3} 3 ${w * .62} 6 ${w - 6} 3 ${w - 3} ${h * .45} ${w - 6} ${h} ${w * .55} ${h + 2} ${w * .25} ${h - 1} 5 ${h + 1} 2 ${h * .5}Z" fill="#8a5426" stroke="#5b3516" stroke-width="2.500" stroke-linejoin="round"/><path d="M7 3 ${w * .3} 1 ${w * .62} 4 ${w - 6} 1 ${w - 3} ${h * .45} ${w - 6} ${h - 4} ${w * .55} ${h - 2} ${w * .25} ${h - 5} 5 ${h - 3} 2 ${h * .5}Z" fill="#c98a4b"/><path d="M9 6H${w - 9}" stroke="#e6b277" stroke-width="3" stroke-linecap="round"/><g fill="none" stroke="#a96d35" stroke-width="1.800" stroke-linecap="round">${grain}</g>${knot(w * .12, h * .68)}${w > 100 ? knot(w * .88, h * .36) : ''}
${nail(x1, 'r1')}${nail(x2, 'r2')}</svg>`;
}

const World = {
  cam: { x: 950, y: 690, z: .2 }, mode: 'world', cont: null, busy: false, raf: 0, moved: 0, form: 0,
  build() {
    $('#labels').innerHTML = Object.keys(CONTS).map(k => `<button class="clabel" data-cont="${k}" data-t="${k}"></button>`).join('');
    Paint.build(); this.ring(); this.texts(); this.events(); // Phones can change the size of the page in steps, some of them without telling, and also in the middle of a flight.
    let late = 0; const lay = () => { clearTimeout(late); if (this.busy) { late = setTimeout(lay, 150); return; } this.ring(); this.jump(this.frame()); }; addEventListener('resize', lay);
    let size = View.w + ',' + View.h; new ResizeObserver(() => { const now = View.w + ',' + View.h; if (now === size) return; size = now; View.measure(); lay(); }).observe(document.body);
    this.jump(this.frame());
  },
  /* ---------- Clouds: one set of puffs around an opening. The opening changes its shape and place, the puffs go along. ---------- */
  // An opening as points at equal distances along its edge, each with the way out: x, y, out x, out y. In screen pixels, as seen from the frame of the view.
  edgeOf(cx, cy, reach) {
    const N = 720, n = 144, p = [], len = [0]; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, r = reach(a); p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); if (i) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); }
    const P = new Float32Array(n * 4); for (let i = 0, j = 0; i < n; i++) { const d = len[N] * i / n; while (len[j + 1] < d) j++; const f = (d - len[j]) / (len[j + 1] - len[j]), [x, y] = [0, 1].map(k => p[j][k] + (p[j + 1][k] - p[j][k]) * f), tx = p[j + 1][0] - p[j][0], ty = p[j + 1][1] - p[j][1], l = Math.hypot(tx, ty) || 1; P.set([x, y, ty / l, -tx / l], i * 4); }
    return { P, n, cx, cy, reach, r: len[N] / 34 * .98 };
  },
  // A box with rounded corners (big p), an oval (p = 2) or something in between.
  boxOf(q, p) { const a = (q.r - q.l) / 2, b = (q.b - q.t) / 2; return this.edgeOf((q.l + q.r) / 2, (q.t + q.b) / 2, w => (Math.abs(Math.cos(w) / a) ** p + Math.abs(Math.sin(w) / b) ** p) ** (-1 / p)); },
  // The three shapes around a continent: 0 square, 1 circle, 2 natural.
  around(kind) {
    const W = View.w, H = View.h, tall = H > W, cx = W / 2, go = Mode.go, top = go ? View.top + (H > 500 ? 66 : 54) : H * (tall ? .13 : .12), low = go ? H - Mode.low : H * (tall ? .86 : .83), cy = (top + low) / 2;
    if (kind === 1) { const r = Math.min(W * .465, (low - top) / 2); return this.edgeOf(cx, cy, () => r); }
    if (kind === 2) { const s = seeded('sky' + (this.turn || 0)), f = [2, 3, 5].map(() => s() * 6.283), a = W * (tall ? .45 : .4), b = (low - top) / 2 * .97; return this.edgeOf(cx, cy, w => (Math.abs(Math.cos(w) / a) ** 2.7 + Math.abs(Math.sin(w) / b) ** 2.7) ** (-1 / 2.7) * (1 + .085 * Math.sin(2 * w + f[0]) + .085 * Math.sin(3 * w + f[1]) + .05 * Math.sin(5 * w + f[2]))); }
    const px = tall ? .035 : .07; return this.boxOf({ l: W * px, r: W * (1 - px), t: top, b: low }, 9);
  },
  // Around the world it lies on the map, a little outside the land, so on a phone the clouds pass by as the map is dragged. `rim` is that edge in map units.
  ring() {
    const f = this.base(), W = View.w, H = View.h, vw = W / f.z, L = f.x - vw / 2; this.edge = { l: Math.min(-150, L + vw * .05), r: Math.max(2050, L + vw * .95) }; // where planes come from and go to
    const q = this.rim(f), X = v => W / 2 + (v - f.x) * f.z, Y = v => H / 2 + (v - f.y) * f.z, g = (W + H) / 34 * .5, world = this.boxOf({ l: X(q.l) - g, r: X(q.r) + g, t: Y(q.t) - g * .8, b: Y(q.b) + g }, 14);
    world.fine = clamp(Math.log2(world.r * 34 / .98 / (2 * (W + H))), 0, 2); world.r /= 2 ** world.fine; world.base = f; // a long edge gets more puffs, not bigger ones
    this.sees = [q.t + world.r * 1.6 / f.z, q.b - world.r * 1.6 / f.z]; // the part of the map that no cloud covers, top and bottom
    this.lay = { world, cont: this.around(this.form), open: this.boxOf({ l: -W * .45, r: W * 1.45, t: -H * .45, b: H * 1.45 }, 6) }; this.fits = null;
  },
  // How far the inside of the clouds is from the edge of the screen when the whole height of the world is in view: left and right, top, bottom.
  gaps() { const W = View.w, H = View.h, go = Mode.go; return [H < W ? W * .02 : 22, go ? View.top + (H > 500 ? 40 : 34) : H * .035, go ? (H > 500 ? 186 : 92) : H * .035]; },
  rim(f) {
    const W = View.w / 2 / f.z, H = View.h / 2 / f.z, [x, t, b] = this.gaps().map(v => v / f.z), wide = View.h < View.w; return { l: wide ? Math.max(f.x - W + x, -150) : 55 - 40 / f.z, r: wide ? Math.min(f.x + W - x, 2050) : 1795 + 40 / f.z, t: f.y - H + t, b: f.y + H - b };
  },
  // How far the camera is from the view that an opening was made for.
  off(c, lay) { const f = lay.base; if (!f) return { k: 1, x: 0, y: 0 }; const k = c.z / f.z; return { k, x: View.w / 2 * (1 - k) + (f.x - c.x) * c.z, y: View.h / 2 * (1 - k) + (f.y - c.y) * c.z }; },
  // The opening on the screen at this moment.
  hole() {
    const a = this.now, s = this.flying ? this.go : this.off(this.cam, a), P = this.pts ||= new Float32Array(a.P.length); let l = 1e9, r = -1e9, t = 1e9, b = -1e9;
    for (let i = 0; i < P.length; i += 4) { const x = P[i] = a.P[i] * s.k + s.x, y = P[i + 1] = a.P[i + 1] * s.k + s.y; P[i + 2] = a.P[i + 2]; P[i + 3] = a.P[i + 3]; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
    return { P, n: a.n, l, r, t, b, q: a.r * s.k, k: s.k, fine: a.fine || 0 };
  },
  // Whether a point on the screen is inside the opening.
  inside(x, y) { const h = this.hole(), P = h.P; let on = false; for (let i = 0, j = P.length - 4; i < P.length; j = i, i += 4) if (P[i + 1] > y !== P[j + 1] > y && x < (P[j] - P[i]) * (y - P[i + 1]) / (P[j + 1] - P[i + 1]) + P[i]) on = !on; return on; },
  // Keeps the camera where there is something to see: the map and a good stretch of the clouds around it.
  limit(c) {
    const f = this.frame(), W = View.w, H = View.h;
    if (this.mode === 'cont') { const z = clamp(c.z, f.z * .8, f.z * 2.5), rx = W * .24 / f.z, ry = H * .24 / f.z; return { z, x: clamp(c.x, f.x - rx, f.x + rx), y: clamp(c.y, f.y - ry, f.y + ry) }; }
    return this.within({ ...c, z: clamp(c.z, f.z, f.z * 7) }, undefined, View.w <= 820 || Start.phone ? 66 : 0); // on a phone it can be pulled a little into the clouds
  },
  // How much of the screen is covered above and below the world by signs and tabs.
  pads() { const H = View.h, go = Mode.go; return go ? [View.top + (H > 500 ? 78 : 62), Mode.low] : H < View.w ? [107, 107] : [View.top + (View.w <= 820 ? 112 : 96), 98]; },
  // Up to where the clouds are. Where all of it fits on the screen, it stays in the middle.
  within({ x, y, z }, f = this.base(), give = 0) {
    const W = View.w / 2 / z, H = View.h / 2 / z, q = this.rim(f), [s, t, b] = this.gaps().map(v => v / z), e = give / z, fit = (v, lo, hi) => lo > hi ? clamp(v, (lo + hi) / 2 - e, (lo + hi) / 2 + e) : clamp(v, lo - e, hi + e);
    return { z, x: fit(x, q.l - s + W, q.r + s - W), y: fit(y, q.t - t + H, q.b + b - H) };
  },
  // Zoom while the point under the pointer stays where it is.
  zoom(k, x, y) { this.gliding = null; const c = this.cam, px = (x - View.w / 2) / c.z + c.x, py = (y - View.h / 2) / c.z + c.y, z = this.limit({ ...c, z: c.z * k }).z; this.cam = this.limit({ z, x: px - (x - View.w / 2) / z, y: py - (y - View.h / 2) / z }); this.soon(); },
  // With the setting for it on, tapping open water on the world map moves the camera there, unless the spot lies in the clouds. Grabbing the map or zooming stops it.
  glide(x, y) {
    if (this.mode !== 'world' || !this.inside(x, y)) return; const a = this.cam; this.travel(this.limit({ z: a.z, x: a.x + (x - View.w / 2) / a.z, y: a.y + (y - View.h / 2) / a.z }));
  },
  travel(to) {
    const a = { ...this.cam }, far = Math.hypot(to.x - a.x, to.y - a.y) * a.z; if (far < 2) return;
    if (!animOn()) { this.cam = to; return this.soon(); } const ms = clamp(far * 1.5, 380, 850); let t = 0, last = 0;
    const go = now => { if (this.gliding !== go || this.busy || this.mode !== 'world') return; t += last ? Math.min(40, now - last) : 0; last = now; const p = Math.min(1, t / ms), u = 1 - (1 - p) ** 3; this.cam = { z: a.z, x: a.x + (to.x - a.x) * u, y: a.y + (to.y - a.y) * u }; this.soon(); if (p < 1) requestAnimationFrame(go); else this.gliding = null; }; this.gliding = go; requestAnimationFrame(go);
  },
  // After a flick the map keeps going and slows down.
  coast(vx, vy) {
    if (!animOn() || Math.hypot(vx, vy) * this.cam.z < .15) return; let last = 0;
    const go = now => { if (this.gliding !== go || this.busy) return; const dt = last ? Math.min(40, now - last) : 16, was = this.cam; last = now; this.cam = this.limit({ z: was.z, x: was.x + vx * dt, y: was.y + vy * dt }); const k = Math.exp(-dt / 260); vx *= k; vy *= k; this.soon(); if (Math.hypot(vx, vy) * was.z > .02 && (this.cam.x !== was.x || this.cam.y !== was.y)) requestAnimationFrame(go); else this.gliding = null; }; this.gliding = go; requestAnimationFrame(go);
  },
  texts() { $$('#labels [data-t]').forEach(e => e.textContent = t(e.dataset.t)); Paint.names(); if ($('#langBtn .cl-text')) { this.langButton(); $('#boardBtn .cl-text').textContent = t('board'); this.diffButton(); $('#backBtn').setAttribute('aria-label', t('map')); } },
  // Fingers and mice report more often than the screen can show: the next frame picks up the newest camera.
  soon() { this.moved = performance.now(); Paint.dirty = true; },
  // The few things on the map that are not painted, names, pins and the bonus boat, keep their size and follow the camera.
  follow(ox, oy) {
    const z = this.cam.z, key = ox + ',' + oy + ',' + z, at = (e, x, y) => { e.style.transform = `translate(${(ox + x * z).toFixed(1)}px,${(oy + y * z).toFixed(1)}px)`; };
    if (key !== this.key) { this.key = key; $('#land').style.transform = `translate3d(${ox}px,${oy}px,0) scale(${z})`; if (this.mode === 'world') for (const e of this.tags ||= $$('#labels .clabel')) at(e, ...CONTS[e.dataset.cont].at); for (const e of $('#pins').children) at(e, +e.dataset.x, +e.dataset.y); }
    const h = this.hot; if (h) { const i = h.it, b = $('#hot'); at(b, i.x + i.pos[0] - i.w * .1, i.y + i.pos[1] - i.h * .1); b.style.width = i.w * 1.2 * z + 'px'; b.style.height = i.h * 1.2 * z + 'px'; const v = i.show ? '' : 'hidden'; if (b.style.visibility !== v) b.style.visibility = v; this.point(i, ox + (i.x + i.w / 2 + i.pos[0]) * z, oy + (i.y + i.h / 2 + i.pos[1]) * z, i.w * .6 * z, b); }
  },
  // Where the bonus level is when it can't be seen from here: a round marker at the edge of the screen with an arrow. A tap on it goes there.
  point(i, x, y, half, b) {
    const W = View.w, H = View.h, [up, low] = this.pads(), p = $('#hotdot'), l = 44, r = W - 44, t = up + 34, d = H - low - 58, seen = i.show && x > 12 && x < W - 12 && y > up - 12 && y < H - low; b.classList.toggle('flip', x + half + 74 > W);
    const off = seen || this.flying || !document.body.dataset.view; if (p.hidden !== off) { p.hidden = off; b.classList.toggle('away', !off); } if (off) return; const X = clamp(x, l, r), Y = clamp(y, t, d); p.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; p.firstChild.style.rotate = Math.atan2(y - Y, x - X).toFixed(3) + 'rad'; p.firstChild.hidden = Math.hypot(x - X, y - Y) < 20;
  },
  async seek() {
    const i = this.hot?.it; if (!i || this.busy) return; const x = i.x + i.w / 2 + i.pos[0], y = i.y + i.h / 2 + i.pos[1]; Sound.play('whoosh'); if (this.mode === 'cont') await this.toWorld(true, x);
    const c = this.cam; this.travel(this.limit({ z: c.z, x, y }));
  },
  // The wooden signs hang loose: when the map is moved they swing along with it, and come to rest again. Each one is a little lighter or heavier.
  sway(ms) {
    const c = this.cam, was = this.swayAt, s = this.swing ||= $$('body > .signbtn').sort((a, b) => (b.id === 'backBtn') - (a.id === 'backBtn')).map((e, i) => ({ e, k: [95, 125, 110, 140][i % 4], amp: [1, .86, 1.12, .95][i % 4], x: 0, y: 0, vx: 0, vy: 0 })); this.swayAt = c;
const put = b => { const v = !Mode.go && (b.x || b.y) ? `${b.x.toFixed(2)}px ${b.y.toFixed(2)}px` : ''; if (b.e.style.translate !== v) b.e.style.translate = v; };
    if (!ms || !was) { for (const b of s) if (b.x || b.y) { b.x = b.y = b.vx = b.vy = 0; put(b); } this.swayAt = ms ? c : null; return; }
    const dt = Math.min(.034, ms / 1000), z = c.z, free = this.flying ? 0 : 1, speed = (a, b) => clamp((a - b) * z / dt * free, -1500, 1500), zoom = clamp(Math.log(z / was.z) / dt * free, -3, 3), px = speed(was.x, c.x) * .016, py = speed(was.y, c.y) * .012 + zoom * 4;
    for (const b of s) {
      if (!px && !py && !b.x && !b.y) continue; for (let i = 0; i < 2; i++) { const h = dt / 2; b.vx += ((px * b.amp - b.x) * b.k - b.vx * 5.5) * h; b.vy += ((py * b.amp - b.y) * b.k - b.vy * 6.5) * h; b.x += b.vx * h; b.y += b.vy * h; }
      if (b.x !== (b.x = clamp(b.x, -17, 17))) b.vx = 0; if (b.y !== (b.y = clamp(b.y, -10, 10))) b.vy = 0;
      if (!px && !py && Math.hypot(b.x, b.y) < .06 && Math.hypot(b.vx, b.vy) < 1) b.x = b.y = b.vx = b.vy = 0; put(b);
    }
  },
  // Puts the camera and the clouds down where they belong.
  jump(c) { cancelAnimationFrame(this.raf); this.flying = false; this.now = this.lay[this.sky || this.mode]; if (this.now === this.lay.cont) this.now.base = this.frame(); this.cam = { ...c }; this.key = ''; Paint.dirty = true; },
  // Flies to another view. The clouds part on the way, and gather again around the new place. The signs are pulled up until it is over.
  fly(to, ms = 1300) {
    cancelAnimationFrame(this.raf); if (!animOn()) { this.jump(to); return Promise.resolve(); }
    const a = { ...this.cam }, la = Math.log(a.z), lb = Math.log(to.z), A = this.now, B = this.lay[this.sky || this.mode], o = this.off(a, A), mix = (x, y, u) => x + (y - x) * u, part = !this.sky; if (B === this.lay.cont) B.base = this.frame(); const end = this.off(to, B); this.go = o; this.busy = this.flying = true; document.body.classList.add('flying');
    // While zooming, the place that is flown to moves in a straight line across the screen.
    const pan = Math.abs(lb - la) < .05, at = e => { const z = Math.exp(mix(la, lb, e)), u = pan ? e : (1 / z - 1 / a.z) / (1 / to.z - 1 / a.z); return { x: mix(a.x, to.x, u), y: mix(a.y, to.y, u), z }; };
    if (lb > la) Paint.sharpen(to, 20); // drawn before leaving, so the place is sharp on arrival
    return new Promise(ok => {
      let t0 = 0, u = 0, last = 0; const N = { P: new Float32Array(A.P.length), n: A.n, r: 0 }, done = () => { clearTimeout(guard); cancelAnimationFrame(this.raf); this.busy = false; this.jump(to); if (!this.sky && !this.hop) document.body.classList.remove('flying'); ok(); }, guard = setTimeout(done, ms * 2 + 1500);
      const step = now => {
        // Time goes on by at most 40 ms per picture, so a hiccup slows the flight down for a moment and never makes it jump.
        t0 += last ? Math.min(40, now - last) : 0; last = now; const p = clamp(t0 / ms, 0, 1), e = p < .5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2, v = part ? 1 + Math.sin(p * Math.PI) ** 2 * .16 : 1; this.cam = at(e);
        const cx = mix(A.cx, B.cx, e), cy = mix(A.cy, B.cy, e); for (let i = 0; i < N.P.length; i += 4) { N.P[i] = cx + (mix(A.P[i], B.P[i], e) - cx) * v; N.P[i + 1] = cy + (mix(A.P[i + 1], B.P[i + 1], e) - cy) * v; N.P[i + 2] = mix(A.P[i + 2], B.P[i + 2], e); N.P[i + 3] = mix(A.P[i + 3], B.P[i + 3], e); }
        N.r = mix(A.r, B.r, e); N.fine = mix(A.fine || 0, B.fine || 0, e); this.now = N; this.go = { k: mix(o.k, end.k, e), x: mix(o.x, end.x, e), y: mix(o.y, end.y, e) }; if (p < 1) this.raf = requestAnimationFrame(step); else done();
      };
      this.raf = requestAnimationFrame(step);
    });
  },
  fit(x1, y1, x2, y2, max = 9) {
    const W = View.w, H = View.h, tall = H > W, padX = tall ? 34 : 110, go = Mode.go, top = go ? (H > 500 ? 130 : 90) : tall ? 150 : 90, bot = go ? Mode.low + 26 : tall ? 170 : 110;
    const z = Math.min((W - padX * 2) / (x2 - x1), (H - top - bot) / (y2 - y1), max); return { x: (x1 + x2) / 2, y: (y1 + y2) / 2 + (bot - top) / 2 / z, z };
  },
  frame() {
    if (this.mode !== 'cont') return this.home(); const pins = this.pins(), key = [this.cont, View.w, View.h, pins.join()].join(); if (this.fits?.key === key) return { ...this.fits.c }; let c;
    if (!pins.length) c = this.fit(...CONTS[this.cont].box);
    else {
      const xs = pins.map(p => p[0]), ys = pins.map(p => p[1]); // Just close enough that no two pins touch.
      let near = 60; for (let i = 0; i < pins.length; i++) for (let j = 0; j < i; j++) near = Math.min(near, Math.hypot((pins[i][0] - pins[j][0]) / 1.7, pins[i][1] - pins[j][1]));
      const g = Math.min(34, near * 1.1), B = this.lay.cont, S = clamp(58 / near, 1.1, 9); c = this.fit(Math.min(...xs) - g, Math.min(...ys) - g * 1.5, Math.max(...xs) + g * 1.4, Math.max(...ys) + g, S);
      // Every pin with its stars has to stand clear of the clouds, whatever their shape.
      const mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2, free = z => pins.every(([x, y]) => [[-26, -64], [26, -64], [66, -46], [-20, 4], [20, 4]].every(([dx, dy]) => { const X = (x - mx) * z + dx - 12, Y = (y - my) * z + 30 + dy; return Math.hypot(X, Y) < B.reach(Math.atan2(Y, X)) - B.r * .22; }));
      let z = c.z; while (z > .4 && !free(z)) z *= .95; c = { z, x: mx + (View.w / 2 - B.cx + 12) / z, y: my + (View.h / 2 - B.cy - 30) / z };
    }
    this.fits = { key, c }; return { ...c };
  },
  // The whole world. It is always as wide as on a computer: on an upright phone it fills the height, and the player drags it sideways.
  home() { const f = this.base(); return this.within({ ...f, x: this.hx ?? f.x }, f); },
  // The same, with the middle of the world in the middle. This is the view the clouds around the world are made for.
  base() {
    const W = View.w, H = View.h, [a, b] = this.pads(), tall = (H - a - b) / 964, z = H < W ? Math.max(Math.min(W / 1900, tall), H < 500 ? Math.min(W / 1900, H / 1050) : 0) : Math.max(tall, H / 1400, W / 1900);
    return { x: 925, y: 690 + (b - a) / 2 / z, z };
  },
  // The chosen language, if it is widely spoken on this continent.
  lang() { const l = S && S.learn && S.learn.lang; return l && this.cont && PINS[l] && PINS[l][this.cont] ? l : null; },
  // How hard the levels are depends on the difficulty that was picked. A golden pin with the endless mode joins them once a hard level is done.
  pins() {
    const l = this.lang(); if (!l) return []; const d = DIFF[levelNow(l)].stars, p = d.map((s, i) => [...PINS[l][this.cont][i].slice(0, 2), s]);
    return endlessOpen(l) ? [...p, [...GOLD_PINS[l][this.cont], 0]] : p;
  },
  // 'part' opens the sky for a flight into a level. Otherwise the clouds belong to the view: the world or a continent.
  clouds(m) { this.sky = m === 'part' ? 'open' : null; if (!this.sky) { document.body.classList.remove('flying'); if (!this.busy) this.jump(this.cam); } },
  diffButton() { const b = $('#diffBtn'), k = levelNow(); $('.lvic', b).innerHTML = k === 'insane' ? '🔥🔥🔥' : ICON.flame; $('.cl-text', b).textContent = t(DIFF[k].nm); b.dataset.level = k; b.setAttribute('aria-label', t('diff') + ': ' + t(DIFF[k].nm)); },
  // The signs have to be out of sight before they change.
  signs(view) { const go = () => { document.body.dataset.view = view; this.langButton(); Mode.levels(); }; if (!animOn()) return go(); document.body.classList.add('flying'); clearTimeout(this.sign); this.sign = setTimeout(go, 330); },
  async toWorld(quiet, x) {
    if (this.busy) return; if (this.cont) this.hx = x ?? CONTS[this.cont].at[0]; this.mode = 'world'; this.cont = null; // the world opens where the player was
    Device.set({ cont: null }); $('#pins').innerHTML = ''; this.asides(true); this.signs('world'); if (!quiet) { Sound.play('down'); this.arrive(); }
    this.sky = null; await this.fly(this.frame());
  },
  // Flies to a continent to learn one of its languages. Without a continent, the one that fits the language best (listed first in PINS).
  async choose(code, k = Object.keys(PINS[code])[0]) {
    if (this.busy) return; this.dark(); const text = loadLang(code).catch(() => { }); if (this.mode === 'cont') { this.hop = true; await this.toWorld(true); await wait(animOn() ? 120 : 0); this.hop = false; } // from one language to the next by way of the whole world
    Sound.play('whoosh'); this.leave(); S.learn = { lang: code }; save(); this.mode = 'cont'; this.cont = k;
    // Square, round, natural: each visit the clouds gather in the next shape.
    const d = Device.get(); this.form = d.form == null ? 0 : (d.form + 1) % 3; this.turn = (d.turn || 0) + 1; Device.set({ cont: k, form: this.form, turn: this.turn }); this.lay.cont = this.around(this.form); this.fits = null; $('#pins').innerHTML = '';
    this.signs('cont'); this.sky = null; await Promise.all([text, this.fly(this.frame())]); this.dropPins();
  },
  // Back in the place where the player was when the app was closed.
  resume(k) { const d = Device.get(); this.form = d.form || 0; this.turn = d.turn || 0; this.lay.cont = this.around(this.form); this.fits = null; this.mode = 'cont'; this.cont = k; document.body.dataset.view = 'cont'; this.langButton(); this.clouds('close'); this.jump(this.frame()); this.dropPins(); },
  langButton() { const l = this.lang(); $('#langBtn .cl-text').textContent = l ? langName(l) : t('pickLang'); this.diffButton(); Mode.bar(); if (this.mode !== 'cont') Mode.levels(); },
  dropPins() {
    $('#pins').innerHTML = this.pins().map(([x, y, s], i) => `<div class="pinwrap" data-x="${x}" data-y="${y}" style="z-index:${y | 0}"><button class="pin ${s ? '' : 'golden'}" data-pin="${i}" style="--i:${i}" aria-label="${esc(langName(S.learn.lang))} ${s ? s + '★' : esc(t('endless'))}"><svg viewBox="0 0 48 64"><ellipse cx="24" cy="61" rx="10" ry="3" fill="#000" opacity=".25"/><path d="M24 2C11 2 2 12 2 24 2 38 24 60 24 60S46 38 46 24C46 12 37 2 24 2Z" fill="${s ? '#e8112d' : '#ffc21f'}" stroke="#1d2340" stroke-width="3"/>${s ? '' : '<path d="M8 20C9 12 15 7 21 6" fill="none" stroke="#fff6c2" stroke-width="4" stroke-linecap="round"/>'}<circle cx="24" cy="23" r="${s ? 10 : 12}" fill="#fff" stroke="#1d2340" stroke-width="3"/>${s ? '' : '<text x="24" y="31" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="22" fill="#a86c00">?</text>'}</svg><span class="pstars">${s ? '★'.repeat(s) : '?'}</span></button></div>`).join('');
    Mode.levels(); this.key = ''; Paint.dirty = true; this.asides(); this.pins().forEach((_, i) => setTimeout(() => Sound.play('pin'), animOn() ? 180 + i * 160 : 0));
  },
  // Pins keep their size on screen while the map shrinks on small phones, so a drawing that would end up behind one gets smaller. The closer the player zooms in, the bigger it is again.
  asides(none) {
    const { z, x: X, y: Y } = this.cam, at = this.mode === 'cont' && !none ? $$('.pinwrap').map(w => ({ w, x: (w.dataset.x - X) * z + View.w / 2, y: (w.dataset.y - Y) * z + View.h / 2, n: w.wide ||= $('.pstars', w).offsetWidth })) : [];
    // The stars sit on the right of a pin, or on the left when they would cover another pin or leave the screen.
    const pins = at.map(p => { const bad = s => { const l = s ? p.x - 20 - p.n : p.x + 20, r = l + p.n; return (l < 24 || r > View.w - 24) + at.filter(q => q !== p && l < q.x + 22 && r > q.x - 22 && p.y - 60 < q.y && p.y - 32 > q.y - 60).length; }, left = bad(1) < bad(0); p.w.classList.toggle('left', left); return [p.x - 17 - (left ? p.n : 0), p.y - 56, p.x + 17 + (left ? 0 : p.n), p.y - 3]; });
    for (const i of Paint.items) if (i.layer === 1) { const mx = (i.x + i.w / 2 - X) * z + View.w / 2, low = (i.y + i.h - Y) * z + View.h / 2, w = i.w * z * .38, h = i.h * z * .9, free = k => !pins.some(([a, b, c, d]) => mx - w * k < c && mx + w * k > a && low - h * k < d && low > b); i.small = [1, .85, .7, .58, .47].find(free) || .38; }
    this.asideAt = none ? '' : X + ',' + Y + ',' + z; Paint.dirty = true;
  },
  hit(x, y) {
    if (!this.inside(x, y)) return null; const wx = (x - View.w / 2) / this.cam.z + this.cam.x, wy = (y - View.h / 2) / this.cam.z + this.cam.y, g = this.ctx ||= document.createElement('canvas').getContext('2d'), all = Object.entries(Paint.shape); g.lineWidth = 34;
    return (all.find(([, p]) => g.isPointInPath(p, wx, wy)) || all.find(([, p]) => g.isPointInStroke(p, wx, wy)) || [null])[0];
  },
  events() {
    const m = $('#map'), at = new Map(); let d = null, gap = 0; const spread = () => { const [a, b] = [...at.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    const grab = (x, y, moved) => { d = { x, y, cx: this.cam.x, cy: this.cam.y, moved }; }, rides = i => i.mv === 'sail' || i.mv === 'fly';
    // On the map of the whole world only landmarks that are big enough to aim at react. Plants do so next to the pins of a continent.
    const sights = i => Wonders.has(i.art) && !Wonders.wild(i.art) && Math.max(i.w, i.h) * this.cam.z > 30, objects = i => Wonders.has(i.art) || !i.plant;
    m.addEventListener('pointerdown', e => { if (this.busy || !document.body.dataset.view) return; this.gliding = null; at.set(e.pointerId, { x: View.x(e), y: View.y(e) }); if (at.size === 2) { gap = spread(); if (d) d.moved = true; } else if (at.size === 1) grab(View.x(e), View.y(e), false); });
    addEventListener('pointermove', e => {
      if (!d || !at.has(e.pointerId)) return; at.set(e.pointerId, { x: View.x(e), y: View.y(e) });
      if (at.size > 1) { const g = spread(), [a, b] = [...at.values()]; if (gap > 0 && g > 0) this.zoom(g / gap, (a.x + b.x) / 2, (a.y + b.y) / 2); gap = g; return; }
      const dx = View.x(e) - d.x, dy = View.y(e) - d.y; if (!d.moved && Math.hypot(dx, dy) < 9) return; d.moved = true;
      const now = performance.now(), gone = Math.max(1, now - (d.at || now - 16)), c = this.cam; this.cam = this.limit({ z: c.z, x: d.cx - dx / c.z, y: d.cy - dy / c.z }); this.soon();
      const f = Math.min(1, gone / 45); d.vx = (d.vx || 0) * (1 - f) + (this.cam.x - c.x) / gone * f; d.vy = (d.vy || 0) * (1 - f) + (this.cam.y - c.y) / gone * f; d.at = now;
    });
    // With a mouse, the continent under it turns yellow on the world map.
    let spot = 0; const light = (k, hand) => { if (k !== Paint.lit) { Paint.lit = k; Paint.dirty = true; } const c = k || hand ? 'pointer' : ''; if (m.style.cursor !== c) m.style.cursor = c; };
    const look = () => { spot = 0; const e = this.mouse, free = e && !this.busy && !(d && d.moved) && tabNow === 'map' && document.body.dataset.view && !Lesson.on; if (!free || !e.target.closest || !e.target.closest('#map')) return light(null); const x = View.x(e), y = View.y(e), lab = e.target.closest('.clabel'), ride = !lab && (Paint.find(x, y, rides) || (this.mode === 'world' ? Paint.find(x, y, sights, .1) : !e.target.closest('.pin') && Paint.find(x, y, objects))); light(this.mode !== 'world' || ride ? null : lab ? lab.dataset.cont : this.hit(x, y), ride); };
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; this.mouse = e; spot ||= requestAnimationFrame(look); }); document.addEventListener('pointerleave', () => { this.mouse = null; light(null); }); this.dark = () => light(null);
    const end = e => { at.delete(e.pointerId); const rest = [...at.values()][0]; if (rest) grab(rest.x, rest.y, true); else if (d && d.moved && e.type === 'pointerup' && performance.now() - d.at < 60) this.coast(d.vx, d.vy); if (!rest) setTimeout(() => { if (!at.size) d = null; }, 0); };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    m.addEventListener('wheel', e => { e.preventDefault(); if (!this.busy && document.body.dataset.view) this.zoom(Math.exp(-clamp(e.deltaY, -120, 120) / 420), View.x(e), View.y(e)); }, { passive: false });
    m.addEventListener('click', e => {
      if (d && d.moved || this.busy || !S || !document.body.dataset.view) return; const x = View.x(e), y = View.y(e);
      const pin = e.target.closest('.pin'), lab = e.target.closest('.clabel'), hot = e.target.closest('#hot');
      if (hot) return this.hot && startChallenge(this.hot.it); if (e.target.closest('#hotdot')) return this.seek();
      if (pin) { const p = this.pins()[pin.dataset.pin]; return p && startPin(p); }
      const ride = !lab && Paint.find(x, y, rides); if (ride) return ride.hot ? startChallenge(ride) : this.turnRound(ride);
      if (this.mode === 'world') { const w = !lab && Paint.find(x, y, sights, .1); if (w) return this.pet(w); const k = lab ? lab.dataset.cont : this.hit(x, y); if (k) return pickLanguage(k); }
      const it = Paint.find(x, y, objects); if (it) return this.pet(it); this.ripple(x, y); if (S.set.pan) this.glide(x, y);
    });
  },
  // Shows the boat or plane that has a challenge right now, with a clock that counts down. It fades when time is up.
  challenge() {
    if (Lesson.on) return; const c = S && S.chal, left = c ? c.end - Date.now() : 0, b = $('#hot'), calm = () => { if (this.hot) { this.hot.it.hot = false; this.hot = null; } b.hidden = $('#hotdot').hidden = true; b.classList.remove('fade'); Paint.dirty = true; };
    if (c && left <= 0) { S.chal = null; save(); if (this.hot) { b.classList.add('fade'); setTimeout(calm, animOn() ? 900 : 0); } if (tabNow === 'map') toast(ICON.gTime, t('chalGone')); return; }
    if (this.hot && !b.classList.contains('fade') && (!c || this.hot.s !== c.s)) calm(); if (!c) return;
    if (!this.hot) { const it = Paint.items.filter(i => i.n === c.s && !i.plant).at(-1); if (it.art === 'ufo') this.leave(); it.hot = true; this.hot = { s: c.s, it }; it.pos ||= [0, 0, 0, 1, 1]; b.hidden = false; b.innerHTML = `<span class="clock">${ICON.gTime}<b></b></span>`; $('#hotdot').innerHTML = `<i><svg viewBox="0 0 20 20"><path d="M3 2 18 10 3 18 6 10Z"/></svg></i><span>${artSvg(it.n)}</span><b></b>`; for (const e of [b, $('#hotdot')]) e.setAttribute('aria-label', t('chalOn')); Paint.dirty = true; }
    const s = Math.ceil(left / 1000), x = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), n = $('.clock b', b); if (n.textContent !== x) n.textContent = $('#hotdot b').textContent = x; for (const e of [$('.clock', b), $('#hotdot')]) e.classList.toggle('low', s < 60);
  },
  // A boat or plane without a bonus level turns round and goes the other way.
  turnRound(it) { if (it.art === 'ufo') return this.friend(it); it.dir = -it.dir; it.poke = performance.now(); Sound.play('turn'); },
  // Landmarks each have something of their own that happens: see js/wonders.js. Without animations they only make a sound.
  pet(it) { if (animOn() && Wonders.has(it.art)) Wonders.go(it); else { Sound.play('pop'); it.poke = performance.now(); } Paint.dirty = true; S.st.pets++; save(); checkAch(); },
  ripple(x, y) { Sound.play('splash'); const r = document.createElement('i'); r.className = 'ripple'; r.style.left = x + 'px'; r.style.top = y + 'px'; $('#map').append(r); setTimeout(() => r.remove(), 900); },
  // Each time the world map is opened there is a 1 in 10 chance that one of the planes is a UFO. It is a plane again once the player leaves.
  arrive(luck = Math.random()) { this.leave(); if (!S || luck >= .1) return; const p = Paint.items.filter(i => i.mv === 'fly' && !i.hot); if (p.length) this.skin(pick(p), 'ufo'); },
  leave() { const u = Paint.items.find(i => i.art === 'ufo'); if (u) this.skin(u, u.n); },
  skin(it, art) { const { x, y, w, h } = it.box ||= { x: it.x, y: it.y, w: it.w, h: it.h }; it.art = art; it.far = it.near = null; Object.assign(it, it.box); if (art === 'ufo') { it.w = 150; it.h = 150 * (ART.ufo[1] + 12) / (ART.ufo[0] + 8); it.x = x + w / 2 - it.w / 2; it.y = y + h / 2 - it.h / 2; } Paint.dirty = true; },
  friend(it) { it.poke = performance.now(); Sound.play('ufo'); meetAlien(); },
};
// Whether the whole world map is what the player looks at.
World.outside = () => !!S && document.body.dataset.view === 'world' && tabNow === 'map' && !Lesson.on && !document.hidden;
setInterval(() => { if (!document.body.dataset.view) return; World.challenge(); if (!Lesson.on && !World.busy && World.mode === 'cont' && World.asideAt !== World.cam.x + ',' + World.cam.y + ',' + World.cam.z) World.asides(); }, 400);
