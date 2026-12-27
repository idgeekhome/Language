// Draws the world map in two layers: the land, a finished picture the browser only has to move and stretch, and on top of it a canvas
// with landmarks, boats and planes and one with the clouds. Every drawing is turned into a picture once, so a new frame only has to put pictures in place.
// While the map is not zoomed, everything that stands still is one more finished picture (`still`), and only what moves is drawn.
'use strict';
const Paint = {
  items: [], imgs: new Map(), lit: null, q: 1, pace: 16, idle: 16, dirty: true, land: null, tile: null, ufo: null,
  // what: { n, x, y, w, h, mv, layer, foot } with x and y the top left corner. layer: 0 in the sea, 1 on land, 2 in the air
  build() {
    const fitIn = (n, x1, y1, x2, y2) => { const [w0, h0] = ART[n], vw = w0 + 8, vh = h0 + 12, k = Math.min((x2 - x1) / vw, (y2 - y1) / vh), w = vw * k, h = vh * k; return { x: (x1 + x2 - w) / 2, y: (y1 + y2 - h) / 2, w, h, line: 2.5 }; };
    const add = (n, art, box, mv, layer, more) => { const i = this.items.length; this.items.push({ n, art, ...box, mv, layer, d: i * 1.37 % 9, t: 3 + i * .73 % 2.5, dir: 1, face: 1, off: 0, k: 1, small: 1, ...more }); };
    const atSea = new Set(['iceberg', 'iceberg2', 'iceberg3', 'sailboat', 'isle', 'lighthouse', 'moai', 'ship', 'ship2', 'atoll', 'seastack', 'volcisle', 'buoy']), look = n => LOOKS[n] || n;
    for (const [n, x, y] of MORE) { const s = SPRITES[n]; add(n, look(n), fitIn(look(n), x, y, x + s[2] - s[0], y + s[3] - s[1]), s[4], 0); }
    for (const n in SPRITES) if (atSea.has(n)) add(n, look(n), fitIn(look(n), ...SPRITES[n]), SPRITES[n][4], 0);
    for (const [n, x, y, h] of SCENERY) { const [w0, h0] = ART[n], k = h / h0; add(n, n, { x: x - w0 * k / 2 - 4 * k, y: y - h - 8 * k, w: (w0 + 8) * k, h: (h0 + 12) * k, line: Math.round(3.4 / k) / 2 }, 'still', 1, { plant: 1, foot: [x + 3, y - 1, w0 * k * .5, 3 + h * .05] }); }
    for (const n in SPRITES) if (!atSea.has(n) && !SPRITES[n][4].startsWith('fly')) add(n, look(n), fitIn(look(n), ...SPRITES[n]), SPRITES[n][4], 1);
    // Planes: from, by way of and to, with how far the nose points up or down. They start and end behind the clouds.
    for (const n of ['plane', 'plane2']) { const s = SPRITES[n], b = fitIn(n, 0, 0, s[2] - s[0], s[3] - s[1]); add(n, n, b, 'fly', 2, n === 'plane' ? { p: .1, secs: 34, way: [[0, 900, -14], [950, 420, -10], [1, 60, -6]], hang: [1385, 163, -4], face: 1 } : { p: .43, secs: 47, way: [[1, 820, 6], [950, 570, 6], [0, 320, 6]], hang: [670, 1080, 3], face: 1 }); }
    const r = seeded('sea'); this.waves = [...Array(40)].map(() => [r() * 2100 - 100, r() * 2900 - 900, r() * 6]);
    this.puffs = [136, 136].map((n, k) => { const q = seeded('puffs' + k); return [...Array(n)].map((_, i) => ({ u: (i + .3 * q()) / n, r: .92 + q() * .36, a: q() * 7, b: q() * 7, s: .5 + q() * .5 })); });
    const q = seeded('curls'); this.curls = [...Array(80)].map((_, i) => ({ u: (i * .618) % 1, d: .5 + q() * 6.5, r: 15 + q() * 17, a: q() * 7 })); this.curl = new Path2D('M0 0Q1-1 2 .2Q1-.8 0 0Z M0 0q1-1 2 .2q-1-.65-2-.2z');
    this.shape = Object.fromEntries(Object.entries(LAND).map(([k, d]) => [k, new Path2D(d)]));
    this.el = $('#view'); this.g = this.el.getContext('2d'); this.cel = $('#fluff'); this.cg = this.cel.getContext('2d');
    this.waves = this.waves.filter(([x, y]) => !Object.values(this.shape).some(s => [0, 18, 36].some(d => this.g.isPointInPath(s, x + d, y)))); // no waves on land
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
    this.items = this.items.filter(i => i.layer !== 1.5); if (this.still) this.still.on = false; if (!document.fonts) return; const g = this.pen ||= document.createElement('canvas').getContext('2d'), font = '600 34px Fredoka,"Noto Sans",system-ui,sans-serif'; g.font = font;
    for (const [k, x, y, deg] of [['arctic', 1722, 212, 12], ['atlantic', 635, 720, 62], ['pacific', 1735, 690, 62], ['pacific', 205, 800, 62], ['indian', 1290, 880, 14]]) {
      let l = [t(k)]; if (g.measureText(l[0]).width > 330 && l[0].includes(' ')) { const s = l[0].split(' '), c = Math.ceil(s.length / 2); l = [s.slice(0, c).join(' '), s.slice(c).join(' ')]; }
      const w = Math.max(...l.map(s => g.measureText(s).width)) + 12, h = l.length * 36 + 14; this.items.push({ n: k, words: l, font, deg, x: x - w / 2, y: y - h / 2, w, h, layer: 1.5, mv: 'text', k: 1, small: 1 });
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
    s = Math.min(s, 1400 / Math.max(it.w, it.h)); const f = it.foot, glow = this.col.dark && it.layer === 1 && !it.plant, m = it.hot ? 16 : glow ? Math.max(it.w, it.h) * .3 : 1.5, x = Math.min(it.x - m, f ? f[0] - f[2] - 1 : 1e9), y = it.y - m, x2 = Math.max(it.x + it.w + m, f ? f[0] + f[2] + 1 : -1e9), y2 = Math.max(it.y + it.h + m, f ? f[1] + f[3] + 1 : -1e9), c = document.createElement('canvas'); c.width = Math.ceil((x2 - x) * s); c.height = Math.ceil((y2 - y) * s);
    const g = c.getContext('2d'); g.scale(s, s); g.translate(-x, -y);
    if (it.words) { g.font = it.font; g.fillStyle = '#ffffffb8'; g.textAlign = 'center'; g.textBaseline = 'middle'; it.words.forEach((l, i) => g.fillText(l, it.x + it.w / 2, it.y + it.h / 2 + (i - (it.words.length - 1) / 2) * 36)); }
    else {
      const im = this.imgs.get(it.art + ',' + it.line); if (!im) return null; if (glow) { const r = Math.max(it.w, it.h) * .78, cx = it.x + it.w / 2, cy = it.y + it.h * .56, l = g.createRadialGradient(cx, cy, r * .1, cx, cy, r); l.addColorStop(0, '#fff0a8d0'); l.addColorStop(.45, '#ffd76a70'); l.addColorStop(1, '#ffc84a00'); g.fillStyle = l; g.fillRect(x, y, x2 - x, y2 - y); } if (f) { g.fillStyle = '#00000021'; g.beginPath(); g.ellipse(f[0], f[1], f[2], f[3], 0, 0, 7); g.fill(); }
      if (it.hot) this.rim(g, im, it, s); g.drawImage(im, it.x, it.y, it.w, it.h);
    }
    return { c, s, x, y, w: c.width / s, h: c.height / s };
  },
  landAt(s, x1, y1, x2, y2) {
    const cw = Math.ceil((x2 - x1) * s), ch = Math.ceil((y2 - y1) * s), off = window.OffscreenCanvas ? new OffscreenCanvas(cw, ch) : null, c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = (off || c).getContext('2d', { alpha: false }), all = Object.entries(this.shape), oval = (x, y, a, b, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
    g.fillStyle = this.colors().sea; g.fillRect(0, 0, c.width, c.height); g.scale(s, s); g.translate(-x1, -y1); g.lineJoin = 'round'; const shore = this.col.dark ? ['#2fb4e6', '#8ce9ff'] : ['#8feaea', '#d3fafa']; for (const [f, w] of [[shore[0], 44], [shore[1], 30]]) { g.strokeStyle = f; g.lineWidth = w; for (const [, p] of all) g.stroke(p); }
    const ink = Math.min(2.4, 5 * this.res / s); g.lineWidth = ink; g.strokeStyle = '#2b2733';
    for (const [x, y, r, k] of ISLETS) { oval(x, y, r + 12, r * .4 + 8, shore[1]); oval(x, y + 4, r, r * .4, LAND_COL[k][1]); oval(x, y, r, r * .4, LAND_COL[k][0]); g.stroke(); }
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
    // What is out of view now has to be there as soon as the map is dragged.
    for (const it of this.items) if (!it.far && it.art !== 'ufo') { const n = this.bake(it, home); if (n) { if (n.s < home * .98) n.s = home; n.hot = !!it.hot; it.far = n; } if (performance.now() - t0 > ms) return false; }
    return true;
  },
  /* ---------- The picture of everything that stands still ---------- */
  rests: it => (it.mv === 'still' || it.mv === 'text') && !it.fx && !it.poke && !it.hot && it.k === it.small && !Wonders.live(it),
  // Whether that picture shows what has to be seen from camera c.
  stillFits(c) { const p = this.still; if (!p || !p.on || this.lit || Math.abs(p.z / c.z - 1) > 1e-6) return false; const w = View.w / 2 / c.z, h = View.h / 2 / c.z; return c.x - w >= p.x && c.x + w <= p.x + p.w && c.y - h >= p.y && c.y + h <= p.y + p.h && this.items.every(i => i.baked == null || this.rests(i) && i.k === i.baked); },
  // Draws it for camera c, with room around the view, so that the map can be dragged without drawing anything again.
  stand(c) {
    const s = c.z * this.full, W = View.w / c.z, H = View.h / c.z, cut = (v, k) => Math[k](v * s) / s, all = (2060 * s) * (H * 1.2 * s) < 7e6, x = cut(all ? Math.min(-80, c.x - W / 2) : c.x - W * .8, 'floor'), x2 = all ? Math.max(1980, c.x + W / 2) : c.x + W * .8, y = cut(c.y - H * .6, 'floor'), y2 = c.y + H * .6;
    const p = this.still ||= { c: document.createElement('canvas') }, e = p.c, cw = Math.ceil((x2 - x) * s) + 1, ch = Math.ceil((y2 - y) * s) + 1; if (e.width !== cw || e.height !== ch) { e.width = cw; e.height = ch; } const g = e.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch);
    for (const it of this.items) it.baked = null;
    for (const l of [0, 1, 1.5]) for (const it of this.items) {
      if (it.layer !== l || !this.rests(it) || it.x > x2 + 60 || it.x + it.w < x - 60 || it.y > y2 + 60 || it.y + it.h < y - 60) continue; const b = this.best(it, s); if (!b) continue; it.baked = it.k;
      const X = (it.x + it.w / 2 - x) * s, Y = (it.y + it.h / 2 * (2 - it.k) - y) * s, a = (it.deg || 0) * Math.PI / 180, cs = Math.cos(a) * it.k * s, sn = Math.sin(a) * it.k * s;
      if (!a && it.k === 1) g.setTransform(s, 0, 0, s, Math.round((b.x - x) * s) - (b.x - it.x - it.w / 2) * s, Math.round((b.y - y) * s) - (b.y - it.y - it.h / 2) * s); else g.setTransform(cs, sn, -sn, cs, X, Y); g.drawImage(b.c, b.x - it.x - it.w / 2, b.y - it.y - it.h / 2, b.w, b.h);
    }
    Object.assign(p, { x, y, w: cw / s, h: ch / s, z: c.z, on: true }); e.style.cssText = `left:${x}px;top:${y}px;width:${p.w}px;height:${p.h}px;z-index:2`; if (!e.isConnected) $('#land').append(e);
  },
  // The picture of a drawing that is closest to the size it is needed in.
  best(it, need) { return !it.near || it.far && Math.abs(Math.log(it.far.s / need)) < Math.abs(Math.log(it.near.s / need)) && it.far.s > need * .97 ? it.far : it.near; },
  /* ---------- Frames ---------- */
  size() {
    const W = View.w, H = View.h, d = View.k * (devicePixelRatio || 1); this.full = Math.min(d, 2, Math.sqrt(5.5e6 / (W * H))); const res = this.full * (World.moved ? this.q : 1), w = Math.round(W * res), h = Math.round(H * res); this.res = res;
    for (const e of [this.el, this.cel]) if (e.width !== w || e.height !== h) { e.width = w; e.height = h; }
  },
  get seen() { return !!document.body.dataset.view && !Lesson.on && !Start.playing && (tabNow === 'map' || performance.now() - (this.left || 0) < 700); },
  tick(now) {
    const dt = now - (this.at || now); if (tabNow === 'map') this.left = now; const seen = this.seen, live = seen && animOn(); if (!live && !this.dirty) { this.at = 0; return; }
    const move = World.busy || World.moved; World.sway(live ? dt : 0); Mode.hang(live ? now / 1000 : null, live ? dt / 1000 : 0);
    if (!move && !this.dirty && $('#modal.open') && (this.odd = !this.odd)) return; // half as many pictures behind a window
    // A device that can't keep up gets a slightly softer picture while the map flies. Some phones show 30 pictures a second to save power: that is not being slow.
    if (live && dt > 0 && dt < 120) { if (!move) this.idle += (dt - this.idle) * .05; this.pace += (dt - this.pace) * .06; if (World.flying && this.pace > Math.max(21, Math.min(34, this.idle) * 1.3) && this.q > .5 && now - (this.eased || 0) > 260) { this.q -= .17; this.eased = now; this.pace = 17; } }
    this.at = now;
    if (World.moved && !World.busy && now - World.moved > 160) { World.moved = 0; this.dirty = true; }
    this.colors(); this.size(); if (!move && this.imgs.size && !this.sharpen(World.cam, this.land && this.items[0].far ? 6 : 200)) this.dirty = true; else this.dirty = move;
    let still = !World.flying && this.stillFits(World.cam); if (!move && !this.dirty && !this.lit && (!still || this.items.some(i => i.baked == null && i.show && this.rests(i)))) { this.stand(World.cam); still = true; }
    if (this.still && this.still.shown !== still) this.still.c.style.visibility = (this.still.shown = still) ? '' : 'hidden';
    this.draw(live ? now / 1000 : 3, live ? Math.min(.12, dt / 1000) : 0, still);
  },
  colors() {
    const th = document.documentElement.dataset.theme; if (th === this.theme && this.col) return this.col; this.theme = th; this.land?.c.remove(); this.tile?.c.remove(); this.land = this.tile = null; const s = getComputedStyle(document.documentElement), v = k => s.getPropertyValue(k).trim(), dark = th === 'dark';
    for (const i of this.items) i.near = i.far = null; if (this.still) this.still.on = false; return this.col = { sea: v('--sea'), c1: v('--c1'), c2: v('--c2'), dark };
  },
  draw(T, dt, still) {
    const g = this.g, res = this.res, W = View.w, H = View.h, c = World.cam, z = c.z, col = this.col, snap = v => World.flying ? v : Math.round(v * res) / res, ox = snap(W / 2 - c.x * z), oy = snap(H / 2 - c.y * z), hole = World.hole(); this.hole = hole;
    g.setTransform(res, 0, 0, res, 0, 0); g.globalAlpha = 1; g.imageSmoothingQuality = 'low'; g.clearRect(0, 0, W, H);
    // What lies behind the clouds is not drawn, and does not move either.
    const L = (Math.max(0, hole.l) - ox) / z, R = (Math.min(W, hole.r) - ox) / z, U = (Math.max(0, hole.t) - oy) / z, D = (Math.min(H, hole.b) - oy) / z, inView = (x, y, w, h) => x < R && x + w > L && y < D && y + h > U;
    g.globalAlpha = 1; const need = z * res;
    const one = it => {
      if (it.k !== it.small) it.k = dt ? it.k + clamp(it.small - it.k, -dt * 2.4, dt * 2.4) : it.small; if (still && it.baked != null) { it.pos ||= [0, 0, 0, 1, 1]; it.show = inView(it.x, it.y, it.w, it.h); return; }
      this.move(it, T, dt, inView); if (it.hot) { const k = 1 + Math.sin(T * 4.2) * .035; it.pos[3] *= k; it.pos[4] *= k; } const [dx, dy, rot, sx, sy] = it.pos; if (!inView(it.x + dx - 12, it.y + dy - 12, it.w + 24, it.h + 24)) return void (it.show = false); it.show = true;
      const b = this.best(it, need); if (!b) return; const X = ox + (it.x + dx + it.w / 2) * z, Y = oy + (it.y + dy + it.h / 2) * z;
      const more = Wonders.live(it), extra = () => { const k = it.w / (ART[it.art][0] + 8) * z; g.scale(k, k); g.translate(-ART[it.art][0] / 2, 2 - ART[it.art][1] / 2); Wonders.draw(g, it, T, !dt); };
      if (!rot && sx === 1 && sy === 1 && !dx && !dy && it.mv === 'still') { g.drawImage(b.c, snap(ox + b.x * z), snap(oy + b.y * z), b.w * z, b.h * z); if (more) { g.setTransform(res, 0, 0, res, X * res, Y * res); extra(); g.setTransform(res, 0, 0, res, 0, 0); } return; }
      const cs = Math.cos(rot) * res, sn = Math.sin(rot) * res; g.setTransform(cs * sx, sn * sx, -sn * sy, cs * sy, X * res, Y * res); g.drawImage(b.c, (b.x - it.x - it.w / 2) * z, (b.y - it.y - it.h / 2) * z, b.w * z, b.h * z); if (more) extra(); g.setTransform(res, 0, 0, res, 0, 0);
    };
    // The land that was drawn for this view shows on top of the picture of the whole world, and fades as the camera moves away from it.
    const TL = this.tile; if (TL) { const o = z * this.full > this.land.s * 1.02 ? clamp(1.7 - Math.abs(Math.log2(TL.s / (z * this.full))), 0, 1).toFixed(2) : '0'; if (o !== TL.o) TL.c.style.opacity = TL.o = o; }
    if (this.lit) { const p = this.shape[this.lit], ink = Math.min(2.4, 5 / z); g.setTransform(res * z, 0, 0, res * z, (ox) * res, (oy + 5 * z) * res); g.fillStyle = '#e0a800'; g.fill(p); g.translate(0, -5); g.fillStyle = '#ffee1f'; g.fill(p); g.lineWidth = ink; g.lineJoin = 'round'; g.strokeStyle = '#2b2733'; g.stroke(p); for (const [x, y, r, q] of ISLETS) if (q === this.lit) { g.beginPath(); g.ellipse(x, y, r, r * .4, 0, 0, 7); g.fill(); g.stroke(); } g.setTransform(res, 0, 0, res, 0, 0); }
    g.lineWidth = 2 * z; g.strokeStyle = col.dark ? '#a8ecff' : '#fff'; g.lineCap = 'round';
    for (const [x, y, d] of this.waves) { if (!inView(x, y, 40, 12)) continue; const s = Math.sin((T + d) * 1.05); if (s < .05) continue; g.globalAlpha = .55 * s; const X = ox + (x - 12 * Math.cos((T + d) * 1.05)) * z, Y = oy + y * z; g.beginPath(); g.moveTo(X, Y + 5 * z); g.quadraticCurveTo(X + 8 * z, Y - 3 * z, X + 16 * z, Y + 5 * z); g.quadraticCurveTo(X + 24 * z, Y - 3 * z, X + 32 * z, Y + 5 * z); g.stroke(); }
    g.globalAlpha = 1; // Whatever puts on a show stands in front of its neighbours.
    for (const l of [0, 1, 1.5, 2]) { for (const it of this.items) if (it.layer === l && !it.fx) one(it); for (const it of this.items) if (it.layer === l && it.fx) one(it); } g.globalAlpha = 1;
    if (col.dark) { g.fillStyle = '#10104a14'; g.fillRect(0, 0, W, H); this.glints(g, T, ox, oy, z, inView); }
    // The clouds move so slowly that every other picture is enough for them, except on a flight.
    if (World.flying || !dt || this.dirty || (this.turn = !this.turn)) { const c = this.cg; c.setTransform(res, 0, 0, res, 0, 0); c.clearRect(0, 0, W, H); this.drift(c, W, H, hole, col, T); this.clouds(c, W, H, hole, col, T); } World.follow(ox, oy);
  },
  // At night the water glitters.
  glints(g, T, ox, oy, z, inView) {
    g.fillStyle = '#fff'; const q = clamp(z * 9, 3.5, 8); this.waves.forEach(([x, y, d], i) => { if (!inView(x, y, 40, 40)) return; const s = Math.sin(T * (.7 + i % 5 * .16) + d * 3); if (s < .2) return; const X = ox + (x + 60) * z, Y = oy + (y + 46) * z, r = q * s; g.globalAlpha = s * .8; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, l = k % 2 ? r * .22 : r; g.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); } g.fill(); }); g.globalAlpha = 1;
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
        if (it.hot) { o[0] = it.hang[0] + w * 46; o[1] = clamp(it.hang[1], World.sees[0] + 14, World.sees[1] - it.h - 14) + w * 10; o[2] = it.hang[2] * Math.PI / 180; } if (it.art === 'ufo') { o[1] += Math.sin(T * 2.1) * 9; o[2] = Math.sin(T * 1.3) * .12; }
      }
      o[3] = it.art === 'ufo' ? 1 : Math.abs(it.face) < .08 ? .08 * it.dir : it.face;
    }
    if (it.k !== 1) { o[1] += it.h / 2 * (1 - it.k); o[3] *= it.k; o[4] *= it.k; } // smaller, with its foot where it was
    if (it.fx) Wonders.shake(it, o);
    if (it.poke) { const p = (performance.now() - it.poke) / 700; if (p >= 1) it.poke = 0; else { const hop = Math.sin(Math.min(1, p / .5) * Math.PI), sq = p > .45 ? Math.sin((p - .45) / .55 * Math.PI * 2) * .1 : 0; o[1] -= hop * it.h * .32; o[3] *= 1 + sq; o[4] *= 1 - sq; } }
  },
  // Small clouds that float over the map. The further the player zooms in, the more of them there are: new ones start tiny and grow.
  drift(g, W, H, hole, col, T) {
    if (World.sky === 'open' && !World.flying) return; const near = World.cam.z / World.base().z, z = World.cam.z, ox = W / 2 - World.cam.x * z, oy = H / 2 - World.cam.y * z;
    const list = this.floats ||= (() => {
      const q = seeded('floats'), out = [], marks = Object.values(SPRITES).filter(s => s[4] === 'still'), names = [...Object.values(CONTS).map(c => c.at), [635, 720], [1735, 690], [205, 800], [1290, 880]]; for (let l = 0; l < 4; l++) { const cell = 330 / 2 ** l; for (let y = 150; y < 1220; y += cell) for (let x = 0; x < 1880; x += cell) {
        const X = x + q() * cell * .8, Y = y + q() * cell * .8, keep = q() < (l ? .62 : .8), a = q() * 7, pad = 46 / 2 ** l, kind = q() * 3 | 0; if (!keep || marks.some(s => X > s[0] - pad && X < s[2] + pad && Y > s[1] - pad * .6 && Y < s[3] + pad * .6) || !l && (names.some(([u, v]) => Math.hypot(X - u, Y - v) < 110) || Object.values(this.shape).some(s => this.g.isPointInPath(s, X, Y)))) continue; out.push([X, Y, l, a, kind]); } } return out;
    })();
    const pics = this.fluffs?.key === col.c1 + this.res ? this.fluffs : this.fluffs = Object.assign([0, 1, 2].map(k => { // each one is drawn once
      const c = document.createElement('canvas'), s = this.res * 1.6, q = c.getContext('2d'); c.width = 132 * s; c.height = 76 * s; q.scale(s, s); const puffs = [[[30, 46, 19], [54, 34, 25], [82, 38, 22], [104, 49, 16]], [[28, 50, 15], [48, 40, 21], [76, 32, 26], [102, 46, 19]], [[34, 47, 18], [62, 36, 27], [94, 46, 20]]][k];
      for (const [f, d] of [[col.c2, 6], [col.c1, 0]]) { q.fillStyle = f; q.beginPath(); for (const [x, y, r] of puffs) { q.moveTo(x + r, y + d); q.arc(x, y + d, r, 0, 7); } const [a, b] = [puffs[0], puffs.at(-1)]; q.rect(a[0], 44 + d, b[0] - a[0], 21); q.fill(); } return c;
    }), { key: col.c1 + this.res });
    const base = clamp(Math.min(W, H) / 6.5, 58, 104) * Math.min(2, near ** .3); g.globalAlpha = .93;
    for (const [x, y, l, a, kind] of list) {
      const grow = l ? clamp((near / 2 ** l - .75) / .7, 0, 1) : 1; if (grow <= 0) continue; const w = base * (.8 + .4 * Math.sin(a) ** 2) * grow, h = w * 76 / 132, X = ox + x * z + Math.sin(T * .16 + a) * 11, Y = oy + y * z + Math.sin(T * .5 + a * 2) * 2.5; if (X < -w || X > W + w || Y < -h || Y > H + h) continue; g.drawImage(pics[kind], X - w / 2, Y - h / 2, w, h);
    } g.globalAlpha = 1;
  },
  // The clouds: two rows of puffs around the opening, each with everything outside it filled in.
  clouds(g, W, H, hole, col, T) {
    const { P, n, q: r } = hole, at = (u, d) => { u = (u % 1 + 1) % 1 * n; const i = u | 0, f = u - i, a = i * 4, b = (i + 1) % n * 4, x = P[a] + (P[b] - P[a]) * f, y = P[a + 1] + (P[b + 1] - P[a + 1]) * f; return [x + (P[a + 2] + (P[b + 2] - P[a + 2]) * f) * d, y + (P[a + 3] + (P[b + 3] - P[a + 3]) * f) * d]; };
    if (hole.l > -r * .2 || hole.t > -r * .2 || hole.r < W + r * .2 || hole.b < H + r * .2) [[.62, 1, col.c2], [1.95, 1.18, col.c1]].forEach(([d, big, f], k) => {
      const row = this.puffs[k], way = (k ? -1 : 1) * .35 / 34 / 2 ** hole.fine * Math.sin(T * .32), c = row.map((p, i) => { const size = i % 4 === 0 ? 1 : i % 2 === 0 ? clamp(hole.fine, 0, 1) : clamp(hole.fine - 1, 0, 1); if (!size) return null; const q = size * r * p.r * big * (1 + .045 * Math.sin(T * p.s * 1.3 + p.a)), [x, y] = at(p.u + way + .012 * Math.sin(T * p.s * .7 + p.b) / 2 ** (1 + hole.fine), r * d + r * .07 * Math.sin(T * p.s + p.b)); return [x, y, q]; }).filter(Boolean);
      g.fillStyle = f; g.beginPath(); g.rect(-9, -9, W + 18, H + 18); c.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill('evenodd');
      g.beginPath(); for (const [x, y, q] of c) if (x + q > 0 && x - q < W && y + q > 0 && y - q < H) { g.moveTo(x + q, y); g.arc(x, y, q, 0, 6.2832); } g.fill();
    });
    g.fillStyle = col.c2; const k0 = Math.max(.8, Math.min(W, H) / 500) * (hole.k || 1);
    for (const m of this.curls) { const [x, y] = at(m.u, r * 2.4 + m.d * 62 * k0), s = m.r * k0; if (x < -2.5 * s || x > W + s || y < -s || y > H + s) continue; const X = x + Math.sin(T * .5 + m.a) * 7; g.beginPath(); g.moveTo(X, y); g.quadraticCurveTo(X + s, y - s, X + 2 * s, y + .2 * s); g.quadraticCurveTo(X + s, y - .45 * s, X, y); g.fill(); }
  },
  // The drawing under a point on the screen, the topmost first. slim: how much of its edge does not count.
  find(x, y, test, slim = 0) {
    if (!World.inside(x, y)) return null; const c = World.cam, wx = (x - View.w / 2) / c.z + c.x, wy = (y - View.h / 2) / c.z + c.y, near = 5 / c.z;
    return this.items.filter(i => i.mv !== 'text' && i.show && (!test || test(i))).sort((a, b) => a.layer - b.layer).reverse().find(i => { const [dx, dy] = i.pos, m = slim ? -slim * Math.min(i.w, i.h) : near, cut = i.w * (1 - i.k) / 2; return wx > i.x + dx + cut - m && wx < i.x + dx + i.w - cut + m && wy > i.y + (i.k < 1 ? i.h * (1 - i.k) : dy) - m && wy < i.y + (i.k < 1 ? 0 : dy) + i.h + m; }) || null;
  },
};
