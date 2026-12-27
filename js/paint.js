// Draws the world map in two layers: the land, a finished picture the browser only has to move and stretch, and on top of it one canvas
// with landmarks, boats, planes and clouds. Every drawing is turned into a picture once, so a new frame only has to put pictures in place.
'use strict';
const Paint = {
  items: [], imgs: new Map(), lit: null, q: 1, pace: 16, dirty: true, land: null, tile: null, ufo: null,
  // what: { n, x, y, w, h, mv, layer, foot } with x and y the top left corner. layer: 0 in the sea, 1 on land, 2 in the air
  build() {
    const fitIn = (n, x1, y1, x2, y2) => { const [w0, h0] = ART[n], vw = w0 + 8, vh = h0 + 12, k = Math.min((x2 - x1) / vw, (y2 - y1) / vh), w = vw * k, h = vh * k; return { x: (x1 + x2 - w) / 2, y: (y1 + y2 - h) / 2, w, h, line: 2.5 }; };
    const add = (n, art, box, mv, layer, more) => { const i = this.items.length; this.items.push({ n, art, ...box, mv, layer, d: i * 1.37 % 9, t: 3 + i * .73 % 2.5, dir: 1, face: 1, off: 0, a: 1, ...more }); };
    const atSea = new Set(['iceberg', 'iceberg2', 'iceberg3', 'sailboat', 'isle', 'lighthouse', 'moai', 'ship', 'ship2', 'atoll', 'seastack', 'volcisle', 'buoy']), look = n => LOOKS[n] || n;
    for (const [n, x, y] of MORE) { const s = SPRITES[n]; add(n, look(n), fitIn(look(n), x, y, x + s[2] - s[0], y + s[3] - s[1]), s[4], 0); }
    for (const n in SPRITES) if (atSea.has(n)) add(n, look(n), fitIn(look(n), ...SPRITES[n]), SPRITES[n][4], 0);
    for (const [n, x, y, h] of SCENERY) { const [w0, h0] = ART[n], k = h / h0; add(n, n, { x: x - w0 * k / 2 - 4 * k, y: y - h - 8 * k, w: (w0 + 8) * k, h: (h0 + 12) * k, line: Math.round(3.4 / k) / 2 }, 'still', 1, { plant: 1, foot: [x + 3, y - 1, w0 * k * .5, 3 + h * .05] }); }
    for (const n in SPRITES) if (!atSea.has(n) && !SPRITES[n][4].startsWith('fly')) add(n, look(n), fitIn(look(n), ...SPRITES[n]), SPRITES[n][4], 1);
    // Planes: from, by way of and to, with how far the nose points up or down. They start and end behind the clouds.
    for (const n of ['plane', 'plane2']) { const s = SPRITES[n], b = fitIn(n, 0, 0, s[2] - s[0], s[3] - s[1]); add(n, n, b, 'fly', 2, n === 'plane' ? { p: .1, secs: 34, way: [[0, 900, -14], [950, 420, -10], [1, 60, -6]], hang: [1385, 163, -4], face: 1 } : { p: .43, secs: 47, way: [[1, 820, 6], [950, 570, 6], [0, 320, 6]], hang: [670, 1080, 3], face: 1 }); }
    const r = seeded('sea'); this.waves = [...Array(40)].map(() => [r() * 2100 - 100, r() * 2900 - 900, r() * 6]);
    this.puffs = [34, 34].map((n, k) => { const q = seeded('puffs' + k); return [...Array(n)].map((_, i) => ({ u: (i + .3 * q()) / n, r: .92 + q() * .36, a: q() * 7, b: q() * 7, s: .5 + q() * .5 })); });
    const q = seeded('curls'); this.curls = [...Array(80)].map((_, i) => ({ u: (i * .618) % 1, d: .5 + q() * 6.5, r: 15 + q() * 17, a: q() * 7 })); this.curl = new Path2D('M0 0Q1-1 2 .2Q1-.8 0 0Z M0 0q1-1 2 .2q-1-.65-2-.2z');
    this.shape = Object.fromEntries(Object.entries(LAND).map(([k, d]) => [k, new Path2D(d)]));
    this.el = $('#view'); this.g = this.el.getContext('2d');
    document.fonts?.addEventListener?.('loadingdone', () => this.names());
    this.ready = Promise.all([...new Set(this.items.map(i => i.art + ',' + i.line)), 'ufo,2.5'].map(k => this.load(k))).then(() => { this.dirty = true; });
    const loop = now => { requestAnimationFrame(loop); this.tick(now); }; requestAnimationFrame(loop);
  },
  load(key) {
    const [n, line] = key.split(','), [w, h] = ART[n], im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(artSvg(n).replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w + 8}" height="${h + 12}" `).replace('stroke-width="2.5"', `stroke-width="${line}"`));
    return im.decode().catch(() => { }).then(() => { if (im.width) this.imgs.set(key, im); });
  },
  // The names of the oceans are drawings too.
  names() {
    this.items = this.items.filter(i => i.layer !== 1.5); if (!document.fonts) return; const g = this.pen ||= document.createElement('canvas').getContext('2d'), font = '600 34px Fredoka,"Noto Sans",system-ui,sans-serif'; g.font = font;
    for (const [k, x, y, deg] of [['arctic', 1722, 212, 12], ['atlantic', 635, 720, 62], ['pacific', 1735, 690, 62], ['pacific', 205, 800, 62], ['indian', 1290, 880, 14]]) {
      let l = [t(k)]; if (g.measureText(l[0]).width > 330 && l[0].includes(' ')) { const s = l[0].split(' '), c = Math.ceil(s.length / 2); l = [s.slice(0, c).join(' '), s.slice(c).join(' ')]; }
      const w = Math.max(...l.map(s => g.measureText(s).width)) + 12, h = l.length * 36 + 14; this.items.push({ n: k, words: l, font, deg, x: x - w / 2, y: y - h / 2, w, h, layer: 1.5, mv: 'text', a: 1 });
    }
    this.dirty = true;
  },
  /* ---------- Turning drawings into pictures ---------- */
  // A timed bonus gets an outline that follows its shape: a yellow edge with a thin dark one around it.
  rim(g, im, it, s) {
    const m = 14, c = document.createElement('canvas'), q = c.getContext('2d'); c.width = Math.ceil((it.w + m * 2) * s); c.height = Math.ceil((it.h + m * 2) * s);
    const shape = color => { q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, c.width, c.height); q.drawImage(im, m * s, m * s, it.w * s, it.h * s); q.globalCompositeOperation = 'source-in'; q.fillStyle = color; q.fillRect(0, 0, c.width, c.height); };
    const r = Math.min(8, Math.max(3.5, Math.min(it.w, it.h) * .075)); for (const [color, d] of [['#7a4b00', r * 1.3], ['#ffd800', r]]) { shape(color); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; for (const k of [d, d * .5]) g.drawImage(c, it.x - m + Math.cos(a) * k, it.y - m + Math.sin(a) * k, it.w + m * 2, it.h + m * 2); } }
  },
  // One drawing at s pixels per map unit, with its shadow, or with its outline.
  bake(it, s) {
    s = Math.min(s, 1400 / Math.max(it.w, it.h)); const f = it.foot, m = it.hot ? 16 : 1.5, x = Math.min(it.x - m, f ? f[0] - f[2] - 1 : 1e9), y = it.y - m, x2 = Math.max(it.x + it.w + m, f ? f[0] + f[2] + 1 : -1e9), y2 = Math.max(it.y + it.h + m, f ? f[1] + f[3] + 1 : -1e9), c = document.createElement('canvas'); c.width = Math.ceil((x2 - x) * s); c.height = Math.ceil((y2 - y) * s);
    const g = c.getContext('2d'); g.scale(s, s); g.translate(-x, -y);
    if (it.words) { g.font = it.font; g.fillStyle = '#ffffffb8'; g.textAlign = 'center'; g.textBaseline = 'middle'; it.words.forEach((l, i) => g.fillText(l, it.x + it.w / 2, it.y + it.h / 2 + (i - (it.words.length - 1) / 2) * 36)); }
    else {
      const im = this.imgs.get(it.art + ',' + it.line); if (!im) return null; if (f) { g.fillStyle = '#00000021'; g.beginPath(); g.ellipse(f[0], f[1], f[2], f[3], 0, 0, 7); g.fill(); }
      if (it.hot) this.rim(g, im, it, s); g.drawImage(im, it.x, it.y, it.w, it.h);
    }
    return { c, s, x, y, w: c.width / s, h: c.height / s };
  },
  landAt(s, x1, y1, x2, y2) {
    const cw = Math.ceil((x2 - x1) * s), ch = Math.ceil((y2 - y1) * s), off = window.OffscreenCanvas ? new OffscreenCanvas(cw, ch) : null, c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = (off || c).getContext('2d', { alpha: false }), all = Object.entries(this.shape), oval = (x, y, a, b, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
    g.fillStyle = this.colors().sea; g.fillRect(0, 0, c.width, c.height); g.scale(s, s); g.translate(-x1, -y1); g.lineJoin = 'round'; for (const [f, w] of [['#8feaea', 44], ['#d3fafa', 30]]) { g.strokeStyle = f; g.lineWidth = w; for (const [, p] of all) g.stroke(p); }
    const ink = Math.min(2.4, 5 * this.res / s); g.lineWidth = ink; g.strokeStyle = '#2b2733';
    for (const [x, y, r, k] of ISLETS) { oval(x, y, r + 12, r * .4 + 8, '#d3fafa'); oval(x, y + 4, r, r * .4, LAND_COL[k][1]); oval(x, y, r, r * .4, LAND_COL[k][0]); g.stroke(); }
    for (const [k, p] of all) { g.translate(0, 5); g.fillStyle = LAND_COL[k][1]; g.fill(p); g.translate(0, -5); g.fillStyle = LAND_COL[k][0]; g.fill(p); g.stroke(p); }
    if (off) c.getContext('bitmaprenderer').transferFromImageBitmap(off.transferToImageBitmap()); // a finished picture is cheaper to move than a canvas
    return { c, s, x: x1, y: y1, w: c.width / s, h: c.height / s };
  },
  // Sharp pictures for what can be seen from camera c. Stops after ms milliseconds and says whether it is finished.
  sharpen(c, ms) {
    const t0 = performance.now(), s = c.z * this.full, W = View.w, H = View.h, home = World.home().z * this.full, show = (k, l) => { this[k]?.c.remove(); this[k] = l; l.c.style.cssText = `left:${l.x}px;top:${l.y}px;width:${l.w}px;height:${l.h}px`; k === 'land' ? $('#land').prepend(l.c) : $('#land').append(l.c); }, near = x => Math.abs(x / s - 1) < .02;
    if (!this.land || Math.abs(this.land.s / home - 1) > .02) show('land', this.landAt(home, -40, 60, 1900, 1210));
    if (!near(this.land.s)) {
      const T = this.tile, vw = W / c.z, vh = H / c.z, L = Math.max(-40, c.x - vw / 2), R = Math.min(1900, c.x + vw / 2), U = Math.max(60, c.y - vh / 2), D = Math.min(1210, c.y + vh / 2);
      if (R > L && D > U && !(T && near(T.s) && T.x <= L + .5 && T.y <= U + .5 && T.x + T.w >= R - .5 && T.y + T.h >= D - .5)) { const m = .12; show('tile', this.landAt(s, Math.max(-40, L - vw * m), Math.max(60, U - vh * m), Math.min(1900, R + vw * m), Math.min(1210, D + vh * m))); if (performance.now() - t0 > ms) return false; }
    }
    const L = c.x - W / 2 / c.z - 60, R = c.x + W / 2 / c.z + 60, U = c.y - H / 2 / c.z - 60, D = c.y + H / 2 / c.z + 60, atHome = Math.abs(s / home - 1) < .02;
    for (const it of this.items) {
      if (it.layer < 2 && (it.x > R || it.x + it.w < L || it.y > D || it.y + it.h < U)) continue; const b = atHome ? it.far : it.near; if (b && near(b.s) && b.hot === !!it.hot) continue;
      const n = this.bake(it, s); if (n) { n.hot = !!it.hot; if (n.s < s * .98) n.s = s; it[atHome ? 'far' : 'near'] = n; } if (performance.now() - t0 > ms) return false;
    }
    return true;
  },
  /* ---------- Frames ---------- */
  size() {
    const W = View.w, H = View.h, d = View.k * (devicePixelRatio || 1); this.full = Math.min(d, 2, Math.sqrt(5.5e6 / (W * H))); const res = this.full * (World.moved ? this.q : 1), w = Math.round(W * res), h = Math.round(H * res); this.res = res;
    if (this.el.width !== w || this.el.height !== h) { this.el.width = w; this.el.height = h; }
  },
  get seen() { return !!document.body.dataset.view && !Lesson.on && !Start.playing && (tabNow === 'map' || performance.now() - (this.left || 0) < 700); },
  tick(now) {
    const dt = now - (this.at || now); if (tabNow === 'map') this.left = now; const seen = this.seen, live = seen && animOn(); if (!live && !this.dirty) { this.at = 0; return; }
    const move = World.busy || World.moved; World.sway(live ? dt : 0);
    // A slow device gets a slightly softer picture while the map moves, and fewer pictures per second while nothing else happens.
    if (live && dt > 0 && dt < 120) { this.pace += (dt - this.pace) * .06; if (World.flying && this.pace > 21 && this.q > .5 && now - (this.eased || 0) > 260) { this.q -= .17; this.eased = now; this.pace = 17; } }
    this.at = now; if (!move && !this.dirty && ($('#modal.open') || this.calm) && (this.odd = !this.odd)) return;
    if (!move && dt > 0 && dt < 120) { this.idle = (this.idle || 16) + (dt - (this.idle || 16)) * .03; this.calm = this.idle > (this.calm ? 18 : 22); }
    if (World.moved && !World.busy && now - World.moved > 160) { World.moved = 0; this.dirty = true; }
    this.colors(); this.size(); if (!move && this.imgs.size && !this.sharpen(World.cam, this.land && this.items[0].far ? 6 : 200)) this.dirty = true; else this.dirty = move;
    this.draw(live ? now / 1000 : 3, live ? Math.min(.05, dt / 1000) : 0);
  },
  colors() {
    const th = document.documentElement.dataset.theme; if (th === this.theme && this.col) return this.col; this.theme = th; this.land?.c.remove(); this.tile?.c.remove(); this.land = this.tile = null; const s = getComputedStyle(document.documentElement), v = k => s.getPropertyValue(k).trim(), dark = th === 'dark', hex = c => (c = c.slice(1), c.length < 5 ? [...c].map(x => parseInt(x + x, 16)) : [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)));
    const mix = c => dark ? 'rgb(' + hex(c).map((x, i) => Math.round(x * .62 + [11, 18, 54][i] * .38)) + ')' : c; return this.col = { sea: v('--sea'), c1: mix(v('--c1')), c2: mix(v('--c2')), dark };
  },
  draw(T, dt) {
    const g = this.g, res = this.res, W = View.w, H = View.h, c = World.cam, z = c.z, col = this.col, snap = v => World.flying ? v : Math.round(v * res) / res, ox = snap(W / 2 - c.x * z), oy = snap(H / 2 - c.y * z), hole = World.hole(); this.hole = hole;
    g.setTransform(res, 0, 0, res, 0, 0); g.globalAlpha = 1; g.imageSmoothingQuality = 'low'; g.clearRect(0, 0, W, H);
    // What lies behind the clouds is not drawn, and does not move either.
    const L = (Math.max(0, hole.l) - ox) / z, R = (Math.min(W, hole.r) - ox) / z, U = (Math.max(0, hole.t) - oy) / z, D = (Math.min(H, hole.b) - oy) / z, inView = (x, y, w, h) => x < R && x + w > L && y < D && y + h > U;
    g.globalAlpha = 1; const need = z * res;
    const one = it => {
      this.move(it, T, dt, inView); if (it.hot) { const k = 1 + Math.sin(T * 4.2) * .035; it.pos[3] *= k; it.pos[4] *= k; } const [dx, dy, rot, sx, sy] = it.pos; if (!inView(it.x + dx - 12, it.y + dy - 12, it.w + 24, it.h + 24)) return void (it.show = false); it.show = true;
      const gone = it.aside ? 0 : 1; if (it.a !== gone) { it.a = dt ? clamp(it.a + (gone - it.a > 0 ? 1 : -1) * dt * 2.6, 0, 1) : gone; } const al = it.a * (it.fade ?? 1); if (al <= 0) return; g.globalAlpha = al;
      const b = !it.near || it.far && Math.abs(Math.log(it.far.s / need)) < Math.abs(Math.log(it.near.s / need)) && it.far.s > need * .97 ? it.far : it.near; if (!b) return; const X = ox + (it.x + dx + it.w / 2) * z, Y = oy + (it.y + dy + it.h / 2) * z;
      const more = Wonders.live(it), extra = () => { const k = it.w / (ART[it.art][0] + 8) * z; g.scale(k, k); g.translate(-ART[it.art][0] / 2, 2 - ART[it.art][1] / 2); Wonders.draw(g, it, T, !dt); };
      if (!rot && sx === 1 && sy === 1 && !dx && !dy && it.mv === 'still') { g.drawImage(b.c, snap(ox + b.x * z), snap(oy + b.y * z), b.w * z, b.h * z); if (more) { g.setTransform(res, 0, 0, res, X * res, Y * res); extra(); g.setTransform(res, 0, 0, res, 0, 0); } return; }
      const cs = Math.cos(rot) * res, sn = Math.sin(rot) * res; g.setTransform(cs * sx, sn * sx, -sn * sy, cs * sy, X * res, Y * res); g.drawImage(b.c, (b.x - it.x - it.w / 2) * z, (b.y - it.y - it.h / 2) * z, b.w * z, b.h * z); if (more) extra(); g.setTransform(res, 0, 0, res, 0, 0);
    };
    // The land that was drawn for this view shows on top of the picture of the whole world, and fades as the camera moves away from it.
    const TL = this.tile; if (TL) { const o = z * this.full > this.land.s * 1.02 ? clamp(1.7 - Math.abs(Math.log2(TL.s / (z * this.full))), 0, 1).toFixed(2) : '0'; if (o !== TL.o) TL.c.style.opacity = TL.o = o; }
    if (this.lit) { const p = this.shape[this.lit], ink = Math.min(2.4, 5 / z); g.setTransform(res * z, 0, 0, res * z, (ox) * res, (oy + 5 * z) * res); g.fillStyle = '#e0a800'; g.fill(p); g.translate(0, -5); g.fillStyle = '#ffee1f'; g.fill(p); g.lineWidth = ink; g.lineJoin = 'round'; g.strokeStyle = '#2b2733'; g.stroke(p); for (const [x, y, r, q] of ISLETS) if (q === this.lit) { g.beginPath(); g.ellipse(x, y, r, r * .4, 0, 0, 7); g.fill(); g.stroke(); } g.setTransform(res, 0, 0, res, 0, 0); }
    g.lineWidth = 2 * z; g.strokeStyle = '#fff'; g.lineCap = 'round';
    for (const [x, y, d] of this.waves) { if (!inView(x, y, 40, 12)) continue; const s = Math.sin((T + d) * 1.05); if (s < .05) continue; g.globalAlpha = .55 * s; const X = ox + (x - 12 * Math.cos((T + d) * 1.05)) * z, Y = oy + y * z; g.beginPath(); g.moveTo(X, Y + 5 * z); g.quadraticCurveTo(X + 8 * z, Y - 3 * z, X + 16 * z, Y + 5 * z); g.quadraticCurveTo(X + 24 * z, Y - 3 * z, X + 32 * z, Y + 5 * z); g.stroke(); }
    // Whatever puts on a show stands in front of its neighbours.
    for (const l of [0, 1, 1.5, 2]) { for (const it of this.items) if (it.layer === l && !it.fx) one(it); for (const it of this.items) if (it.layer === l && it.fx) one(it); } g.globalAlpha = 1;
    if (col.dark) { g.fillStyle = '#0b12366b'; g.fillRect(0, 0, W, H); }
    this.clouds(g, W, H, hole, col, T); World.follow(ox, oy);
  },
  // Where a drawing is right now, compared to its place on the map: [x, y, turn, stretch across, stretch up].
  move(it, T, dt, inView) {
    const o = it.pos ||= [0, 0, 0, 1, 1]; o[0] = o[1] = o[2] = 0; o[3] = o[4] = 1; const w = Math.sin(Math.PI * (T + it.d) / it.t);
    if (it.mv === 'text') o[2] = it.deg * Math.PI / 180;
    else if (it.mv === 'float') { o[1] = w * 2.5; o[2] = w * .026; }
    else if (it.mv === 'sail' || it.mv === 'fly') {
      const run = dt && !it.held && !it.hot; it.face += clamp(it.dir - it.face, -dt * 3.4, dt * 3.4);
      if (it.mv === 'sail') { if (run && (it.show ?? true)) it.off += it.face * dt * 7; if (it.off > 40) it.dir = -1; if (it.off < -40) it.dir = 1; o[0] = it.off; o[1] = w * 1.6; o[2] = w * .035; }
      else {
        if (run && (it.show ?? true) || run && !World.flying && World.mode === 'world') it.p += it.face * dt / it.secs; if (it.p > 1) it.p = 0; if (it.p < 0) it.p = 1; const e = World.edge, X = v => v === 0 ? e.l - 420 : v === 1 ? e.r + 420 : v, [a, b, c] = it.way, [m, n, u] = it.p < .5 ? [a, b, it.p * 2] : [b, c, it.p * 2 - 1];
        o[0] = X(m[0]) + (X(n[0]) - X(m[0])) * u; o[1] = m[1] + (n[1] - m[1]) * u; o[2] = (m[2] + (n[2] - m[2]) * u) * Math.PI / 180;
        if (it.hot) { o[0] = it.hang[0] + w * 46; o[1] = it.hang[1] + w * 10; o[2] = it.hang[2] * Math.PI / 180; } if (it.art === 'ufo') { o[1] += Math.sin(T * 2.1) * 9; o[2] = Math.sin(T * 1.3) * .12; }
      }
      o[3] = it.art === 'ufo' ? 1 : Math.abs(it.face) < .08 ? .08 * it.dir : it.face;
    }
    if (it.fx) Wonders.shake(it, o);
    if (it.poke) { const p = (performance.now() - it.poke) / 700; if (p >= 1) it.poke = 0; else { const hop = Math.sin(Math.min(1, p / .5) * Math.PI), sq = p > .45 ? Math.sin((p - .45) / .55 * Math.PI * 2) * .1 : 0; o[1] -= hop * it.h * .32; o[3] *= 1 + sq; o[4] *= 1 - sq; } }
  },
  // The clouds: two rows of puffs around the opening, each with everything outside it filled in.
  clouds(g, W, H, hole, col, T) {
    const { P, n, q: r } = hole, at = (u, d) => { u = (u % 1 + 1) % 1 * n; const i = u | 0, f = u - i, a = i * 4, b = (i + 1) % n * 4, x = P[a] + (P[b] - P[a]) * f, y = P[a + 1] + (P[b + 1] - P[a + 1]) * f; return [x + (P[a + 2] + (P[b + 2] - P[a + 2]) * f) * d, y + (P[a + 3] + (P[b + 3] - P[a + 3]) * f) * d]; };
    if (hole.l > -r * .2 || hole.t > -r * .2 || hole.r < W + r * .2 || hole.b < H + r * .2) [[.62, 1, col.c2], [1.95, 1.18, col.c1]].forEach(([d, big, f], k) => {
      const row = this.puffs[k], way = (k ? -1 : 1) * .35 / row.length * Math.sin(T * .32), c = row.map(p => { const q = r * p.r * big * (1 + .045 * Math.sin(T * p.s * 1.3 + p.a)), [x, y] = at(p.u + way + .012 * Math.sin(T * p.s * .7 + p.b) / 2, r * d + r * .07 * Math.sin(T * p.s + p.b)); return [x, y, q]; });
      g.fillStyle = f; g.beginPath(); g.rect(-9, -9, W + 18, H + 18); c.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill('evenodd');
      g.beginPath(); for (const [x, y, q] of c) if (x + q > 0 && x - q < W && y + q > 0 && y - q < H) { g.moveTo(x + q, y); g.arc(x, y, q, 0, 6.2832); } g.fill();
    });
    g.fillStyle = col.c2; const k0 = Math.max(.8, Math.min(W, H) / 500) * (hole.k || 1);
    for (const m of this.curls) { const [x, y] = at(m.u, r * 2.4 + m.d * 62 * k0), s = m.r * k0; if (x < -2.5 * s || x > W + s || y < -s || y > H + s) continue; const X = x + Math.sin(T * .5 + m.a) * 7; g.beginPath(); g.moveTo(X, y); g.quadraticCurveTo(X + s, y - s, X + 2 * s, y + .2 * s); g.quadraticCurveTo(X + s, y - .45 * s, X, y); g.fill(); }
  },
  // The drawing under a point on the screen, the topmost first. slim: how much of its edge does not count.
  find(x, y, test, slim = 0) {
    if (!World.inside(x, y)) return null; const c = World.cam, wx = (x - View.w / 2) / c.z + c.x, wy = (y - View.h / 2) / c.z + c.y, near = 5 / c.z;
    return this.items.filter(i => i.mv !== 'text' && i.show && i.a > .5 && (!test || test(i))).sort((a, b) => a.layer - b.layer).reverse().find(i => { const [dx, dy] = i.pos, m = slim ? -slim * Math.min(i.w, i.h) : near; return wx > i.x + dx - m && wx < i.x + dx + i.w + m && wy > i.y + dy - m && wy < i.y + dy + i.h + m; }) || null;
  },
};
