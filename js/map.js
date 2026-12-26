// The living world map: camera, clouds, animals, weather and pins. Map units are 1900 x 1250.
'use strict';
const MAP = { w: 1900, h: 1250 };
// name: [x1, y1, x2, y2, movement, where it lives]
const SPRITES = {
  bear: [262, 240, 347, 366, 'sway'], moose: [140, 363, 242, 492, 'nod'], raccoon: [332, 346, 414, 402, 'hop'], polar: [622, 178, 708, 312, 'sway'], toucan: [553, 756, 628, 838, 'nod'], frog: [426, 944, 479, 1008, 'hop'],
  lion: [731, 588, 840, 710, 'breathe'], zebra: [838, 580, 920, 696, 'nod'], gorilla: [902, 640, 994, 756, 'breathe'], giraffe: [982, 586, 1074, 792, 'sway'], elephant: [900, 812, 1044, 968, 'breathe'], tiger: [1118, 498, 1202, 588, 'breathe'],
  camel: [1038, 564, 1146, 668, 'nod'], panda: [1406, 456, 1484, 584, 'sway'], koala: [1506, 848, 1568, 948, 'sway'], kangaroo: [1614, 838, 1666, 944, 'hop'],
  narwhal: [226, 84, 344, 148, 'swim'], orca: [428, 72, 522, 142, 'dive'], seals: [466, 154, 600, 218, 'swim'], sailboat: [584, 418, 692, 512, 'sail'], dolphin: [466, 584, 538, 686, 'leap'], whale: [722, 848, 872, 944, 'swim'],
  ship: [542, 984, 724, 1098, 'sail'], ship2: [1128, 1034, 1296, 1112, 'sail'], gull: [1198, 916, 1322, 964, 'glide'], fish: [1682, 406, 1746, 444, 'dart'], fish2: [1720, 464, 1800, 514, 'dart'], shark: [1502, 1068, 1562, 1122, 'prowl'],
  plane: [1424, 156, 1602, 252, 'fly'], plane2: [664, 1108, 836, 1164, 'fly2'],
};
// The same sea animals again, in the open water above and below the map on tall screens.
const MORE = [['whale', 260, -190], ['fish2', 1320, -120], ['ship2', 820, -330], ['dolphin', 1560, -300], ['orca', 420, -480], ['narwhal', 1150, -560], ['gull', 660, -80], ['seals', 1480, 1290], ['fish', 380, 1290], ['dolphin', 860, 1390], ['sailboat', 1220, 1480], ['whale', 360, 1530], ['shark', 1620, 1580], ['orca', 900, 1700], ['fish2', 240, 1760], ['ship', 1380, 1800], ['sailboat', 420, -760], ['whale', 1500, -820], ['fish', 900, -900]];
const CONTS = {
  na: { box: [70, 215, 780, 725], at: [330, 420], poly: [[40, 420], [130, 260], [470, 215], [640, 170], [810, 235], [770, 370], [560, 480], [440, 560], [460, 650], [350, 735], [240, 680], [140, 500]] },
  sa: { box: [335, 690, 635, 1165], at: [470, 850], poly: [[352, 700], [440, 680], [640, 790], [610, 940], [500, 1130], [430, 1170], [410, 930], [325, 820]] },
  eu: { box: [770, 240, 1120, 525], at: [990, 450], poly: [[765, 510], [770, 300], [880, 240], [1115, 260], [1110, 460], [1060, 480], [900, 525]] },
  af: { box: [715, 520, 1145, 1035], at: [940, 780], poly: [[715, 640], [790, 525], [1005, 560], [1075, 695], [1130, 700], [1145, 880], [1090, 980], [960, 1040], [870, 860], [860, 750], [740, 750]] },
  as: { box: [980, 240, 1690, 850], at: [1330, 440], poly: [[1115, 260], [1200, 230], [1690, 320], [1620, 450], [1640, 570], [1510, 650], [1570, 780], [1640, 800], [1560, 860], [1420, 840], [1340, 700], [1280, 760], [1190, 630], [1075, 700], [1010, 570], [960, 510], [1110, 470]] },
  au: { box: [1440, 780, 1810, 1115], at: [1575, 960], poly: [[1440, 1000], [1500, 860], [1620, 790], [1740, 790], [1710, 900], [1790, 880], [1810, 1030], [1700, 1120], [1580, 1080]] },
};
// Where each language's pins go: continent -> [x, y, stars]. The first continent is its home.
const PINS = {
  en: { na: [[128, 338, 1], [262, 395, 2], [205, 470, 3], [402, 480, 4]], eu: [[798, 432, 1], [775, 398, 2], [815, 385, 3], [842, 425, 4]], au: [[1500, 985, 1], [1590, 1015, 2], [1668, 935, 3], [1728, 1078, 4]], af: [[945, 985, 1], [1045, 830, 2], [860, 710, 3], [985, 915, 4]], as: [[1258, 668, 1], [1430, 745, 2], [1240, 575, 3], [1575, 690, 4]] },
  zh: { as: [[1240, 465, 1], [1350, 590, 2], [1505, 545, 3], [1450, 640, 4]] },
  hi: { as: [[1215, 540, 1], [1305, 595, 2], [1262, 655, 3], [1280, 712, 4]] },
  es: { es: 0, eu: [[790, 485, 1], [835, 478, 2], [800, 450, 3], [830, 512, 4]], na: [[205, 575, 1], [262, 640, 2], [320, 700, 3], [365, 610, 4]], sa: [[385, 765, 1], [425, 880, 2], [470, 1000, 3], [455, 1095, 4]] },
  ar: { as: [[1062, 610, 1], [1118, 640, 2], [1080, 675, 4], [1052, 560, 3]], af: [[800, 590, 1], [892, 575, 2], [985, 660, 3], [890, 640, 4]] },
  fr: { eu: [[846, 415, 1], [890, 455, 2], [848, 470, 3], [905, 415, 4]], na: [[500, 415, 1], [455, 350, 2], [430, 415, 3], [490, 465, 4]], af: [[775, 690, 1], [860, 735, 2], [930, 790, 3], [850, 650, 4]], sa: [[535, 775, 1], [500, 800, 2], [560, 810, 3], [520, 845, 4]] },
  bn: { as: [[1322, 600, 1], [1350, 628, 2], [1312, 640, 3], [1345, 575, 4]] },
  pt: { sa: [[545, 800, 1], [470, 830, 2], [585, 860, 3], [525, 935, 4]], eu: [[783, 485, 1], [800, 452, 2], [775, 520, 3], [820, 490, 4]], af: [[905, 840, 1], [1035, 880, 2], [930, 900, 3], [985, 830, 4]] },
  id: { as: [[1405, 770, 1], [1490, 765, 2], [1470, 828, 3], [1620, 795, 4]] },
  ur: { as: [[1192, 590, 1], [1228, 545, 2], [1175, 540, 3], [1210, 495, 4]] },
  ru: { eu: [[985, 370, 1], [1060, 420, 2], [1080, 330, 3], [1000, 430, 4]], as: [[1180, 330, 1], [1290, 350, 2], [1480, 330, 3], [1610, 345, 4]] },
  de: { eu: [[912, 400, 1], [952, 425, 2], [912, 455, 3], [955, 475, 4]] },
  ja: { as: [[1548, 435, 1], [1590, 478, 2], [1568, 520, 3], [1556, 562, 4]] },
  pcm: { af: [[842, 700, 1], [878, 722, 2], [838, 742, 3], [880, 762, 4]] },
  arz: { af: [[925, 575, 1], [985, 590, 2], [945, 625, 3], [1000, 640, 4]] },
  mr: { as: [[1238, 640, 1], [1268, 625, 2], [1245, 678, 3], [1278, 662, 4]] },
  vi: { as: [[1440, 635, 1], [1462, 662, 2], [1440, 690, 3], [1430, 722, 4]] },
  te: { as: [[1290, 640, 1], [1262, 660, 2], [1292, 678, 3], [1268, 702, 4]] },
  sw: { af: [[1058, 770, 1], [1022, 802, 2], [1055, 842, 3], [1015, 860, 4]] },
  ha: { af: [[850, 655, 1], [892, 668, 2], [850, 700, 3], [895, 712, 4]] },
};
delete PINS.es.es;
const homeOf = code => ({ es: 'sa', ru: 'as' }[code] || Object.keys(PINS[code])[0]);

/* ---------- Clouds ---------- */
// A bank of cloud whose fluffy side is its top edge. Sides and ceiling reuse it, turned round.
function cloudBank(seed, h = 300) {
  const r = seeded(seed), puff = (y, lo, hi) => { let s = '', x = -60; while (x < 1260) { const q = lo + r() * (hi - lo); s += `<circle cx="${x | 0}" cy="${(y + r() * 26) | 0}" r="${q | 0}"/>`; x += q * 1.05; } return s; };
  let marks = ''; for (let i = 0; i < 9; i++) { const x = 40 + i * 138 + r() * 50, y = 120 + r() * (h - 170), q = 26 + r() * 30; marks += `<path d="M${x | 0} ${y | 0}q${q | 0} ${-q | 0} ${(q * 2) | 0} ${(q * .2) | 0}q${-q | 0} ${(-q * .45) | 0} ${(-q * 2) | 0} ${(-q * .2) | 0}z"/>`; }
  return `<svg viewBox="0 0 1200 ${h}" preserveAspectRatio="xMidYMin slice"><g class="cb"><g>${puff(74, 46, 72)}</g><rect y="84" width="1200" height="${h}"/></g><g class="cf"><g>${puff(112, 44, 76)}</g><rect y="124" width="1200" height="${h}"/></g><g class="cb">${marks}</g></svg>`;
}
// Cloud-shaped backgrounds for the two floating buttons.
function cloudShape(w, h) {
  const r = h * .3, pts = [], nx = Math.max(3, Math.round(w / (h * .42)));
  for (let i = 0; i < nx; i++) { const x = r + (w - 2 * r) * i / (nx - 1); pts.push([x, r + (i % 2) * 2, r * (i % 2 ? 1 : .88)], [x, h - r - (i % 2) * 2, r * (i % 2 ? .9 : 1)]); }
  pts.push([r * .85, h / 2, r * .85], [w - r * .85, h / 2, r * .85]);
  const c = dy => pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${(p[1] + dy).toFixed(1)}" r="${p[2].toFixed(1)}"/>`).join('') + `<rect x="${r}" y="${r + dy}" width="${w - 2 * r}" height="${h - 2 * r}"/>`;
  return `<svg class="cshape" viewBox="0 0 ${w} ${h + 5}" preserveAspectRatio="none"><g class="cb">${c(5)}</g><g class="cf">${c(0)}</g></svg>`;
}

const World = {
  cam: { x: 950, y: 690, z: .2 }, mode: 'world', cont: null, busy: false, raf: 0,
  build() {
    const img = (n, x, y, w, h, mv, i) => `<button class="spr m-${mv}" data-spr="${n}" tabindex="-1" aria-hidden="true" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;--d:${(-i * 1.37 % 9).toFixed(2)}s;--t:${(3 + i * .73 % 2.5).toFixed(2)}s"><img src="img/${n}.webp" alt="" draggable="false"></button>`;
    let i = 0, h = '';
    const r = seeded('sea'); for (let k = 0; k < 90; k++) h += `<i class="wave" style="left:${(r() * 2100 - 100) | 0}px;top:${(r() * 2900 - 900) | 0}px;--d:${(-r() * 6).toFixed(1)}s"></i>`;
    const seaTypes = new Set(['swim', 'dive', 'sail', 'leap', 'glide', 'dart', 'prowl']);
    for (const [n, x, y] of MORE) { const s = SPRITES[n]; h += img(n, x, y, s[2] - s[0], s[3] - s[1], s[4], i++); }
    for (const n in SPRITES) if (seaTypes.has(SPRITES[n][4])) { const s = SPRITES[n]; h += img(n, s[0], s[1], s[2] - s[0], s[3] - s[1], s[4], i++); }
    h += '<img class="land" src="img/land.webp" alt="" draggable="false">';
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
  texts() { $$('#world [data-t]').forEach(e => e.textContent = t(e.dataset.t)); },
  apply() {
    const c = this.cam, W = innerWidth, H = innerHeight, w = $('#world');
    w.style.transform = `translate3d(${W / 2 - c.x * c.z}px,${H / 2 - c.y * c.z}px,0) scale(${c.z})`; w.style.setProperty('--iz', 1 / c.z);
  },
  jump(c) { cancelAnimationFrame(this.raf); this.cam = { ...c }; this.apply(); },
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
    if (this.mode === 'cont') { const pins = this.pins(); if (pins.length) { const xs = pins.map(p => p[0]), ys = pins.map(p => p[1]), g = 34; // Just close enough that no two pins touch.
        let near = 60; for (let i = 0; i < pins.length; i++) for (let j = 0; j < i; j++) near = Math.min(near, Math.hypot((pins[i][0] - pins[j][0]) / 1.7, pins[i][1] - pins[j][1]));
        return this.fit(Math.min(...xs) - g, Math.min(...ys) - g * 1.5, Math.max(...xs) + g * 1.4, Math.max(...ys) + g, clamp(58 / near, 1.1, 2.3)); } return this.fit(...CONTS[this.cont].box); }
    const W = innerWidth, H = innerHeight, z = W / 1800; return { x: 925, y: 690, z: H < W ? Math.min(W / 1900, (H - 40) / 1040) : z };
  },
  pins() { const l = S && S.learn && S.learn.lang; return l && this.cont && PINS[l][this.cont] || []; },
  clouds(m) { $('#clouds').className = m; },
  async toWorld(quiet) {
    if (this.busy) return; this.mode = 'world'; this.cont = null; document.body.dataset.view = 'world'; $('#pins').innerHTML = ''; if (!quiet) Sound.play('down');
    this.clouds('ring'); await this.fly(this.frame());
  },
  async toCont(k) {
    if (this.busy) return; Sound.play('whoosh'); this.mode = 'cont'; this.cont = k; document.body.dataset.view = 'cont'; $('#pins').innerHTML = '';
    if (S.learn) { S.learn.cont = k; } this.langButton(); this.clouds('close'); await this.fly(this.frame()); this.dropPins();
  },
  langButton() { const l = S && S.learn && S.learn.lang; $('#langBtn .cl-text').textContent = l ? langName(l) : t('pickLang'); },
  async choose(code) {
    const cont = PINS[code][this.cont] ? this.cont : homeOf(code); S.learn = { lang: code, cont }; save(); this.langButton();
    await loadLang(code).catch(() => { }); $('#pins').innerHTML = '';
    if (cont !== this.cont) { this.clouds('ring'); await this.fly({ ...this.frame.call({ mode: 'world' }), }, 700); this.busy = false; }
    this.cont = cont; this.mode = 'cont'; this.clouds('close'); await this.fly(this.frame()); this.dropPins();
  },
  dropPins() {
    $('#pins').innerHTML = this.pins().map(([x, y, s], i) => `<div class="pinwrap" style="left:${x}px;top:${y}px;z-index:${y | 0}"><button class="pin" data-pin="${i}" style="--i:${i}" aria-label="${esc(langName(S.learn.lang))} ${s}★"><svg viewBox="0 0 48 64"><ellipse cx="24" cy="61" rx="10" ry="3" fill="#000" opacity=".25"/><path d="M24 2C11 2 2 12 2 24 2 38 24 60 24 60S46 38 46 24C46 12 37 2 24 2Z" fill="#e8112d" stroke="#1d2340" stroke-width="3"/><circle cx="24" cy="23" r="10" fill="#fff" stroke="#1d2340" stroke-width="3"/></svg><span class="pstars">${'★'.repeat(s)}</span></button></div>`).join('');
    this.pins().forEach((_, i) => setTimeout(() => Sound.play('pin'), animOn() ? 180 + i * 160 : 0));
  },
  hit(x, y) {
    const wx = (x - innerWidth / 2) / this.cam.z + this.cam.x, wy = (y - innerHeight / 2) / this.cam.z + this.cam.y;
    for (const k in CONTS) { const p = CONTS[k].poly; let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > wy) !== (p[j][1] > wy) && wx < (p[j][0] - p[i][0]) * (wy - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; if (c) return k; } return null;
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
      if (this.mode === 'world') { const k = lab ? lab.dataset.cont : this.hit(e.clientX, e.clientY); if (k) return this.toCont(k); }
      if (spr) return this.pet(spr); this.ripple(e.clientX, e.clientY);
    });
  },
  pet(b) {
    const boat = /ship|boat|plane/.test(b.dataset.spr); Sound.play(boat ? 'pop' : 'animal', b.dataset.spr.length % 5); const im = $('img', b); im.classList.remove('poke'); void im.offsetWidth; im.classList.add('poke');
    if (!boat) { S.st.pets++; save(); checkAch(); }
  },
  ripple(x, y) { Sound.play('splash'); const r = document.createElement('i'); r.className = 'ripple'; r.style.left = x + 'px'; r.style.top = y + 'px'; $('#map').append(r); setTimeout(() => r.remove(), 900); },
  strike() {
    const b = $('#bolt'); b.style.left = 15 + rnd(60) + '%'; document.body.classList.remove('strike'); void b.getBoundingClientRect(); document.body.classList.add('strike'); setTimeout(() => Sound.play('thunder'), 260); setTimeout(() => document.body.classList.remove('strike'), 1300);
    if (S) { S.st.bolt++; save(); checkAch(); }
  },
};
// Every 3 minutes the clouds have a 1 in 10 chance to flash.
setInterval(() => { if (S && document.body.dataset.view && !document.hidden && (S.set.dark ? S.set.boltDark : S.set.boltLight) && Math.random() < .1) World.strike(); }, 180000);
