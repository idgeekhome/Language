// The living world map: camera, clouds, animals, weather and pins. Map units are 1900 x 1250.
'use strict';
const MAP = { w: 1900, h: 1250 };
// name: [x1, y1, x2, y2, movement, where it lives]
const SPRITES = {
  bear: [262, 240, 347, 366, 'sway'], moose: [140, 363, 242, 492, 'nod'], raccoon: [332, 346, 414, 402, 'hop'], polar: [622, 178, 708, 312, 'sway'], toucan: [540, 744, 612, 820, 'nod'], frog: [426, 944, 479, 1008, 'hop'],
  lion: [731, 588, 840, 710, 'breathe'], zebra: [838, 580, 920, 696, 'nod'], gorilla: [902, 640, 994, 756, 'breathe'], giraffe: [982, 586, 1074, 792, 'sway'], elephant: [900, 812, 1044, 968, 'breathe'], tiger: [1118, 498, 1202, 588, 'breathe'],
  camel: [1038, 564, 1146, 668, 'nod'], panda: [1406, 456, 1484, 584, 'sway'], koala: [1474, 905, 1530, 998, 'sway'], kangaroo: [1644, 895, 1694, 995, 'hop'],
  narwhal: [226, 84, 344, 148, 'swim'], orca: [428, 72, 522, 142, 'dive'], seals: [466, 154, 600, 218, 'swim'], sailboat: [584, 418, 692, 512, 'sail'], dolphin: [466, 584, 538, 686, 'leap'], whale: [722, 848, 872, 944, 'swim'],
  ship: [542, 984, 724, 1098, 'sail'], ship2: [1128, 1034, 1296, 1112, 'sail'], gull: [1198, 916, 1322, 964, 'glide'], fish: [1682, 406, 1746, 444, 'dart'], fish2: [1720, 464, 1800, 514, 'dart'], shark: [1502, 1068, 1562, 1122, 'prowl'],
  plane: [1424, 156, 1602, 252, 'fly'], plane2: [664, 1108, 836, 1164, 'fly2'],
};
// The same sea animals again, in the open water above and below the map on tall screens.
const MORE = [['whale', 260, -190], ['fish2', 1320, -120], ['ship2', 820, -330], ['dolphin', 1560, -300], ['orca', 420, -480], ['narwhal', 1150, -560], ['gull', 660, -80], ['seals', 1480, 1290], ['fish', 380, 1290], ['dolphin', 860, 1390], ['sailboat', 1220, 1480], ['whale', 360, 1530], ['shark', 1620, 1580], ['orca', 900, 1700], ['fish2', 240, 1760], ['ship', 1380, 1800], ['sailboat', 420, -760], ['whale', 1500, -820], ['fish', 900, -900]];
// Where to look when a continent is chosen, and where its name goes.
const CONTS = {
  na: { box: [70, 225, 780, 725], at: [300, 420] }, sa: { box: [335, 690, 620, 1155], at: [480, 865] }, eu: { box: [760, 265, 1115, 530], at: [935, 428] },
  af: { box: [715, 520, 1120, 1020], at: [945, 790] }, as: { box: [980, 235, 1690, 855], at: [1300, 506] }, au: { box: [1450, 790, 1810, 1100], at: [1588, 965] },
};
// Where each language can be learned: only on continents where it is widely spoken.
// The first continent is the best fit. continent -> [x, y, stars], placed inside countries that speak it.
const PINS = {
  en: { na: [[128, 350, 1], [262, 395, 2], [205, 470, 3], [385, 490, 4]], eu: [[806, 394, 1], [796, 376, 2], [782, 404, 3], [800, 414, 4]], au: [[1500, 985, 1], [1590, 1015, 2], [1668, 935, 3], [1728, 1078, 4]], af: [[945, 985, 1], [1045, 830, 2], [862, 712, 3], [985, 915, 4]], as: [[1258, 668, 1], [1545, 715, 2], [1240, 575, 3], [1535, 655, 4]] },
  zh: { as: [[1275, 475, 1], [1350, 540, 2], [1465, 470, 3], [1450, 590, 4]], au: [[1668, 1000, 1], [1640, 1028, 2], [1690, 950, 3], [1480, 990, 4]] },
  hi: { as: [[1240, 560, 1], [1305, 605, 2], [1262, 655, 3], [1282, 625, 4]] },
  es: { sa: [[385, 765, 1], [425, 880, 2], [470, 1000, 3], [455, 1095, 4]], eu: [[784, 474, 1], [815, 480, 2], [790, 505, 3], [812, 502, 4]], na: [[205, 575, 1], [250, 640, 2], [312, 690, 3], [370, 625, 4]] },
  ar: { as: [[1062, 610, 1], [1118, 640, 2], [1085, 675, 3], [1052, 560, 4]], af: [[800, 590, 1], [892, 575, 2], [985, 660, 3], [985, 600, 4]], au: [[1672, 992, 1], [1632, 1026, 2], [1560, 990, 3], [1485, 985, 4]] },
  fr: { eu: [[818, 440, 1], [842, 436, 2], [846, 466, 3], [815, 464, 4]], na: [[500, 415, 1], [455, 365, 2], [430, 415, 3], [462, 452, 4]], af: [[775, 690, 1], [840, 665, 2], [940, 790, 3], [890, 680, 4]] },
  bn: { as: [[1335, 600, 1], [1351, 612, 2], [1337, 618, 3], [1318, 610, 4]] },
  pt: { sa: [[545, 800, 1], [470, 830, 2], [585, 860, 3], [540, 925, 4]], eu: [[779, 475, 1], [777, 485, 2], [776, 495, 3], [778, 505, 4]], af: [[925, 855, 1], [1035, 895, 2], [945, 885, 3], [1016, 928, 4]] },
  id: { as: [[1415, 795, 1], [1495, 785, 2], [1480, 834, 3], [1615, 800, 4]] },
  ur: { as: [[1195, 585, 1], [1225, 545, 2], [1185, 562, 3], [1222, 575, 4]] },
  ru: { eu: [[985, 370, 1], [1060, 400, 2], [1080, 330, 3], [1010, 400, 4]], as: [[1180, 330, 1], [1290, 350, 2], [1480, 330, 3], [1610, 345, 4]] },
  de: { eu: [[858, 416, 1], [884, 414, 2], [858, 440, 3], [884, 444, 4]] },
  ja: { as: [[1573, 466, 1], [1586, 490, 2], [1597, 515, 3], [1566, 540, 4]] },
  pcm: { af: [[848, 708, 1], [878, 705, 2], [852, 730, 3], [875, 730, 4]] },
  arz: { af: [[975, 580, 1], [1008, 590, 2], [975, 612, 3], [1008, 622, 4]] },
  mr: { as: [[1238, 640, 1], [1268, 630, 2], [1250, 660, 3], [1275, 652, 4]] },
  vi: { as: [[1430, 622, 1], [1438, 645, 2], [1452, 682, 3], [1445, 715, 4]], au: [[1636, 1028, 1], [1672, 995, 2], [1688, 945, 3], [1575, 995, 4]] },
  te: { as: [[1282, 642, 1], [1262, 655, 2], [1280, 672, 3], [1262, 692, 4]] },
  sw: { af: [[1040, 770, 1], [1022, 802, 2], [1045, 830, 3], [1025, 850, 4]] },
  ha: { af: [[850, 672, 1], [885, 668, 2], [855, 695, 3], [882, 695, 4]] },
};

/* ---------- Clouds ---------- */
// A bank of cloud whose fluffy side is its top edge. Sides and ceiling reuse it, turned round.
function cloudBank(seed, h = 300) {
  const r = seeded(seed), puff = (y, lo, hi) => { let s = '', x = -60; while (x < 1260) { const q = lo + r() * (hi - lo); s += `<circle cx="${x | 0}" cy="${(y + r() * 26) | 0}" r="${q | 0}"/>`; x += q * 1.05; } return s; };
  let marks = ''; for (let i = 0; i < 9; i++) { const x = 40 + i * 138 + r() * 50, y = 120 + r() * (h - 170), q = 26 + r() * 30; marks += `<path d="M${x | 0} ${y | 0}q${q | 0} ${-q | 0} ${(q * 2) | 0} ${(q * .2) | 0}q${-q | 0} ${(-q * .45) | 0} ${(-q * 2) | 0} ${(-q * .2) | 0}z"/>`; }
  return `<svg viewBox="0 0 1200 ${h}" preserveAspectRatio="xMidYMin slice"><g class="cb"><g>${puff(74, 46, 72)}</g><rect y="84" width="1200" height="${h}"/></g><g class="cf"><g>${puff(112, 44, 76)}</g><rect y="124" width="1200" height="${h}"/></g><g class="cb">${marks}</g></svg>`;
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
    const img = (n, x, y, w, h, mv, i) => `<button class="spr m-${mv}" data-spr="${n}" tabindex="-1" aria-hidden="true" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;--d:${(-i * 1.37 % 9).toFixed(2)}s;--t:${(3 + i * .73 % 2.5).toFixed(2)}s">${artSvg(n)}</button>`;
    let i = 0, h = '';
    const r = seeded('sea'); for (let k = 0; k < 90; k++) h += `<i class="wave" style="left:${(r() * 2100 - 100) | 0}px;top:${(r() * 2900 - 900) | 0}px;--d:${(-r() * 6).toFixed(1)}s"></i>`;
    const seaTypes = new Set(['swim', 'dive', 'sail', 'leap', 'glide', 'dart', 'prowl']);
    for (const [n, x, y] of MORE) { const s = SPRITES[n]; h += img(n, x, y, s[2] - s[0], s[3] - s[1], s[4], i++); }
    for (const n in SPRITES) if (seaTypes.has(SPRITES[n][4])) { const s = SPRITES[n]; h += img(n, s[0], s[1], s[2] - s[0], s[3] - s[1], s[4], i++); }
    h += landArt();
    for (const n in SPRITES) if (!seaTypes.has(SPRITES[n][4]) && !SPRITES[n][4].startsWith('fly')) { const s = SPRITES[n]; h += img(n, s[0], s[1], s[2] - s[0], s[3] - s[1], s[4], i++); }
    h += [['arctic', 985, 190, 0], ['atlantic', 635, 720, 62], ['pacific', 1735, 690, 62], ['pacific', 205, 800, 62], ['indian', 1290, 880, 14]].map(([k, x, y, a]) => `<span class="ocean" data-t="${k}" style="left:${x}px;top:${y}px;--a:${a}deg"></span>`).join('');
    h += Object.entries(CONTS).map(([k, c]) => `<button class="clabel" data-cont="${k}" data-t="${k}" style="left:${c.at[0]}px;top:${c.at[1]}px"></button>`).join('');
    h += '<div id="pins"></div>';
    for (const n of ['plane', 'plane2']) { const s = SPRITES[n]; h += img(n, 0, 0, s[2] - s[0], s[3] - s[1], s[4], i++); }
    $('#world').innerHTML = h;
    $('#clouds').innerHTML = ['bottom', 'top', 'left', 'right'].map((p, i) => `<div class="bank ${p}"><div class="drift">${cloudBank(p + 3, 420)}</div></div>`).join('') + '<svg id="bolt" viewBox="0 0 120 400" aria-hidden="true"><path d="M70 0 30 150H64L20 280H58L40 400 104 220H68L108 100H74L96 0Z"/></svg>';
    this.texts(); this.events(); addEventListener('resize', () => { if (!this.busy) this.jump(this.frame()); });
    this.jump(this.frame());
  },
  texts() { $$('#world [data-t]').forEach(e => e.textContent = t(e.dataset.t)); if ($('#langBtn .cl-text')) this.langButton(); },
  apply() {
    const c = this.cam, W = innerWidth, H = innerHeight, w = $('#world');
    w.style.transform = `translate3d(${W / 2 - c.x * c.z}px,${H / 2 - c.y * c.z}px,0) scale(${c.z})`; w.style.setProperty('--iz', 1 / c.z);
  },
  jump(c) { cancelAnimationFrame(this.raf); this.cam = { ...c }; this.apply(); $('#world').style.setProperty('--ink-w', Math.min(2.4, 5 / c.z)); },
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
    const W = innerWidth, H = innerHeight, tall = H > W, padX = tall ? 34 : 110, top = tall ? 150 : 90, bot = tall ? 170 : 110;
    const z = Math.min((W - padX * 2) / (x2 - x1), (H - top - bot) / (y2 - y1), max); return { x: (x1 + x2) / 2, y: (y1 + y2) / 2 + (bot - top) / 2 / z, z };
  },
  frame() {
    if (this.mode === 'cont') { const pins = this.pins(); if (pins.length) { const xs = pins.map(p => p[0]), ys = pins.map(p => p[1]); // Just close enough that no two pins touch.
        let near = 60; for (let i = 0; i < pins.length; i++) for (let j = 0; j < i; j++) near = Math.min(near, Math.hypot((pins[i][0] - pins[j][0]) / 1.7, pins[i][1] - pins[j][1]));
        const g = Math.min(34, near * 1.1); return this.fit(Math.min(...xs) - g, Math.min(...ys) - g * 1.5, Math.max(...xs) + g * 1.4, Math.max(...ys) + g, clamp(58 / near, 1.1, 7)); } return this.fit(...CONTS[this.cont].box); }
    const W = innerWidth, H = innerHeight, z = W / 1800; return { x: 925, y: 690, z: H < W ? Math.min(W / 1900, (H - 215) / 965) : z };
  },
  // The chosen language, if it is widely spoken on this continent.
  lang() { const l = S && S.learn && S.learn.lang; return l && this.cont && PINS[l] && PINS[l][this.cont] ? l : null; },
  pins() { const l = this.lang(); return l && this.cont ? PINS[l][this.cont] : []; },
  clouds(m) { $('#clouds').className = m; },
  async toWorld(quiet) {
    if (this.busy) return; this.mode = 'world'; this.cont = null; document.body.dataset.view = 'world'; $('#pins').innerHTML = ''; this.langButton(); if (!quiet) Sound.play('down');
    this.clouds('ring'); await this.fly(this.frame());
  },
  // Flies to a continent to learn one of its languages. Without a continent, the one that fits the language best (listed first in PINS).
  async choose(code, k = Object.keys(PINS[code])[0]) {
    if (this.busy) return; Sound.play('whoosh'); S.learn = { lang: code }; save(); this.mode = 'cont'; this.cont = k; document.body.dataset.view = 'cont'; $('#pins').innerHTML = '';
    this.langButton(); this.clouds('close'); await Promise.all([loadLang(code).catch(() => { }), this.fly(this.frame())]); this.dropPins();
  },
  langButton() { const l = this.lang(); $('#langBtn .cl-text').textContent = l ? langName(l) : t('pickLang'); },
  dropPins() {
    $('#pins').innerHTML = this.pins().map(([x, y, s], i) => `<div class="pinwrap" style="left:${x}px;top:${y}px;z-index:${y | 0}"><button class="pin" data-pin="${i}" style="--i:${i}" aria-label="${esc(langName(S.learn.lang))} ${s}★"><svg viewBox="0 0 48 64"><ellipse cx="24" cy="61" rx="10" ry="3" fill="#000" opacity=".25"/><path d="M24 2C11 2 2 12 2 24 2 38 24 60 24 60S46 38 46 24C46 12 37 2 24 2Z" fill="#e8112d" stroke="#1d2340" stroke-width="3"/><circle cx="24" cy="23" r="10" fill="#fff" stroke="#1d2340" stroke-width="3"/></svg><span class="pstars">${'★'.repeat(s)}</span></button></div>`).join('');
    this.pins().forEach((_, i) => setTimeout(() => Sound.play('pin'), animOn() ? 180 + i * 160 : 0));
  },
  hit(x, y) {
    const wx = (x - innerWidth / 2) / this.cam.z + this.cam.x, wy = (y - innerHeight / 2) / this.cam.z + this.cam.y, g = this.ctx ||= document.createElement('canvas').getContext('2d');
    this.paths ||= Object.entries(LAND).map(([k, d]) => [k, new Path2D(d)]); g.lineWidth = 34;
    return (this.paths.find(([, p]) => g.isPointInPath(p, wx, wy)) || this.paths.find(([, p]) => g.isPointInStroke(p, wx, wy)) || [null])[0];
  },
  events() {
    const m = $('#map'); let d = null;
    m.addEventListener('pointerdown', e => { if (!this.busy && document.body.dataset.view) d = { x: e.clientX, y: e.clientY, cx: this.cam.x, cy: this.cam.y, moved: false }; });
    addEventListener('pointermove', e => {
      if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.moved && Math.hypot(dx, dy) < 9) return; d.moved = true;
      const f = this.frame(), rx = this.mode === 'cont' ? innerWidth * .42 / f.z : Math.max(60, 900 - innerWidth / 2 / f.z), ry = this.mode === 'cont' ? innerHeight * .3 / f.z : 60;
      this.cam = { z: this.cam.z, x: clamp(d.cx - dx / this.cam.z, f.x - rx, f.x + rx), y: clamp(d.cy - dy / this.cam.z, f.y - ry, f.y + ry) }; this.apply();
    });
    addEventListener('pointerup', () => setTimeout(() => { d = null; }, 0)); addEventListener('pointercancel', () => { d = null; });
    m.addEventListener('click', e => {
      if (d && d.moved || this.busy || !S || !document.body.dataset.view) return;
      const pin = e.target.closest('.pin'), spr = e.target.closest('.spr'), lab = e.target.closest('.clabel');
      if (pin) { const p = this.pins()[pin.dataset.pin]; return p && startPin(p); }
      if (this.mode === 'world') { const k = lab ? lab.dataset.cont : this.hit(e.clientX, e.clientY); if (k) return pickLanguage(k); }
      if (spr) return this.pet(spr); this.ripple(e.clientX, e.clientY);
    });
  },
  pet(b) {
    const boat = /ship|boat|plane/.test(b.dataset.spr); Sound.play(boat ? 'pop' : 'animal', b.dataset.spr.length % 5); const im = $('svg', b); im.classList.remove('poke'); void im.offsetWidth; im.classList.add('poke');
    if (!boat) { S.st.pets++; save(); checkAch(); }
  },
  ripple(x, y) { Sound.play('splash'); const r = document.createElement('i'); r.className = 'ripple'; r.style.left = x + 'px'; r.style.top = y + 'px'; $('#map').append(r); setTimeout(() => r.remove(), 900); },
  rain() {
    if (!animOn()) return;
    $('#rain')?.remove(); const r = document.createElement('div'); r.id = 'rain'; r.innerHTML = [...Array(70)].map(() => `<i style="left:${rnd(108)}%;--d:${(-Math.random() * 1.2).toFixed(2)}s;--t:${(.65 + Math.random() * .5).toFixed(2)}s"></i>`).join('');
    $('#clouds').before(r); Sound.play('rain'); setTimeout(() => r.remove(), 11000);
  },
  strike() {
    const b = $('#bolt'); b.style.left = 15 + rnd(60) + '%'; document.body.classList.remove('strike'); void b.getBoundingClientRect(); document.body.classList.add('strike'); setTimeout(() => Sound.play('thunder'), 260); setTimeout(() => document.body.classList.remove('strike'), 1300);
    if (S) { S.st.bolt++; save(); checkAch(); }
  },
};
// Every 3 minutes there is a 1 in 10 chance of weather: lightning in dark mode, a rain shower in light mode.
setInterval(() => { if (S && document.body.dataset.view && !document.hidden && (S.set.dark ? S.set.boltDark : S.set.rain) && Math.random() < .1) S.set.dark ? World.strike() : World.rain(); }, 180000);
