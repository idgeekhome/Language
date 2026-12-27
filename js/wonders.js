// What the landmarks on the map do when they are tapped, and the parts of them that always move: the hands of the clock tower,
// the sails of the windmill and the beam of the lighthouse. Everything is drawn in the units of the landmark's own picture in js/art.js.
'use strict';
const Wonders = (() => {
  const TAU = Math.PI * 2, INK = '#2b2733', rnd = (i, k = 0) => { let h = Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(k + 7, 0x85ebca6b); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39); return ((h ^ h >>> 15) >>> 0) / 4294967296; }, soft = p => p * p * (3 - 2 * p), part = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const dot = (g, x, y, r, f, a = 1) => { if (r <= 0 || a <= 0) return; g.globalAlpha = g.base * a; g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = g.base; };
  const line = (g, pts, c, w, a = 1) => { g.globalAlpha = g.base * a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.globalAlpha = g.base; };
  // Bits thrown up from a point that fall down again.
  const throwUp = (g, t, { x, y, n, last, up, side, fall, r, col, ink, floor = 1e9 }) => { for (let i = 0; i < n; i++) { const s = t - rnd(i) * last, life = .9 + rnd(i, 1) * .5; if (s < 0 || s > life) continue; const vx = (rnd(i, 2) - .5) * 2 * side, vy = -up * (.55 + rnd(i, 3) * .45), X = x + vx * s, Y = y + vy * s + fall * s * s / 2, q = r * (.6 + rnd(i, 4) * .7), a = clamp((life - s) * 4, 0, 1); if (Y > floor) continue; if (ink) dot(g, X, Y, q + 1, ink, a); dot(g, X, Y, q, col[i % col.length], a); } };
  // Puffs that grow, drift and fade.
  const puffs = (g, t, { x, y, n, last, rise, drift = 0, wide = 0, r, col, a = .85 }) => { for (let i = 0; i < n; i++) { const s = t - (i + rnd(i)) / n * last, life = 1.5; if (s < 0 || s > life) continue; const p = s / life; dot(g, x + (rnd(i, 1) - .5) * 2 * wide + drift * p + Math.sin(s * 3 + i) * 2, y - rise * p, r * (.45 + p) * (.7 + rnd(i, 2) * .5), col[i % col.length], a * Math.min(1, s * 7) * (1 - p)); } };
  const star = (g, x, y, r, f, a = 1) => { if (r <= 0 || a <= 0) return; g.globalAlpha = g.base * a; g.fillStyle = f; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .34 : r, w = i * Math.PI / 4 - Math.PI / 2; g.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } g.closePath(); g.fill(); g.globalAlpha = g.base; };

  /* ---------- Things that can happen ---------- */
  const DO = {
    erupt: { secs: 4, snd: 'erupt', shake: 1.5, draw(g, t, [x, y, wide, slope]) {
      const on = Math.min(1, t * 5) * (1 - part(t, 3, 4)); puffs(g, t, { x, y: y - 4, n: 16, last: 2.4, rise: 62, drift: 16, wide: wide * .5, r: 13, col: ['#6d6472', '#8b8290', '#544c5a'] });
      for (const [i, k] of [-1, 1, -.35, .45].entries()) { const p = soft(part(t, .15 + i * .2, 1.6 + i * .2)); if (!p) continue; const pts = [0, .2, .4, .6, .8, 1].map(u => [x + k * wide * (.75 + u * p * slope[0]) + Math.sin(u * 9 + i) * 1.6, y + 1 + u * p * slope[1] * (.7 + rnd(i, 5) * .3)]); line(g, pts, '#d8351a', 8, on); line(g, pts, '#ff8a1f', 5, on); line(g, pts, '#ffd84a', 2, on * (.7 + .3 * Math.sin(t * 12 + i))); }
      dot(g, x, y, wide * 1.5 + Math.sin(t * 22) * 1.5, '#ffb52e', on * .4); throwUp(g, t, { x, y, n: 46, last: 2.5, up: 128, side: 46, fall: 190, r: 3.6, col: ['#ff6a2a', '#ffcf3a', '#ff9a1f', '#e6331a'], ink: '#8f1f12' }); } },
    snow: { secs: 2.6, snd: 'snow', shake: .7, draw(g, t, [x, y, w, h]) {
      for (let i = 0; i < 46; i++) { const s = t - rnd(i) * .9; if (s < 0) continue; const p = part(s, 0, 1.1 + rnd(i, 1) * .5), e = p * p, k = (rnd(i, 2) - .5) * 2; if (p >= 1) continue; dot(g, x + k * w * (.12 + e), y + h * e - Math.abs(Math.sin(p * 11 + i)) * 5, 1.8 + rnd(i, 3) * 3.4, i % 3 ? '#fff' : '#dbeefb', Math.min(1, (1 - p) * 5)); }
      puffs(g, t - .55, { x, y: y + h, n: 16, last: .9, rise: 13, wide: w * 1.05, r: 13, col: ['#fff', '#e4f3fd'], a: .9 }); } },
    spray: { secs: 2.8, snd: 'spray', draw(g, t, [x, y, up, wide, bow]) {
      if (bow) { const a = part(t, .4, 1) * (1 - part(t, 2, 2.8)); g.lineCap = 'butt'; ['#ff5a5a', '#ffb02e', '#ffe95a', '#5fd36a', '#55b4ff', '#a67bff'].forEach((c, i) => { g.globalAlpha = g.base * a * .75; g.strokeStyle = c; g.lineWidth = 3.4; g.beginPath(); g.arc(x, y, bow - i * 3.2, Math.PI, Math.PI + Math.PI * soft(part(t, .3, 1.3))); g.stroke(); }); g.globalAlpha = g.base; g.lineCap = 'round'; }
      throwUp(g, t, { x, y, n: 52, last: 1.6, up, side: wide, fall: up * 1.75, r: 3, col: ['#fff', '#c9f2ff', '#8fdcf7'], ink: '#5fc3ea', floor: y + 7 }); puffs(g, t, { x, y, n: 12, last: 1.5, rise: 12, wide: wide * .8, r: 9, col: ['#fff', '#d9f7ff'], a: .75 }); } },
    stone: { secs: 2.2, snd: 'stone', shake: .8, draw(g, t, [x, y, w, col]) {
      puffs(g, t, { x, y, n: 22, last: .7, rise: 15, wide: w, r: 12, col: [col, '#f3e6cb', col], a: .85 }); throwUp(g, t, { x, y: y - 6, n: 14, last: .35, up: 92, side: w * 1.1, fall: 210, r: 2.8, col: [col, '#a3875c'], ink: INK, floor: y + 7 }); } },
    gold: { secs: 3, snd: 'fair', draw(g, t, [x, y, w, h]) {
      const a = part(t, 0, .4) * (1 - part(t, 2.2, 3)); g.globalAlpha = g.base * a * .55; g.fillStyle = '#ffe66b'; g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x - 17 - 5 * Math.sin(t * 5), y - 70); g.lineTo(x + 17 + 5 * Math.sin(t * 5), y - 70); g.lineTo(x + 5, y); g.closePath(); g.fill(); g.globalAlpha = g.base; dot(g, x, y, 9 + Math.sin(t * 9) * 2, '#fff6bf', a * .9);
      for (let i = 0; i < 16; i++) { const p = (t * .7 + rnd(i)) % 1, k = (rnd(i, 1) - .5) * 2; star(g, x + k * w * (.15 + rnd(i, 2) * .85), y + h * Math.abs(k) - p * 34, 6 * Math.sin(p * Math.PI), i % 2 ? '#ffe14a' : '#fff', a); } } },
    fair: { secs: 3.6, snd: 'fair', draw(g, t, pts) {
      const a = part(t, 0, .3) * (1 - part(t, 3, 3.6)), C = ['#ffe14a', '#ff6fa3', '#5ff0ff', '#9dff7a', '#ffffff']; pts.forEach(([x, y], i) => { const w = Math.sin(t * 9 - i * .9); dot(g, x, y, 6.5 + w * 1.5, C[(i + (t * 4 | 0)) % 5], a * .35); dot(g, x, y, 2.6 + w * .8, C[(i + (t * 4 | 0)) % 5], a); if (w > .75) star(g, x, y, 8, '#fff', a); }); } },
    boom: { secs: 3.2, snd: 'boom', draw(g, t, [x, y, w, up]) {
      [[0, -.55, .85], [.45, .6, 1], [.9, 0, 1.25], [1.35, -.8, 1.05], [1.6, .75, .8]].forEach(([at, k, h], i) => { const s = t - at; if (s < 0) return; const X = x + k * w, Y = y - up * h, c = ['#ffe14a', '#ff6fa3', '#5ff0ff', '#9dff7a', '#ffb03a'][i]; if (s < .35) { const p = s / .35; return line(g, [[X, Y + (y - Y) * (1 - p) + 9], [X, Y + (y - Y) * (1 - p)]], '#fff3b0', 2.6); }
        const p = part(s, .35, 1.5), r = 32 * (1 - (1 - p) ** 3); for (let j = 0; j < 14; j++) { const q = j / 14 * TAU + i, d = r * (j % 2 ? 1 : .66); line(g, [[X + Math.cos(q) * d * .72, Y + Math.sin(q) * d * .72 + p * p * 9], [X + Math.cos(q) * d, Y + Math.sin(q) * d + p * p * 12]], j % 2 ? c : '#fff', 2.8, 1 - p); } if (p < .15) dot(g, X, Y, 9, '#fff', 1 - p * 6); }); } },
    torch: { secs: 3, snd: 'fair', draw(g, t, [x, y]) {
      const a = part(t, 0, .25) * (1 - part(t, 2.5, 3)), f = 1 + Math.sin(t * 17) * .13, flame = (k, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + 10); g.bezierCurveTo(x - 21 * k, y, x - 9 * k, y - 16 * k, x + Math.sin(t * 11) * 4, y - 36 * k * f); g.bezierCurveTo(x + 9 * k, y - 16 * k, x + 21 * k, y, x, y + 10); g.fill(); }; dot(g, x, y - 6, 34 + Math.sin(t * 13) * 3, '#ffd23f', a * .35); g.globalAlpha = g.base * a; flame(1, '#ff6a1f'); flame(.7, '#ffb52e'); flame(.4, '#fff3a6'); g.globalAlpha = g.base; throwUp(g, t, { x, y: y - 12, n: 22, last: 1.9, up: 74, side: 26, fall: 46, r: 1.7, col: ['#ffd23f', '#ff8a1f'] }); } },
    rays: { secs: 3.4, snd: 'fair', draw(g, t, [x, y, r]) {
      const a = part(t, 0, .5) * (1 - part(t, 2.6, 3.4)); g.fillStyle = '#ffe773'; g.globalAlpha = g.base * a * .5; for (let i = 0; i < 12; i++) { const q = i / 12 * TAU + t * .5, l = r * (i % 2 ? 1 : .78); g.beginPath(); g.moveTo(x + Math.cos(q) * r * .3, y + Math.sin(q) * r * .3); g.lineTo(x + Math.cos(q - .1) * l, y + Math.sin(q - .1) * l); g.lineTo(x + Math.cos(q + .1) * l, y + Math.sin(q + .1) * l); g.fill(); } g.globalAlpha = g.base; for (let i = 0; i < 9; i++) { const p = (t * .6 + i / 9) % 1, q = i * 2.4; star(g, x + Math.cos(q) * r * (.3 + p * .7), y + Math.sin(q) * r * (.3 + p * .7), 6 * Math.sin(p * Math.PI), '#fff', a); } } },
    leaves: { secs: 2.8, snd: 'gust', sway: 1, draw(g, t, [x, y, w, cols]) {
      for (let i = 0; i < 22; i++) { const s = t - rnd(i) * 1.1, p = s / 1.6; if (p < 0 || p > 1) continue; const X = x + (rnd(i, 1) - .5) * w + p * (24 + rnd(i, 2) * 30), Y = y + (rnd(i, 3) - .5) * w * .4 + p * p * 58 + Math.sin(p * 9 + i) * 5; g.save(); g.translate(X, Y); g.rotate(p * 7 + i); g.globalAlpha = g.base * Math.min(1, (1 - p) * 4); g.fillStyle = cols[i % cols.length]; g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(0, -4.5, 5, 0); g.quadraticCurveTo(0, 4.5, -5, 0); g.fill(); g.restore(); } } },
    mist: { secs: 3.2, snd: 'gust', draw(g, t, [x, y, w, rise, col]) { puffs(g, t, { x, y, n: 26, last: 1.7, rise, drift: 22, wide: w, r: 13, col, a: .9 }); } },
    notes: { secs: 3.4, snd: 'fair', draw(g, t, [x, y, w]) {
      const C = ['#7a57d0', '#e6394a', '#1f74d6', '#e08a00']; for (let i = 0; i < 9; i++) { const s = t - i * .22, p = s / 1.6; if (p < 0 || p > 1) continue; const X = x + (rnd(i, 1) - .5) * w * 1.7 + Math.sin(p * 7 + i) * 7, Y = y - p * 62, a = Math.min(1, p * 8, (1 - p) * 4), c = C[i % 4], two = i % 2; for (const [col, e] of [['#fff', 2.2], [c, 0]]) { g.globalAlpha = g.base * a; g.fillStyle = g.strokeStyle = col; g.lineWidth = 2.4 + e * 2; g.beginPath(); g.moveTo(X + 4, Y); g.lineTo(X + 4, Y - 16); if (two) { g.lineTo(X + 16, Y - 19); g.lineTo(X + 16, Y - 3); } else g.quadraticCurveTo(X + 12, Y - 13, X + 10, Y - 6); g.stroke(); for (const [dx, dy] of two ? [[0, 0], [12, -3]] : [[0, 0]]) { g.beginPath(); g.ellipse(X + dx, Y + dy, 5.4 + e, 4 + e, -.35, 0, TAU); g.fill(); } } g.globalAlpha = g.base; } } },
    bell: { secs: 3.6, snd: 'bell', draw(g, t, [x, y, r]) { for (let i = 0; i < 3; i++) { const p = part(t, i * .75, i * .75 + 1.3); if (p <= 0 || p >= 1) continue; for (const k of [0, Math.PI]) { g.globalAlpha = g.base * (1 - p); for (const [c, w] of [[INK, 5.5], ['#ffe14a', 3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r + p * 34, k - .6, k + .6); g.stroke(); } } } g.globalAlpha = g.base; } },
    spin: { secs: 4.2, snd: 'gust', draw() { } }, // the lighthouse and the windmill: see LIVE
  };
  DO.rock = { ...DO.bell, rock: 1 };
  // How far something that spins has come after t of its s seconds, from 0 to 1, slowing down at the end.
  const whirl = (t, s) => 1 - (1 - part(t, 0, s)) ** 2.4;

  /* ---------- Parts that always move ---------- */
  const LIVE = {
    // The minute hand goes round every twelve seconds and the hour hand follows it. A tap makes them race.
    bigben(g, T, t, still) {
      const now = new Date(), h = still ? now.getHours() + now.getMinutes() / 60 : T / 12 + (t == null ? 0 : whirl(t, 3.6) * 12), hand = (a, l, w, c) => { g.save(); g.translate(30, 81); g.rotate(a); line(g, [[0, 3], [0, -l]], c, w); g.restore(); };
      hand(h / 12 * TAU, 9.500, 5, INK); hand(h * TAU, 15, 3.4, '#c0281f'); dot(g, 30, 81, 2.8, INK);
    },
    windmill(g, T, t, still) {
      g.save(); g.translate(47, 44); g.rotate(.42 + (still ? 0 : T * .5 + (t == null ? 0 : whirl(t, 4.2) * TAU * 5))); g.lineJoin = 'round';
      for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); line(g, [[0, 0], [0, -40]], '#7a4a28', 3.4); g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.rect(0, -40, 12, 30); g.fill(); g.stroke(); line(g, [[1, -30], [11, -30]], '#c9b89a', 1.6); line(g, [[1, -20], [11, -20]], '#c9b89a', 1.6); } g.restore(); dot(g, 47, 44, 5.2, INK); dot(g, 47, 44, 3.4, '#a86a35');
    },
    // The beam and the windows go round the tower: in front of it they come towards the player, behind it they are hidden.
    lighthouse(g, T, t, still) {
      const a = t == null || still ? 0 : whirl(t, 4.2) * TAU * 5, beam = q => { const c = Math.cos(q), front = Math.sin(q), l = 58 * Math.abs(c), s = Math.sign(c) || 1, w = 12 + 8 * front; if (l > 4) { const m = g.createLinearGradient(55, 0, 55 + s * (13 + l), 0); m.addColorStop(0, '#fffbd6'); m.addColorStop(1, '#fffbd600'); g.globalAlpha = g.base * (.72 + .22 * front); g.fillStyle = m; g.beginPath(); g.moveTo(55 + s * 13 * Math.abs(c), 16); g.lineTo(55 + s * (13 + l), 20 - w); g.lineTo(55 + s * (13 + l), 20 + w); g.lineTo(55 + s * 13 * Math.abs(c), 24); g.closePath(); g.fill(); g.globalAlpha = g.base; } if (front > .5) dot(g, 55, 20, 11 + 9 * (front - .5) * 2, '#fff9cf', (front - .5) * 1.5); };
      beam(a);
      for (const [y, r, o] of [[32, 9, .9], [53, 10.500, 2.6], [64, 11.500, 0.2]]) for (const k of [0, Math.PI]) { const q = a + o + k, f = Math.sin(q); if (f <= .12) continue; const x = 55 + Math.cos(q) * r; g.fillStyle = INK; g.beginPath(); g.ellipse(x, y, 2.7 * f, 3.4, 0, 0, TAU); g.fill(); }
    },
  };

  /* ---------- Which landmark does what ---------- */
  const GREEN = ['#22a95e', '#5fbc46', '#17914f'], MAP = {
    volcisle: ['erupt', 54, 30, 14, [2.1, 44]], fuji: ['erupt', 65, 17, 13, [2.5, 50]],
    lighthouse: ['spin'], windmill: ['spin'], bigben: ['bell', 30, 81, 28], buoy: ['rock', 30, 18, 16],
    rockies: ['snow', 78, 18, 46, 76], himalaya: ['snow', 82, 12, 58, 92], andes: ['snow', 70, 16, 44, 70], kili: ['snow', 66, 24, 52, 54], glacier: ['snow', 56, 14, 48, 78], iceberg: ['snow', 58, 8, 44, 50],
    niagara: ['spray', 55, 70, 74, 40, 54], angel: ['spray', 42, 90, 92, 30, 44], isle: ['spray', 50, 76, 88, 34], atoll: ['spray', 65, 38, 84, 26], seastack: ['spray', 34, 60, 80, 32],
    pyramid: ['gold', 55, 6, 50, 66], chichen: ['gold', 55, 8, 48, 60], machu: ['gold', 78, 12, 44, 60],
    wall: ['stone', 115, 108, 96, '#e3b37c'], colosseum: ['stone', 60, 70, 54, '#e8cfa0'], uluru: ['stone', 55, 47, 52, '#e88a55'], mesa: ['stone', 55, 70, 50, '#e8905a'], moai: ['stone', 32, 86, 26, '#b9bbc2'],
    eiffel: ['fair', [[40, 4], [37, 28], [43, 40], [35, 54], [46, 60], [33, 76], [48, 82], [24, 93], [40, 93], [56, 93], [19, 114], [61, 114], [11, 138], [69, 138]]], cntower: ['fair', [[31, 5], [20, 42], [31, 46], [42, 42], [12, 88], [49, 76], [12, 104], [49, 92], [31, 70], [31, 96]]], burj: ['fair', [[44, 5], [44, 24], [42, 44], [47, 58], [36, 74], [52, 78], [44, 92], [31, 96], [57, 100], [78, 98], [10, 108], [40, 112]]],
    taj: ['fair', [[85, 6], [85, 26], [66, 48], [104, 48], [16, 38], [154, 38], [46, 54], [124, 54], [66, 70], [104, 70], [36, 80], [134, 80], [16, 96], [154, 96], [74, 104], [96, 104]]], mosque: ['fair', [[50, 6], [20, 18], [80, 18], [42, 26], [58, 26], [14, 56], [32, 56], [68, 56], [86, 56], [42, 78], [58, 78]]], angkor: ['fair', [[60, 4], [22, 20], [98, 20], [52, 28], [68, 28], [12, 44], [40, 58], [80, 58], [108, 44], [22, 70], [60, 68], [98, 70]]],
    basil: ['boom', 65, 40, 52, 58], goldengate: ['boom', 75, 40, 58, 60], pagoda: ['boom', 40, 30, 40, 50], liberty: ['torch', 18, 8], christ: ['rays', 55, 34, 62], opera: ['notes', 58, 24, 40],
    yurt: ['mist', 50, 8, 7, 46, ['#fff', '#d9dde6']], tablemt: ['mist', 52, 22, 46, 6, ['#fff', '#eef4fa']], baobab: ['leaves', 52, 20, 80, GREEN], acacia: ['leaves', 55, 34, 86, ['#5fae3a', '#7cc64e', '#e0b53a']],
    pine: ['leaves', 25, 34, 34, GREEN], tree: ['leaves', 30, 26, 46, GREEN], cypress: ['leaves', 20, 34, 24, GREEN], palm: ['leaves', 40, 30, 60, GREEN], maple: ['leaves', 30, 26, 44, ['#e6394a', '#ff7a3a', '#ffb03a']], cactus: ['leaves', 30, 16, 40, ['#ff6fa3', '#ffd1e0']],
  }, WILD = new Set(['pine', 'tree', 'cypress', 'palm', 'maple', 'cactus']);

  return {
    has: n => !!MAP[n], wild: n => WILD.has(n),
    // A tap: starts the show from the beginning.
    go(it) { it.fx = performance.now(); Sound.play(DO[MAP[it.art][0]].snd); },
    live: it => !!LIVE[it.art] || !!it.fx,
    // Small movements of the landmark itself, added to its place on the map.
    shake(it, o) {
      const d = DO[MAP[it.art][0]], t = (performance.now() - it.fx) / 1000; if (t > d.secs) return void (it.fx = 0);
      if (d.shake && t < d.shake) { const k = (1 - t / d.shake) * 1.6; o[0] += Math.sin(t * 71) * k; o[1] += Math.sin(t * 57 + 1) * k * .6; } if (d.sway) o[2] += Math.sin(t * 5) * .06 * (1 - t / d.secs); if (d.rock) o[2] += Math.sin(t * 6.4) * .3 * (1 - t / d.secs) ** 1.5;
    },
    // g is already in the units of the picture. still: animations are switched off.
    draw(g, it, T, still) {
      const [k, ...a] = MAP[it.art] || [], t = it.fx && !still ? (performance.now() - it.fx) / 1000 : null; g.base = g.globalAlpha; g.lineCap = g.lineJoin = 'round'; LIVE[it.art]?.(g, T, t, still); if (t != null && k) DO[k].draw(g, t, k === 'fair' ? a[0] : a);
    },
  };
})();
