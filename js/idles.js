// Idle animations: what a character does while nothing happens. A player has up to ten of them on (S.av.idles). Here are the ones with things in the hands,
// those things as 3D models, and the props of the harder victory animations. The first ones (yawn, phone...) are in js/rig.js.
// A pose puts its things in o.props: [model, place, [x, y, z], [turn x, y, z], size, see-through]. Places: R and L are the hands, H the head, B the body with 0, 0, 0 between the feet.
'use strict';
const Idles = (() => {
  const { sin, cos, abs, max, min, PI } = Math, TAU = PI * 2, { rest, key, mix, ease, loop, both } = Rig.tools, { EM, EXTRA, POSTER, CUES } = Rig;

  /* ---------- Things ---------- */
  const SODA = '#e02d3c', FOIL = '#cfd6e0', WRAP = '#f1dcae', WOODEN = '#a86a2f', STEEL = '#8f97a8', DARK = '#2b3147';
  // An apple with real bites: where a bite is, the surface is pushed in and shows the flesh. After the last one only the core is left between the two red ends. Bites are given by their direction and size.
  const NIBS = [[-.95, .05, .3, 10], [-.45, -.12, .9, 10.5], [-.75, .3, -.6, 10], [.5, .08, .85, 10.5], [.98, 0, -.05, 10], [.35, 0, -.95, 10.5], [-.35, 0, -.95, 10]], EATEN = [0, 1, 2, 4, 7];
  const apple = n => k => {
    const G = k.kit.g, bites = NIBS.slice(0, EATEN[n]).map(([x, y, z, r]) => { const l = Math.hypot(x, y, z); return [x / l * 16.5, y / l * 16.5, z / l * 16.5, r]; }), M = 36, L = 48;
    const skin = v => 15.6 * (1 + .1 * v * (1 - v * v)) * (1 - .3 * max(0, abs(v) - .72) / .28); // v: how high, from -1 to 1. A little wider at the top, with a dip at both ends.
    const depth = (d, v) => { let r = skin(v), cut = 0; for (const [x, y, z, q] of bites) { const b = d[0] * x + d[1] * y + d[2] * z, e = b * b - (x * x + y * y + z * z - q * q); if (b > 0 && e > 0) { const near = max(4.6, b - Math.sqrt(e)); if (near < r) { r = near; cut = 1; } } } return [r, cut]; };
    const at = (i, j) => { const a = i / M * PI, w = j / L * TAU, v = cos(a), d = [sin(a) * cos(w), v, sin(a) * sin(w)], [r, cut] = depth(d, v); return { p: [d[0] * r, 100 - d[1] * r, d[2] * r], cut }; };
    const P = Array.from({ length: M + 1 }, (_, i) => Array.from({ length: L }, (_, j) => at(i, j))), C = [[.9, .2, .29], [1, .95, .81], [.96, .84, .5]];
    // Every little face has its own corners, so that the edge of a bite stays sharp.
    for (let i = 0; i < M; i++) for (let j = 0; j < L; j++) { const q = [P[i][j], P[i][(j + 1) % L], P[i + 1][(j + 1) % L], P[i + 1][j]], u = q[2].p.map((v, c) => v - q[0].p[c]), w = q[3].p.map((v, c) => v - q[1].p[c]); let N = Model.unit(Model.cross(u, w)); const mid = [q[0].p[0] + q[2].p[0], q[0].p[1] + q[2].p[1] - 200, q[0].p[2] + q[2].p[2]]; if (Model.dot(N, mid) < 0) N = N.map(v => -v); const cuts = q.filter(x => x.cut).length, col = C[cuts === 4 ? 1 : cuts ? 2 : 0]; G.quad(...q.map(x => G.v(x.p, cuts ? N : Model.unit([x.p[0], x.p[1] - 100, x.p[2]]), 0, 0, col))); }
    k.line([[0, 9, 0], [1, 18, 0], [3, 22, 0]], 1.4, '#6b3f22').ball(8, 18.5, 0, 6, '#5cb84a', .35, .6, 10);
  };
  const burrito = n => k => { const top = [38, 29, 21, 13][n]; k.turned(0, -20, 0, [[0, 7], [3, 11], [24, 12.5]], FOIL, 18).turned(0, 0, 0, [[0, 12], [top - 5, 11.5], [top, 9]], WRAP, 18); for (let i = 0; i < 7; i++) k.ball(cos(i * .9) * 5.5 * (i ? 1 : 0), top, sin(i * .9) * 5.5 * (i ? 1 : 0), 4, ['#8a4a2a', '#5cb84a', '#ffd23f', '#e23b2e'][i % 4], .7, 1, 8); if (n === 0) k.ball(0, 37, 0, 9.5, WRAP, .45, 1, 14); };
  // A folded taco shell with its filling. n bites are gone from the left, over the whole height, so nothing is left hanging in the air. TACO: where the left edge is after every bite.
  const TACO = [-27, -12, 2, 13];
  const taco = n => k => {
    const G = k.kit.g, T = 28, edge = h => n ? TACO[n] + 4 - ((h - 13) / 8) ** 2 + 1.3 * abs(sin(h * .55)) : -99, wide = h => 28 * Math.sqrt(max(0, 1 - (h / 29.5) ** 2.4)), C = [[.95, .7, .3], [.88, .58, .2]], S = 26, X = 14;
    const at = s => { const h = T * sin(abs(s) * PI / 2); return [h, Math.sign(s) * 9.5 * (h / T) ** .55]; }, rows = [];
    for (let i = 0; i <= S; i++) { const s = i / S * 2 - 1, [h, z] = at(s), [h0, z0] = at(max(-1, s - .04)), [h1, z1] = at(min(1, s + .04)), l = Math.hypot(h1 - h0, z1 - z0) || 1, N = [0, (z1 - z0) / l, (h1 - h0) / l], r = wide(h), a = min(r, max(-r, edge(h))); rows.push({ h, z, N, a, r }); }
    const put = (q, u, side) => { const x = q.a + (q.r - q.a) * u, d = side * .9, spot = sin(x * .9 + q.h * .5) * sin(q.h * .7 - x * .35) > .55 ? 1 : 0; return G.v([x, 100 - q.h + q.N[1] * d, q.z + q.N[2] * d * (q.z < 0 ? -1 : 1) * (q.z < 0 ? -1 : 1)], [0, q.N[1] * side, q.N[2] * side], 0, 0, C[spot].map(v => side > 0 ? v : v * .85)); };
    for (const side of [1, -1]) { let prev = null; for (const q of rows) { const row = Array.from({ length: X + 1 }, (_, i) => put(q, i / X, side)); if (prev) for (let i = 0; i < X; i++) G.quad(prev[i], prev[i + 1], row[i + 1], row[i]); prev = row; } }
    for (const u of [0, 1]) for (let i = 0; i < S; i++) { const N = [u ? 1 : -1, 0, 0], v = [[rows[i], 1], [rows[i + 1], 1], [rows[i + 1], -1], [rows[i], -1]].map(([q, d]) => G.v([q.a + (q.r - q.a) * u, 100 - q.h + q.N[1] * d * .9, q.z + q.N[2] * d * .9], N, 0, 0, [.93, .68, .32])); G.quad(...v); }
    for (const [e, d] of [[0, -1], [S, 1]]) { const q = rows[e]; k.bar([q.a, q.h, q.z], [q.r, q.h, q.z], 1, '#f0b04a', 1, 6); }
    const fill = (x, h, z, r, c, sy = .8, sz = 1) => { if (x - r * .5 > edge(h) && abs(x) < 27) k.ball(x, h, z, r, c, sy, sz, 9); };
    for (let i = 0; i < 12; i++) { const x = -23 + i * 4.2, top = 28 * Math.sqrt(1 - (x / 29) ** 2); for (let h = 6; h < top - 4; h += 5.5) fill(x, h, 0, 4.6, '#8a4a2a', .9, .9); fill(x, top - .5, i % 2 ? 4.5 : -4, 4.8, i % 3 ? '#58b947' : '#7ccf5a', .8); fill(x + 1.5, top + 1.5, i % 2 ? -2 : 2, 3.1, i % 3 === 1 ? '#e23b2e' : '#ffd23f', .9); }
  };
  const ring3 = (k, R, h, r, c, n = 24, x = 0, z = 0) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; k.bar([x + cos(a) * R, h, z + sin(a) * R], [x + cos(b) * R, h, z + sin(b) * R], r, c, r, 6); } };
  const MAKE = {
    can: k => k.turned(0, -17, 0, [[0, 9], [2, 11.5], [31, 11.5], [34, 9]], SODA, 22).turned(0, -6, 0, [[0, 11.8], [9, 11.8]], '#ffffff', 22).turned(0, 16.6, 0, [[0, 9], [1, 0]], '#dfe5ee', 22).ball(0, 18, 3, 2.6, STEEL, .3, 1, 8),
    apple0: apple(0), apple1: apple(1), apple2: apple(2), apple3: apple(3), apple4: apple(4),
    taco0: taco(0), taco1: taco(1), taco2: taco(2), taco3: taco(3), crumb: k => k.ball(0, 0, 0, 1.9, '#f0b04a', 1, 1, 6),
    burrito0: burrito(0), burrito1: burrito(1), burrito2: burrito(2), burrito3: burrito(3),
    // The phone to type on: the messages are on the side of its owner.
    cell: k => { k.box(0, -14, 0, 24, 44, 4.5, '#3d4d73', 2).box(0, -11, -2.6, 20, 38, .8, '#eaf6ff', 1).box(-5, 17, 2.4, 9, 9, 2, '#23304a', 1).ball(-5, 21.5, 4, 2.6, '#8fd0ff', 1, .5, 10); for (const [x, h, w, c] of [[-3, 18, 11, '#1c9cea'], [3, 11, 11, '#35b84b'], [-2, 4, 13, '#1c9cea'], [0, -9, 17, '#c3ccd6']]) k.box(x, h, -3.1, w, c === '#c3ccd6' ? 9 : 5, .8, c, .4); },
    selfie: k => k.box(0, -14, 0, 24, 44, 4.5, DARK, 2).box(0, -11, -2.6, 20, 38, .8, '#8fe0ff', 1).box(-5, 17, 2.4, 9, 9, 2, '#454e6b', 1).ball(-5, 21.5, 4, 2.6, '#8fd0ff', 1, .5, 10),
    flash: k => k.ball(0, 0, 0, 16, '#ffffff', 1, 1, 14),
    // The folding chair in three pieces that turn around the same axle: the back with the front legs, the back legs and the seat.
    chairA: k => { for (const s of [-1, 1]) k.bar([s * 27, -37, 0], [s * 27, 58, 0], 2.4, STEEL); k.box(0, 34, 0, 56, 24, 4, '#2f7fe0', 2); k.bar([-27, -28, 0], [27, -28, 0], 1.8, STEEL); },
    chairB: k => { for (const s of [-1, 1]) k.bar([s * 23, -38, 0], [s * 23, 2, 0], 2.4, STEEL); k.bar([-23, -28, 0], [23, -28, 0], 1.8, STEEL); },
    chairC: k => k.box(0, -4, 0, 46, 38, 4.5, '#2f7fe0', 2),
    tub: k => { k.turned(0, -18, 0, [[0, 13], [36, 18]], '#ffffff', 24); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.bar([cos(a) * 13.2, -18, sin(a) * 13.2], [cos(a) * 18.2, 18, sin(a) * 18.2], 2.6, SODA, 3.4, 6); } for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 15; k.ball(cos(a) * r, 20 + (15 - r) * .45, sin(a) * r, 4.6, i % 3 ? '#fff6d8' : '#ffe08a', .9, 1, 8); } },
    corn: k => k.ball(0, 0, 0, 4, '#fff6d8', .9, 1, 8).ball(3, 1.5, 1, 3, '#ffe08a', 1, 1, 7),
    yo: k => { for (const s of [-1, 1]) k.disc(0, 0, s * 3.6, 12, 4.6, '#7a4fe0', 24).disc(0, 0, s * 6.2, 6.5, 1.2, '#ffd23f', 18); k.disc(0, 0, 0, 5, 4, '#ffffff', 12); },
    cord: k => k.bar([0, 0, 0], [0, -100, 0], .8, '#ffffff', .8, 6),
// An open book in two halves that turn around the spine: the covers look at the viewer, the pages at the reader.
    readR: k => k.box(17, -21, 1.6, 34, 44, 2, '#2f62d8', 1).box(16, -19, -1.4, 31, 40, 4, '#fff8e8', .6).art(`<rect x="3" y="3" width="26" height="36" rx="3" fill="none" stroke="#ffd23f" stroke-width="2"/><path d="M16 9l3 6.200 6.800 1-4.900 4.800 1.200 6.800L16 24.600l-6.100 3.200 1.200-6.800-4.900-4.800 6.800-1Z" fill="#ffd23f"/><path d="M9 33H23" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>`, 17, -20, 2.8, 32, 42, null, '#2f62d8').box(0, -21, .6, 4, 44, 3.4, '#1d47a8', 1),
    readL: k => k.box(-17, -21, 1.6, 34, 44, 2, '#2f62d8', 1).box(-16, -19, -1.4, 31, 40, 4, '#fff8e8', .6).art(`<path d="M8 12H24M8 18H24M8 24H18" stroke="#a9c1f5" stroke-width="2.400" stroke-linecap="round"/>`, -17, -20, 2.8, 32, 42, null, '#2f62d8'),
    page: k => k.box(15.5, -18, 0, 31, 40, .6, '#fffdf4', 0),
    ball: k => { k.ball(0, 0, 0, 17, '#f08a2c', 1, 1, 26); const line = f => { for (let i = 0; i < 28; i++) k.bar(f(i / 28 * TAU), f((i + 1) / 28 * TAU), .8, '#5a3218', .8, 5); }, R = 17; line(a => [cos(a) * R, sin(a) * R, 0]); line(a => [cos(a) * R, 0, sin(a) * R]); for (const s of [-1, 1]) line(a => { const x = s * (7 + 4.5 * cos(a * 2)), q = Math.sqrt(R * R - x * x); return [x, sin(a) * q, cos(a) * q]; }); },
    drop: k => k.ball(0, 0, 0, 1.7, '#7fc8f0', 3.4, 1, 6),
    puff: k => { for (const [x, h, r] of [[-24, 0, 13], [-8, 5, 18], [12, 4, 17], [27, -1, 12], [2, -4, 15]]) k.ball(x, h, 0, r, '#aab8cc', .8, .8, 12); },
    brolly: k => { k.bar([0, -10, 0], [0, 128, 0], 1.9, WOODEN, 1.9).line([[0, -10, 0], [2, -15, 0], [7, -16, 0], [10, -12, 0]], 2, WOODEN).ball(0, 131, 0, 2.6, '#ffd23f');
      const at = (i, j) => { const a = i / 48 * TAU, u = j / 6 * 1.35; return [cos(a) * sin(u) * 58, 281 + 28 * cos(u) + (j === 6 ? -4 * abs(cos(a * 4)) : 0), sin(a) * sin(u) * 58]; };
      for (let i = 0; i < 48; i++) for (let j = 0; j < 6; j++) k.kit.sheet(at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j), Math.floor(i / 6) % 2 ? '#ffffff' : SODA); },
    glass: k => k.turned(0, -9, 0, [[0, 5.6], [20, 6.4]], '#8a5a34', 18).turned(0, -11, 0, [[0, 6.8], [4, 6.8]], '#ffd23f', 18),
    glass2: k => k.turned(0, 9, 0, [[0, 7], [16, 8]], '#a86a2f', 18).turned(0, 23, 0, [[0, 9.4], [5, 9.4]], '#ffd23f', 20).turned(0, 27.6, 0, [[0, 8], [.8, 0]], '#8fd0ff', 18),
    soap: k => k.turned(0, -15, 0, [[0, 9], [22, 9], [26, 7], [30, 7]], '#4fc3d9', 20).turned(0, -8, 0, [[0, 9.3], [9, 9.3]], '#ffffff', 20),
    wand: k => k.bar([0, -12, 0], [0, 16, 0], 1.7, '#f06bb0').ring(0, 25, 0, 8, 1.7, ['#f06bb0'], 20),
    bubble: k => k.ball(0, 0, 0, 10, '#bfe9ff', 1, 1, 14),
    shine: k => k.ball(0, 0, 0, 2, '#ffffff', 1, 1, 6),
    red: k => k.ball(0, 0, 0, 8.5, '#e02d3c', 1, 1, 16), blue: k => k.ball(0, 0, 0, 8.5, '#1c9cea', 1, 1, 16), gold: k => k.ball(0, 0, 0, 8.5, '#ffd23f', 1, 1, 16),
    bell: k => { k.bar([-14, 0, 0], [14, 0, 0], 2.6, STEEL); for (const s of [-1, 1]) k.bar([s * 10, 0, 0], [s * 17, 0, 0], 10, DARK, 10, 18).bar([s * 17, 0, 0], [s * 21, 0, 0], 7.5, '#454e6b', 7.5, 18); },
    // For the harder victory animations.
    board: k => k.slab(0, 5, Array.from({ length: 28 }, (_, i) => { const a = i / 28 * TAU; return [cos(a) * 88 * (1 - .04 * cos(a)), sin(a) * 19]; }), '#29c4e8').slab(3, 1.2, Array.from({ length: 28 }, (_, i) => { const a = i / 28 * TAU; return [cos(a) * 84, sin(a) * 5]; }), '#ffd23f'),
    wave: k => { for (let i = 0; i < 9; i++) k.ball(-88 + i * 22, -3, (i % 2) * 12 - 6, 17, i % 2 ? '#8ad6f5' : '#5fc0ea', .5, 1, 12); for (let i = 0; i < 12; i++) k.ball(-88 + i * 16, 5, 12 - (i % 3) * 9, 5, '#ffffff', .7, 1, 8); },
    barbell: k => { k.bar([-74, 0, 0], [74, 0, 0], 2.6, STEEL); for (const s of [-1, 1]) k.bar([s * 57, 0, 0], [s * 64, 0, 0], 25, SODA, 25, 26).bar([s * 65, 0, 0], [s * 70, 0, 0], 18, DARK, 18, 24).bar([s * 53, 0, 0], [s * 56, 0, 0], 6, '#cfd6e0', 6, 14); },
    loop: k => ring3(k, 34, 0, 1.7, '#c98a4a', 30),
    twine: k => k.bar([0, 0, 0], [0, -100, 0], 1.6, '#c98a4a', 1.6, 7),
    bill: k => k.box(0, -6, 0, 26, 12, .8, '#5cb870', 0).disc(0, 0, 0, 4, 1.2, '#e2f6df', 14),
    bills: k => { for (let i = 0; i < 5; i++) k.turn(0, i * 5 - 10, 0).box(0, i * 2.2, 0, 28, 1.8, 14, i & 1 ? '#5cb870' : '#8fd6a0', 0); },
    orb: k => k.ball(0, 0, 0, 11, '#b48cff', 1, 1, 18), glow: k => k.ball(0, 0, 0, 11, '#e6d4ff', 1, 1, 14),
    spark: k => { for (let i = 0; i < 4; i++) { const a = i / 4 * PI; k.bar([-cos(a) * 6, -sin(a) * 6, 0], [cos(a) * 6, sin(a) * 6, 0], 1.3, '#ffe27a', .4, 5); } },
    bolt: k => k.slab(0, 6, [[-4, 34], [12, 34], [5, 10], [15, 10], [-6, -36], [-1, -4], [-12, -4]], '#ffd23f'),
    oar: k => k.bar([0, 22, 0], [0, -76, 0], 2.5, WOODEN).box(0, -104, 0, 15, 32, 3, '#e8743b', 2),
    boat: k => { for (const s of [-1, 1]) k.kit.sheet([s * 34, 181 - 24, -48], [s * 34, 181 - 24, 48], [s * 22, 181 - 52, 40], [s * 22, 181 - 52, -40], '#c97a3a'); k.box(0, -54, 0, 46, 4, 84, '#a86a2f', 1); for (const s of [-1, 1]) k.bar([s * 34, -23, -48], [s * 34, -23, 48], 2.6, '#ffcf3a').bar([-34, -23, s * 48], [34, -23, s * 48], 2.6, '#ffcf3a').box(0, -52, s * 45, 62, 28, 4, '#c97a3a', 1); },
  };
  for (const k in MAKE) Things.add('i-' + k, MAKE[k]);

  /* ---------- Poses ---------- */
  const DEG = PI / 180, TURN = 30; // how far the taco is turned: the bitten end to the viewer, or into the mouth
  const DOWN = m => [m * 49, 50, 0], on = (t, a, b, f = .4) => key(t, [[a, 0], [a + f, 1], [b - f, 1], [b, 0]]);
  // A hand (m: 1 right, -1 left) goes behind the hip, where the body hides it, comes back with something, holds it at `at`, and puts it away in the same place.
  const pocket = (o, t, T, m, at) => {
    const p = (x, y, z) => [m * x, y, z]; o[m > 0 ? 'R' : 'L'] = key(t, [[0, DOWN(m)], [.25, p(55, 48, -10)], [.65, p(24, 57, -27)], [.95, p(24, 57, -27)], [1.3, p(54, 48, -8)], [1.85, at], [T - 1.75, at], [T - 1.25, p(54, 48, -8)], [T - .9, p(24, 57, -27)], [T - .65, p(24, 57, -27)], [T - .3, p(55, 48, -10)], [T, DOWN(m)]]);
    const d = on(t, .1, 1.5, .5) + on(t, T - 1.6, T - .1, .5); o.turn += d * 14 * m; o.tw -= d * 12 * m; o.hx -= d * 4 * m; o.lean += d * 3 * m; o.hy = 1; o[m > 0 ? 'eR' : 'eL'] = [m, .45, -.2 - d * .6]; return t > .8 && t < T - .78;
  };
  // How close to a bite it is, and how much is being chewed.
  const eating = (o, t, bites, side = 1) => {
    const eat = bites.reduce((v, b) => max(v, on(t, b - .5, b + .55, .45)), 0), last = bites.findLast(b => b <= t), chew = last && t < last + 1.1 ? sin(min(1, (t - last) / 1.1) * PI) : 0;
    o.open = max(bites.some(b => t > b - .45 && t < b) ? eat : 0, chew * (.16 + .16 * sin(t * 15))); o.nod += eat * 8 + chew * sin(t * 15) * 1.5; o.pitch += eat * 5; o.tw -= eat * 6 * side; o.shut = max(o.shut, chew * .7); o.reach = 1 + .13 * eat; return eat;
  };
  const LIST = {
    // A taco from the pocket: a good look at it, four bites from one end to the other with plenty of chewing, and a rub over the belly.
    taco: [10.2, t => {
      const B = [2.9, 4.2, 5.5, 6.8], o = rest(), n = B.filter(b => b <= t).length, dig = on(t, .1, 1.5, .5), see = on(t, 1.7, 2.6, .3), yum = on(t, 7.7, 9.9, .5), w = sin(t * 5) * yum;
      o.R = key(t, [[0, DOWN(1)], [.25, [55, 48, -10]], [.65, [24, 57, -27]], [.95, [24, 57, -27]], [1.3, [54, 48, -8]], [1.9, [27, 12, 48]], [7.1, [27, 12, 48]], [7.8, [2, 36, 31]], [9.4, [2, 36, 31]], [10, DOWN(1)]]);
      const eat = eating(o, t, B), next = B.findIndex(b => t < b + .56), y = mix(TURN, -TURN, eat) * DEG, c = cos(y), s = sin(y), e = min(17, TACO[max(0, next)] + 14 * eat); // the bitten end is at the lips, and goes in as far as the next bite is long
      o.R = mix(o.R, [2 + (14 - e) * c, -9, 51 - (14 - e) * s], eat); o.R = add(o.R, [sin(t * 9) * 11 * yum, cos(t * 9) * 8 * yum, 0]); o.L = mix(DOWN(-1), [-32, 45, 18], on(t, 1.2, 7.7, .6) * .7); o.eR = [1, .45, -.2 - dig * .6]; o.eL = [-1, .2, -.4]; o.eats = 1;
      o.turn += dig * 16 + see * 12; o.tw -= dig * 13; o.hx += -dig * 5 + w * 4; o.lean += dig * 3; o.tilt += dig * 5 - see * 7 + w * 6; o.nod += see * 12 - yum * 6; o.pitch -= yum * 4; o.hy = 1 + eat * 1.5; o.shut = max(o.shut, yum);
      o.props = t > .8 && n < 4 ? [['i-taco' + n, 'R', [-14 * c, 2, 14 * s], [0, y / DEG, 0], 1]] : []; const u = n ? t - B[n - 1] : 1; if (u < .7) for (let i = 0; i < 8; i++) { const a = i * 2.4, v = 16 + i * 7 % 13; o.props.push(['i-crumb', 'H', [cos(a) * v * u * 1.6, -26 + 20 * u - 150 * u * u, 48 + abs(sin(a)) * v * u], [0, 0, 0], 1 - u]); } return o;
    }],
    // Opens a can, takes three gulps, burps.
    soda: [9.4, t => {
      const o = rest(), g = [3.3, 4.7, 6].reduce((v, a) => max(v, on(t, a - .35, a + .85, .35)), 0), open = on(t, 1.95, 2.75, .3), burp = on(t, 7.05, 7.5, .15), show = pocket(o, t, 9.4, 1, [27, 8, 46]); const tip = g * (58 + 26 * min(1, max(0, (t - 3) / 3.2))); o.R = mix(o.R, [13, -35, 57], g); o.L = mix(DOWN(-1), [6, 2, 50], open); o.eL = [-1, .3, 0]; o.eR = [1, .5, -.1];
      o.yaw = 40 * g; o.nod += -13 * g + open * 9 - burp * 5; o.pitch -= g * 4; o.shut = max(g, burp); o.open = g * .22 + burp * .75; o.hy += abs(sin(t * 6)) * g; o.reach = 1.08 + .2 * g; o.hx += burp * 3; if (show) o.props = [['i-can', 'R', [-8 - 5 * g, -7 + 7 * g, 5 - 3 * g], [tip, 0, 10 * (1 - g)], 1]]; return o;
    }],
    // Shines the apple on the shirt, four bites, and the core goes over the shoulder.
    apple: [9.6, t => {
      const B = [3.6, 4.9, 6.2, 7.4], o = rest(), rub = on(t, 1.9, 3, .3), fling = on(t, 8, 9.2, .3); pocket(o, t, 20, 1, [27, 12, 47]); o.R = mix(o.R, [20 + sin(t * 17) * 6, 26, 34], rub); const eat = eating(o, t, B); o.R = mix(o.R, [22, -13, 55], eat); o.R = mix(o.R, [52, -44, 4], fling); if (t > 9) o.R = mix(o.R, DOWN(1), ease(min(1, (t - 9) / .6))); o.turn += fling * 10; o.nod += rub * 10; o.reach += fling * .25; o.eats = 1;
      // It lies on the hand. Between two bites the bitten side looks at the viewer; for the next bite a fresh side turns to the mouth, and the apple goes in as deep as the bite is.
      const n = B.filter(b => b <= t).length, u = t - 8.35, side = [20, -58, 60, -100][max(0, B.findIndex(b => t < b + .56))], y = eat * side; if (t > .8 && u < 0) o.props = [['i-apple' + n, 'R', [-9, 10, 3], [0, y, 8], 1]]; else if (n === 4 && u < 1) o.props = [['i-apple4', 'B', [62 + u * 34, 184 + 74 * u - 230 * u * u, -10 - 90 * u], [u * 500, 0, u * 300], 1]]; return o;
    }],
    // A burrito in both hands, with big bites, and a happy little dance.
    burrito: [10.4, t => {
      const B = [2.9, 4.3, 5.7, 7.1], o = rest(), show = pocket(o, t, 10.4, 1, [16, 8, 48]), two = on(t, 1.6, 8.6, .5), joy = on(t, 7.5, 8.7, .3); o.L = mix(DOWN(-1), [2, 18, 46], two); const eat = eating(o, t, B); o.R = mix(o.R, [10, -4, 54], eat); o.L = mix(o.L, [-3, 6, 52], eat); o.hx += sin(t * 9) * 5 * joy; o.tilt += sin(t * 9) * 6 * joy; o.shut = max(o.shut, joy); o.eL = [-1, .5, -.1];
      const n = min(3, B.filter(b => b <= t).length); if (show) o.props = [['i-burrito' + n, 'R', [-9, -5, 6], [22 * eat - 8, 0, 14 - 8 * eat], 1]]; return o;
    }],
    // Three pictures with the phone held far out: a smile, a peace sign, and a wink with the tongue almost out.
    selfie: [9.8, t => {
      const S = [3.2, 5.1, 7], o = rest(), show = pocket(o, t, 9.8, 1, [66, -26, 48]), up = on(t, 1.4, 8.4, .5), n = S.filter(s => s < t - .3).length, two = on(t, 3.9, 5.7, .4), three = on(t, 6, 7.6, .4); o.reach = 1 + .5 * up; o.tilt += up * (n === 0 ? 7 : n === 1 ? -8 : 10) * sin(min(1, up) * PI / 2); o.turn += up * 20; o.nod -= up * 5; o.hx += up * -4; o.lean -= up * 3; o.hy = 1;
      o.L = mix(DOWN(-1), [-38, -26, 32], two); o.L = mix(o.L, [-31, 30, 20], three); o.eL = [-1, .6, 0]; o.open = three * .6 + on(t, 2.4, 3.7, .3) * .25; if (show) { o.props = [['i-selfie', 'R', [-3, -14, 4], [6, 200, -8], 1]]; const f = S.reduce((v, s) => max(v, 1 - min(1, abs(t - s) / .09)), 0); if (f > 0) o.props.push(['i-flash', 'R', [-6, -28, -2], [0, 0, 0], .5 + f * 1.3, .75 * f]); } return o;
    }],
    // A folding chair from behind the back: opened, sat on, legs crossed for a while, and folded up again.
    chair: [14, t => {
      const T = 14, o = rest(), r = min(t, T - t), out = key(r, [[.65, 0], [1.4, 1]]), set = key(r, [[1.5, 0], [2.2, 1]]), open = key(r, [[2.1, 0], [2.7, 1]]), sit = key(r, [[2.8, 0], [3.5, 1]]), lean = on(t, 4.2, 10, .7), kick = sin(t * 2.6) * lean, d = on(r, .1, 1.3, .5);
      const at = mix([24, 57, -27], [58, 26, 26], out), H = mix(mix([49, 50, 0], at, key(r, [[0, 0], [.6, 1]])), [44, 50, -18], set); o.R = mix(H, [49, 50, 0], open); o.tw = -d * 12 - set * (1 - open) * 26; o.turn = d * 14 + set * (1 - open) * 34; o.hy = 1 + sit * 25; o.hz = -sit * 17 - d; o.pitch = key(r, [[2.7, 0], [3, 18], [3.5, 0]]) - lean * 7; o.nod = -lean * 3; o.yaw = 26 * sit;
      o.lf = mix([-18, 0, 0], [-15, 0, 20], sit); o.rf = mix(mix([18, 0, 0], [15, 0, 20], sit), [3, 27 + kick * 4, 36], lean); o.ra = -14 * lean; o.kL = [-.3, -.2, 1]; o.kR = [.3 - lean * .5, -.4, 1]; const rests = sit * (1 - lean); o.L = mix(DOWN(-1), [-22, 50, 34], rests); o.R = mix(o.R, [22, 50, 34], rests); both(o, m => mix(m < 0 ? o.L : o.R, [m * 46, -36, -14], lean)); o.eL = [-1, .1 - lean * .8, -.2]; o.eR = [1, .1 - lean * .8, -.2]; o.reach = 1 + .42 * lean; o.shut = on(t, 6, 9.4, .6);
      if (r > .6) { const from = [[27, 118, -30], [58, 88, 22]], p = mix(mix(from[0], from[1], out), [0, 38, -17], set), z = -4 * out * (1 - set); o.props = [['i-chairA', 'B', p, [16 * open, -40 * (1 - set) * out, z], 1], ['i-chairB', 'B', p, [-30 * open, -40 * (1 - set) * out, z], 1], ['i-chairC', 'B', p, [-4 + 90 * open, -40 * (1 - set) * out, z], 1]]; } return o;
    }],
    // Blows on the coffee, and two careful sips.
    coffee: [8.6, t => {
      const o = rest(), show = pocket(o, t, 8.6, 1, [18, 12, 48]), sip = max(on(t, 3.5, 4.7, .4), on(t, 5.3, 6.5, .4)), blow = on(t, 2, 3.2, .3), ah = on(t, 6.4, 7.1, .25), two = on(t, 1.6, 7.1, .5); o.L = mix(DOWN(-1), [-4, 14, 47], two); o.R = mix(o.R, [15, -20, 61], sip); o.L = mix(o.L, [-13, -20, 61], sip); o.yaw = 26 * sip; o.nod += blow * 9 - sip * 7 - ah * 4; o.open = blow * .22 + ah * .5; o.shut = max(sip, ah); o.eL = [-1, .6, 0]; o.eR = [1, .6, 0]; o.reach = 1.06 + .16 * sip; if (show) { o.props = [['coffee', 'R', [-12 - 2 * sip, 3, 0], [42 * sip, 0, 0], .62]]; for (let i = 0; i < 3; i++) { const u = loop(t * .5 + i / 3, 1); o.props.push(['i-bubble', 'R', [-13 + sin(t * 2 + i * 2) * 5 * u, 30 + u * 34, 6], [0, 0, 0], .2 + u * .35, .3 * (1 - u) * (1 - sip)]); } } return o;
    }],
    // Popcorn: a few handfuls, then one high up in the air and caught with the mouth.
    popcorn: [10, t => {
      const o = rest(), show = pocket(o, t, 10, -1, [-20, 24, 44]), B = [2.8, 3.9, 5], eat = eating(o, t, B, -1), dip = B.reduce((v, b) => max(v, on(t, b - 1, b - .3, .3)), 0), th = on(t, 5.8, 6.6, .3), u = (t - 6.2) / 1.1, wait = on(t, 6.1, 7.5, .3), w = on(t, 1.6, 6.9, .4); o.R = mix(DOWN(1), [22, 20, 42], w); o.R = mix(o.R, [-14, 9, 48], max(dip, on(t, 5.4, 6, .25))); o.R = mix(o.R, [10, -13, 52], eat); o.R = mix(o.R, [30, 0, 48], th); o.nod -= wait * 20; o.open = max(o.open, wait * .8); o.eR = [1, .6, 0]; o.hx += wait * sin(t * 9) * 2;
      if (show) { o.props = [['i-tub', 'L', [6, -4, 6], [0, 0, 4], .92]]; if (u > 0 && u < 1) o.props.push(['i-corn', 'B', [28 - 27 * u, 128 + 210 * u * (1 - u) + 34 * u, 48 - 6 * u], [t * 400, 0, 0], 1.2]); if (eat > .1 && B.some(b => t > b - .6 && t < b)) o.props.push(['i-corn', 'R', [-5, -5, 5], [0, 0, 0], 1.1]); } return o;
    }],
    // A yo-yo: down and up, down and up, and then it sleeps at the end of its string.
    yoyo: [8.8, t => {
      const o = rest(), show = pocket(o, t, 8.8, 1, [40, 10, 40]), u = t - 1.9, go = u > 0 && t < 7, long = t > 4.7 && t < 6.7, d = !go ? 0 : long ? key(t, [[4.7, 0], [5.1, 1], [6.3, 1], [6.7, 0]]) : t < 4.7 ? abs(sin(u * PI / 1.4)) ** .8 : 0, y = d * 66; o.R = add(o.R, [0, go ? -6 + d * 11 : 0, 0]); o.eR = [1, .5, -.2]; o.nod += d * 11 + 3; o.hy += d * 2; o.L = mix(DOWN(-1), [-52, 40, 4], on(t, 1.6, 7, .4)); o.turn += on(t, 1.6, 7, .4) * 12;
      if (show) { const s = long ? sin((t - 5.1) * 5) * 9 * d : 0; o.props = [['i-yo', 'R', [s, -13 - y, 6], [0, 24, t * 900], .9]]; if (y > 2) o.props.push(['i-cord', 'R', [0, -4, 6], [0, 0, -s * .8], [1, (y + 6) / 100, 1]]); } return o;
    }],
    // Reads, turns a page, and laughs about it.
    book: [10.6, t => {
      const o = rest(), T = 10.6, show = pocket(o, t, T, 1, [36, 24, 44]), w = on(t, 1.7, 8.7, .6), pg = [4.3, 5.7].map(a => key(t, [[a, 0], [a + .6, 1]])), flip = pg.reduce((v, u) => max(v, sin(u * PI)), 0), ha = on(t, 6.7, 8.2, .3), scan = sin(t * 3.4) * w * (1 - ha);
      o.L = mix(DOWN(-1), [-36, 24, 44], w); o.L = mix(o.L, [-14, 0, 50], flip * .8); for (const h of [o.L, o.R]) h[1] += ha * sin(t * 22); o.nod += w * 14 - ha * 14; o.tilt += scan * 3; o.open = ha * (.5 + .2 * sin(t * 22)); o.shut = ha; o.hy += ha * abs(sin(t * 11)) * 3; o.eL = [-1, .6, -.2]; o.eR = [1, .6, -.2]; o.reach = 1.06;
      // Closed, both covers lie on each other; opened, they stand like a flat V around the pages.
      if (show) { const r = min(t, T - t), z = .5 + .5 * key(r, [[1.2, 0], [1.8, 1]]), p = [-35 * z, 3, 5], V = 14 * w; o.props = [['i-readR', 'R', p, [16 * w, V, 0], z], ['i-readL', 'R', p, [16 * w, -V - 176 * (1 - w), 0], z]]; for (const u of pg) if (u > .02 && u < .98) o.props.push(['i-page', 'R', [p[0], p[1] + 9 * sin(u * PI), p[2] - 4], [16, V + (180 - 2 * V) * u, 0], 1]); } return o;
    }],
    // A basketball: a few bounces, and then it spins on one finger.
    basketball: [10, t => {
      const o = rest(), T = 10, r = min(t, T - t), show = pocket(o, t, T, 1, [44, 26, 34]), P = .62, bo = t > 2 && t < 2 + P * 4, u = loop(t - 2, P) / P, h = bo ? abs(1 - 2 * u) ** 1.6 : 1, up = on(t, 4.9, 8, .5); o.R = add(o.R, [0, bo ? (1 - h) * 13 - 4 : 0, 0]); o.R = mix(o.R, [58, -30, 24], up); o.reach = 1 + up * .1; o.eR = [1, .5, 0]; o.hy += bo ? 6 + (1 - h) * 4 : 0; o.pitch += bo ? 6 : 0; o.nod += bo ? 8 : -up * 7; o.turn += up * 13 + (bo ? 8 : 0); o.tilt -= up * 5; o.L = mix(DOWN(-1), [-50, 20, 30], on(t, 1.8, 4.7, .3)); o.L = mix(o.L, [-46, 40, 14], up); o.fR = up > .6 ? 1 : 0; o.hx += up * sin(t * 4) * 3; o.lf = [-22, 0, 4]; o.rf = [22, 0, -4];
      if (show) { const low = 252; o.props = bo ? [['i-ball', 'B', [48, 18 + h * 74, 34], [t * 200, 0, 0], 1]] : [['i-ball', 'R', mix([0, 18, 4], [0, 28, 3], up), [12, up > .3 ? t * 900 : 0, 0], (r < 1.3 ? .55 + .45 * key(r, [[.8, 0], [1.3, 1]]) : 1)]]; } return o;
    }],
    // A little cloud with rain, only for this one. Good that there is an umbrella.
    umbrella: [11, t => {
      const o = rest(), T = 11, rain = on(t, .6, 8.6, .8), wet = on(t, .9, 2.4, .3), show = t > 2.2 && t < 9.9, up = on(t, 2.7, 9.3, .5), palm = on(t, 5, 6.8, .4) + on(t, 8.3, 9.3, .3), dig = on(t, 1.7, 2.9, .4) + on(t, 9.2, 10.6, .4); o.R = mix(mix(DOWN(1), [24, 57, -27], dig), [50, 12, 46], up); o.L = mix(DOWN(-1), [-60, 10, 36], palm); o.nod = -wet * 16 - palm * 7; o.hy = 1 + wet * 3 + up * 12; o.x = -9 * up; o.tilt = -palm * 6; o.turn = -palm * 16 + dig * 14; o.tw = -dig * 12; o.shut = wet * .5; o.eL = [-1, .6, 0]; o.eR = [1, .6, -.1]; both(o, m => mix(m < 0 ? o.L : o.R, [m * 40, -58, 16], wet * (1 - dig))); o.reach = 1 + .4 * wet;
      o.props = rain > .02 ? [['i-puff', 'B', [0, 274, -8], [0, 0, 0], rain]] : []; if (rain > .6) for (let i = 0; i < 26; i++) { const u = loop(t * 1.4 + i * .37, 1), x = (i * 23 % 101) - 50, z = (i * 17 % 75) - 10, roof = up > .5 && x > -40 ? 236 : 6, y = 262 - u * 256; if (y > roof) o.props.push(['i-drop', 'B', [x, y, z], [0, 0, 0], 1.3]); }
      if (show) o.props.push(['i-brolly', 'R', [0, 0, 2], [4 * up, 0, -9 * up], [.16 + .84 * up, .5 + .5 * up, .16 + .84 * up]]); return o;
    }],
    // Pulls out a spyglass and looks for land, on this side and on that side.
    spyglass: [9.6, t => {
      const o = rest(), show = pocket(o, t, 9.6, 1, [24, 0, 48]), look = on(t, 2, 7.6, .5), pull = key(t, [[2.2, 0], [2.7, 1], [7, 1], [7.4, 0]]), side = key(t, [[2.8, 0], [3.4, -1], [4.5, -1], [5.4, 1], [6.5, 1], [7, 0]]), see = on(t, 5.6, 6.6, .25); o.R = mix(o.R, [30, -43, 60], look); o.L = mix(DOWN(-1), [-48, 24, 6], look); o.reach = 1 + .3 * look; o.yaw = side * 42; o.nod += -look * 2 + sin(t * 2) * look; o.hy += see * abs(sin(t * 12)) * 5; o.open = see * .6; o.eR = [1, .5, 0]; o.eL = [-1, .6, 0];
      if (show) { const q = look > .4 ? 1 : look / .4, a = [90 * q, 0, 0], p = [-7, 5 * look - 6 * (1 - look), 8]; o.props = [['i-glass', 'R', p, a, 1], ['i-glass2', 'R', [p[0], p[1], p[2] - (1 - pull) * 13 * q], a, 1]]; } return o;
    }],
    // Soap bubbles: dips the wand and blows, twice.
    bubbles: [9.8, t => {
      const o = rest(), T = 9.8, show = pocket(o, t, T, 1, [28, 14, 44]), w = on(t, .8, 8.3, .6), dip = on(t, 1.6, 2.5, .3) + on(t, 4.5, 5.4, .3), blow = on(t, 2.6, 4.3, .35) + on(t, 5.5, 7.2, .35); o.L = key(t, [[0, DOWN(-1)], [.6, [-24, 57, -27]], [.95, [-24, 57, -27]], [1.6, [-20, 24, 44]], [T - 1.75, [-20, 24, 44]], [T - .9, [-24, 57, -27]], [T - .6, [-24, 57, -27]], [T, DOWN(-1)]]); o.R = mix(o.R, [-12, -8, 48], dip); o.R = mix(o.R, [14, 0, 60], blow); o.nod += dip * 9 - blow * 2; o.pitch += blow * 5; o.open = blow * .28; o.eR = [1, .6, 0]; o.eL = [-1, .5, 0]; o.reach = 1 + .15 * blow;
      if (show) { o.props = [['i-soap', 'L', [5, -2, 5], [0, 0, 0], .95], ['i-wand', 'R', [-4, -6, 5], [0, 0, 20 + dip * 130], 1]]; for (let i = 0; i < 14; i++) { const s = (i < 7 ? 2.9 : 5.8) + (i % 7) * .19, u = (t - s) / 2.4; if (u > 0 && u < 1) { const a = i * 2.4, k = .35 + (i * 7 % 5) * .14, p = [6 + cos(a) * 46 * u + sin(t * 2 + i) * 4, 166 + u * (54 + i % 3 * 18), 58 + sin(a) * 18 * u]; o.props.push(['i-bubble', 'B', p, [0, 0, 0], k * min(1, u * 6), .42 * min(1, (1 - u) * 5)], ['i-shine', 'B', [p[0] - 3.6 * k, p[1] + 4 * k, p[2] + 8 * k], [0, 0, 0], k * 1.1, .9 * min(1, (1 - u) * 5)]); } } } return o;
    }],
    // Juggles three balls.
    juggle: [9, t => {
      const o = rest(), T = 9, a = pocket(o, t, T, 1, [25, 22, 44]), q = rest(); pocket(q, t, T, -1, [-25, 22, 44]); o.L = q.L; o.turn = o.tw = 0; const P = 1.2, go = t > 2 && t < 2 + P * 4, v = t - 2; o.nod = go ? -8 : 0; o.hy = 2; o.eL = [-1, .5, -.2]; o.eR = [1, .5, -.2];
      // Every ball crosses from one hand to the other, a third of the way behind the one before it.
      const at = i => { const u = loop(v / P + i / 3, 1), hop = u * 2, m = hop < 1 ? 1 : -1, w = loop(hop, 1); return w < .72 ? [m * mix(21, -29, w / .72), 118 + 252 * (w / .72) * (1 - w / .72), 48] : [-m * mix(29, 21, (w - .72) / .28), 118 - sin((w - .72) / .28 * PI) * 9, 48]; };
      if (go) both(o, m => [m * (25 + 4 * cos(v / P * TAU * 2)), 24 + 6 * sin(v / P * TAU * 2 + (m > 0 ? 0 : PI)), 44]); o.tilt = go ? sin(v / P * TAU) * 3 : 0;
      if (a) o.props = ['i-red', 'i-blue', 'i-gold'].map((n, i) => { const h = i === 1 ? ['L', [2, -10, 4]] : ['R', i ? [7, -9, 6] : [-7, -9, 2]]; return go ? [n, 'B', at(i), [0, 0, 0], 1] : [n, h[0], h[1], [0, 0, 0], .92]; }); return o;
    }],
    // Two dumbbells, one arm after the other.
    dumbbell: [9.2, t => {
      const o = rest(), T = 9.2, show = pocket(o, t, T, 1, [46, 42, 20]), q = rest(); pocket(q, t, T, -1, [-46, 42, 20]); o.L = q.L; o.turn = o.tw = 0; const c = m => t > 2 && t < 7.2 ? max(0, sin((t - 2) / 1.3 * PI) * m) ** .8 : 0, a = c(1), b = c(-1); o.R = mix(o.R, [37, -8, 32], a); o.L = mix(o.L, [-37, -8, 32], b); o.eR = [1, 1, -.4]; o.eL = [-1, 1, -.4]; o.lean = (b - a) * 4; o.turn = (a - b) * 14; o.nod = max(a, b) * 6; o.shut = max(a, b) * .7; o.open = max(a, b) * .2; o.hy = 3; o.lf = [-23, 0, 0]; o.rf = [23, 0, 0]; if (show) o.props = [['i-bell', 'R', [0, 3, 3], [0, 14, -8 * a], .95], ['i-bell', 'L', [0, 3, 3], [0, -14, 8 * b], .95]]; return o;
    }],
  };
  function add(a, b) { return a.map((v, i) => v + b[i]); }
  Object.assign(EXTRA, LIST);
  Object.assign(CUES, {
    taco: [[.7, 'pocket'], ...[2.9, 4.2, 5.5, 6.8].flatMap(b => [[b - .03, 'crunch'], [b + .4, 'chew'], [b + .75, 'chew']]), [8.2, 'yum']],
    soda: [[.7, 'pocket'], [2.25, 'fizz'], [3.35, 'gulp'], [3.7, 'gulp'], [4.75, 'gulp'], [5.1, 'gulp'], [6.05, 'gulp'], [7.15, 'burp'], [8.4, 'pocket']], apple: [[.7, 'pocket'], ...[3.6, 4.9, 6.2, 7.4].flatMap(b => [[b - .03, 'crunch'], [b + .4, 'chew'], [b + .75, 'chew']]), [8.3, 'whoosh']],
    burrito: [[.7, 'pocket'], ...[2.9, 4.3, 5.7, 7.1].flatMap(b => [[b + .1, 'chew'], [b + .45, 'chew'], [b + .8, 'chew']]), [7.7, 'yum'], [9.4, 'pocket']], selfie: [[.7, 'pocket'], [3.12, 'snap'], [5.02, 'snap'], [6.92, 'snap'], [8.8, 'pocket']], chair: [[.8, 'whoosh'], [2.4, 'clack'], [3.4, 'pat'], [11.3, 'clack'], [13, 'whoosh']],
    coffee: [[.7, 'pocket'], [3.8, 'gulp'], [5.6, 'gulp'], [6.5, 'yum']], popcorn: [[.7, 'pocket'], ...[2.8, 3.9, 5].flatMap(b => [[b, 'crunch'], [b + .4, 'chew']]), [6.2, 'pop'], [7.3, 'crunch'], [7.6, 'chew']], yoyo: [[.7, 'pocket'], [2, 'whoosh'], [3.4, 'whoosh'], [4.8, 'whoosh'], [6.6, 'tap']],
    book: [[.7, 'pocket'], [4.35, 'itch'], [5.75, 'itch'], [6.8, 'yum'], [9.6, 'pocket']], basketball: [[.7, 'pocket'], ...[0, 1, 2, 3].map(i => [2.31 + i * .62, 'bounce']), [5.3, 'whoosh']], umbrella: [[1.2, 'splash'], [3, 'pop'], [9.3, 'pocket']], spyglass: [[.7, 'pocket'], [2.3, 'clack'], [7.1, 'clack']],
    bubbles: [[.7, 'pocket'], [2.9, 'bubble'], [3.4, 'bubble'], [5.8, 'bubble'], [6.3, 'bubble']], juggle: [[.7, 'pocket'], ...Array.from({ length: 12 }, (_, i) => [2.1 + i * .4, 'tap'])], dumbbell: [[.7, 'pocket'], [7.9, 'pat']],
  });
  for (const k of ['yawn', 'itchHead', 'itchArm', 'phone', ...Object.keys(LIST)]) { const [T, pose] = EXTRA[k]; EM['i_' + k] = t => pose(loop(t, T + .7)); POSTER['i_' + k] = { yawn: 2.2, itchHead: 1.8, itchArm: 1.6, phone: 4, taco: 2.3, soda: 3.5, apple: 2.6, burrito: 2.3, selfie: 4.7, chair: 6, coffee: 2.6, popcorn: 6.6, yoyo: 2.5, book: 3.6, basketball: 6.4, umbrella: 5.8, spyglass: 4, bubbles: 3.9, juggle: 3.1, dumbbell: 2.6 }[k]; }
  // Petting is only there for players with a pet, and the picture of it needs none: a hand that strokes to the side.
  EM.i_pet = t => { const o = EM.idle(t), w = sin(t * 5); o.R = [64 + w * 8, 34, 26]; o.eR = [1, .2, -.2]; o.turn = 24; o.tilt = 5; o.nod = 10; o.hy = 6; o.lean = 7; o.shut = .4; return o; }; POSTER.i_pet = .3;

  /* ---------- Props for the harder victory animations ---------- */
  const dress = (name, props) => { const old = EM[name]; EM[name] = t => { const o = old(t); o.props = props(o, t); return o; }; };
  dress('surf', (o, t) => { const a = sin(t / 2.6 * TAU); return [['i-board', 'B', [o.hx * .3, 4, 0], [90, 0, a * 5], 1], ['i-wave', 'B', [sin(t * 1.3) * 5, -7, 26], [0, 0, a * 5], [1, .8 + a * .15, .8]], ['i-wave', 'B', [-sin(t * 1.6) * 6, -5, -24], [0, 0, a * 4], [1.05, .9 - a * .15, .8]]]; });
  dress('lift', (o, t) => { const u = loop(t, 6), held = u > .72 && u < 4.9, y = 281 - 206; return held ? [['i-barbell', 'M', [0, 2, 3], [0, 0, 0], 1]] : [['i-barbell', 'B', [0, 25, 38], [0, 0, 0], 1]]; });
  dress('lasso', (o, t) => {
    const u = loop(t, 5.2), up = on(u, .2, 3.25, .3), th = key(u, [[3.05, 0], [3.45, 1], [3.8, 1], [4.7, 0]]), out = []; if (up > .05 && u < 3.1) out.push(['i-loop', 'R', [cos(t * 9.5) * 7, 40, sin(t * 9.5) * 7], [10 * sin(t * 9.5), 0, 10 * cos(t * 9.5)], .4 + .75 * up], ['i-twine', 'R', [0, 3, 0], [0, 0, 180], [1, .38, 1]]);
    else if (u >= 3.1 && u < 4.75) out.push(['i-loop', 'R', [0, 2, 14 + 70 * th], [18, 0, 0], .5 + .4 * th], ['i-twine', 'R', [0, 0, 0], [-90 + 14 * th, 0, 0], [1, (10 + 42 * th) / 100, 1]]); if (up > .3 || u >= 3.1 && u < 4.9) out.push(['i-twine', 'R', [0, 2, 0], [0, 0, 10 + sin(t * 5) * 6], [1, .42, 1]]); return out;
  });
  dress('rain', (o, t) => {
    const n = Math.floor(t / 3.36) % 2 ? -1 : 1, d = on(loop(t, 3.36), .1, 3.2, .3), out = d > .1 ? [['i-bills', n > 0 ? 'L' : 'R', [n * 3, -9, 5], [0, 0, 0], .95 * d]] : [];
    for (let i = 0; i < 7; i++) { const s = i * .42, u = loop(t - s, 2.94) / 1.9; if (u > 0 && u < 1) { const m = Math.floor((t - u * 1.9) / 3.36) % 2 ? -1 : 1; out.push(['i-bill', 'B', [m * (18 + u * 62) + sin(t * 3 + i) * 8, 128 + 120 * u - 230 * u * u, 48 + 22 * u], [t * 160 + i * 50, i * 70, sin(t * 4 + i) * 40], min(1, u * 7)]); } } return out;
  });
  dress('magic', (o, t) => {
    const u = loop(t, 5), a = key(u, [[.3, 0], [1.6, 1], [3.1, 1.15], [3.3, 0]]), out = []; if (a > .03) { const c = [(o.L[0] + o.R[0]) / 2, 131 - (o.L[1] + o.R[1]) / 2, 47]; out.push(['i-orb', 'B', c, [0, 0, 0], a * (.95 + .08 * sin(t * 13))], ['i-glow', 'B', c, [0, 0, 0], a * (1.5 + .15 * sin(t * 9)), .3]); for (let i = 0; i < 5; i++) { const w = t * 4 + i * 1.257; out.push(['i-spark', 'B', [c[0] + cos(w) * 21 * a, c[1] + sin(w * 1.3) * 15 * a, c[2] + sin(w) * 12], [0, 0, t * 200], .6 * a]); } }
    const v = (u - 3.2) / 1.6; if (v > 0 && v < 1) for (let i = 0; i < 16; i++) { const w = i / 16 * TAU + (i % 2) * .2, r = (30 + i % 3 * 22) * (1 - (1 - v) ** 2) * 1.5; out.push(['i-spark', 'B', [cos(w) * r, 168 + sin(w) * r - v * v * 40, 34], [0, 0, t * 300 + i * 40], 1.5 * (1 - v)]); } return out;
  });
  dress('thunder', (o, t) => {
    const T = 3.3, u = loop(t, T), m = loop(t, T * 2) < T ? 1 : -1, h = m > 0 ? 'R' : 'L', q = key(u, [[.4, 0], [.9, 1]]), v = (u - 1.98) / .55; if (u > .4 && v <= 0) return [['i-bolt', h, [m * 5, 14, 18], [0, 0, m * -12], q * (.9 + .06 * sin(t * 50))]]; if (v > 0 && v < 1) { const s = 1 + v * .7; return [['i-bolt', 'B', [m * (4 + v * 30), 120 - v * 84, 78 + v * 70], [70, 0, m * 14], s]]; } if (v >= 1 && v < 1.7) return Array.from({ length: 8 }, (_, i) => { const w = i / 8 * TAU, r = 12 + (v - 1) * 70; return ['i-spark', 'B', [m * 36 + cos(w) * r, 16 + abs(sin(w)) * r * .7, 100], [0, 0, i * 40], 1.7 * (1.7 - v)]; }); return [];
  });
  dress('row', (o, t) => { const u = loop(t, 1.9), d = key(u, [[0, 0], [.75, 1], [1.05, 1], [1.9, 0]]), dip = u < .9 ? 1 : 0, s = 18 - d * 36, w = sin(t * 1.65); return [['i-boat', 'B', [0, 55, 6], [w * 2, 0, w * 2], [1.2, 1, 1.42]], ['i-oar', 'L', [0, 0, 0], [s, 0, 62 - dip * 9], .9], ['i-oar', 'R', [0, 0, 0], [s, 0, -62 + dip * 9], .9], ['i-wave', 'B', [w * 6, 2, 56], [0, 0, 0], [.9, .7, .7]], ['i-wave', 'B', [-w * 6, -5, -48], [0, 0, 0], [.95, .8, .7]]]; });

  /* ---------- Which ones a player has on ---------- */
  const FIRST = ['yawn', 'itchHead', 'itchArm', 'phone', 'pet', 'apple', 'selfie', 'chair'], MAX = 10;
  const start = pet => pet ? ['yawn', 'phone', 'apple', 'selfie', 'chair', 'pet'] : ['yawn', 'itchHead', 'phone', 'apple', 'selfie', 'chair'];
  const picked = av => Array.isArray(av?.idles) ? av.idles.filter(k => EM['i_' + k]).slice(0, MAX) : start(!!av?.extra);
  const of = (av, pet = !!av?.extra) => { const l = picked(av); return pet ? l : l.filter(k => k !== 'pet'); };
  // Puts more of them on the list: [seconds, pose, the moment shown when motion is off, sounds]. See js/moves.js.
  const join = more => { for (const k in more) { const [T, pose, still, cues] = more[k]; EXTRA[k] = LIST[k] = [T, pose]; CUES[k] = cues; EM['i_' + k] = t => pose(loop(t, T + .7)); POSTER['i_' + k] = still; } };
  return { LIST, FIRST, MAX, join, tools: { on, pocket, eating, DOWN, add }, of, picked, flat: k => ['yawn', 'itchHead', 'itchArm', 'phone'].includes(k) }; // flat: also works where nothing can be drawn in 3D
})();
