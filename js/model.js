// The 3D characters. Everything somebody wears is still drawn in js/avatar.js; here those drawings become solid, round shapes that hang together at every joint and look right
// from every side. A small renderer of its own (WebGL, no library) shades them like a cartoon. js/rig.js decides where the joints go. Units are those of the 200 by 300
// character sheet: x to the right (0 is the middle), y down, z towards the viewer. Without WebGL the flat jointed drawing in js/rig.js is used instead.
'use strict';
const Model = (() => {
  const { sin, cos, abs, max, min, hypot, sqrt, floor, ceil, round, PI } = Math, DEG = PI / 180, TAU = PI * 2;
  const lim = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, u) => a + (b - a) * u, step = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = v => { const n = hypot(v[0], v[1], v[2]) || 1; return [v[0] / n, v[1] / n, v[2] / n]; }, mix3 = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];
  const rgb = h => { h = String(h).replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); const n = parseInt(h, 16) || 0; return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

  /* ---------- Matrices: 16 numbers, column by column ---------- */
  const frame = (X, Y, Z, O) => [X[0], X[1], X[2], 0, Y[0], Y[1], Y[2], 0, Z[0], Z[1], Z[2], 0, O[0], O[1], O[2], 1];
  const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const at = (m, v) => [m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12], m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13], m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14]];
  const move = (x, y, z) => frame([1, 0, 0], [0, 1, 0], [0, 0, 1], [x, y, z]), size = (x, y = x, z = x) => frame([x, 0, 0], [0, y, 0], [0, 0, z], [0, 0, 0]);
  const spinX = d => { const c = cos(d * DEG), s = sin(d * DEG); return frame([1, 0, 0], [0, c, s], [0, -s, c], [0, 0, 0]); }, spinY = d => { const c = cos(d * DEG), s = sin(d * DEG); return frame([c, 0, -s], [0, 1, 0], [s, 0, c], [0, 0, 0]); }, spinZ = d => { const c = cos(d * DEG), s = sin(d * DEG); return frame([c, s, 0], [-s, c, 0], [0, 0, 1], [0, 0, 0]); };
  // Back from the picture into the space of the body. Works for turning, moving and one size.
  const back = (m, v) => { const k = m[0] ** 2 + m[1] ** 2 + m[2] ** 2, d = [v[0] - m[12], v[1] - m[13], v[2] - m[14]]; return [0, 4, 8].map(i => (d[0] * m[i] + d[1] * m[i + 1] + d[2] * m[i + 2]) / k); };

  const inside = (m, q) => frame(...[0, 4, 8].map(i => back(m, [m[12] + q[i], m[13] + q[i + 1], m[14] + q[i + 2]])), back(m, [q[12], q[13], q[14]])); // where something from the picture is in the space of the body

  /* ---------- The renderer ---------- */
  let gl, cv, L = {}, none, dyn, dynI;
  const VS = 'attribute vec3 p;attribute vec3 n;attribute vec2 u;attribute vec4 c;uniform mat4 M;uniform vec4 V;uniform vec2 E;varying vec3 N;varying vec2 U;varying vec4 C;void main(){vec4 q=M*vec4(p,1.);N=(M*vec4(n,0.)).xyz;U=u;C=c;float w=1.-q.z/E.x;float n=max(.2,1.-E.y/E.x),f=1.+E.y/E.x;gl_Position=vec4((q.x-V.x)*V.z,-(q.y-V.y)*V.w,((f+n)*w-2.*f*n)/(f-n),w);}';
  const FS = 'precision mediump float;varying vec3 N;varying vec2 U;varying vec4 C;uniform sampler2D T;uniform vec4 K;uniform vec4 G;void main(){vec3 n=normalize(N);if(n.z<0.)n=-n;vec4 t=texture2D(T,U)*K.x;vec3 b=C.rgb*G.rgb;float a=G.a;if(K.y>.5){a*=t.a;if(a<.02)discard;b=t.rgb/max(t.a,.01);}else b=b*(1.-t.a)+t.rgb;float d=dot(n,vec3(-.42,-.62,.663));float s=mix(.68,1.09,smoothstep(-.35,.8,d))*mix(.84,1.,smoothstep(0.,.6,n.z));float h=smoothstep(.9,1.,dot(n,vec3(-.24,-.36,.9)))*.07*K.w;gl_FragColor=vec4(mix(b*s+h,b,K.z)*a,a);}';
  function start() {
    if (gl !== undefined) return !!gl; cv = document.createElement('canvas'); cv.width = cv.height = 512; gl = null; try { gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }) || null; } catch { } if (!gl) return false;
    const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); return x; }, P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { gl = null; return false; }
    gl.useProgram(P); 'pnuc'.split('').forEach(k => { L[k] = gl.getAttribLocation(P, k); gl.enableVertexAttribArray(L[k]); }); 'MVEKGT'.split('').forEach(k => L[k + 'u'] = gl.getUniformLocation(P, k));
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); none = texture(null); dyn = gl.createBuffer(); dynI = gl.createBuffer();
    // The graphics card can be taken away, for example after the computer slept. Everything is then built again.
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; }); cv.addEventListener('webglcontextrestored', () => { gl = undefined; L = {}; made.clear(); looks.clear(); headMesh = bareMesh = spot = fire.m = null; start(); for (const f of redo) f(); }); return true;
  }
  const redo = new Set();
  function texture(src, old) {
    const x = old || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    if (!old) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); } return x;
  }
  // A list of corners and triangles that is being put together.
  class Geo {
    constructor(n = 4096) { this.f = new Float32Array(n * 9); this.b = new Uint8Array(this.f.buffer); this.i = new Uint16Array(n * 6); this.reset(); }
    reset() { this.n = this.t = 0; return this; }
    v(p, n, u = 0, v = 0, c = WHITE) {
      if ((this.n + 1) * 9 > this.f.length) { const f = new Float32Array(this.f.length * 2); f.set(this.f); this.f = f; this.b = new Uint8Array(f.buffer); }
      const o = this.n * 9, f = this.f, q = o * 4 + 32; f[o] = p[0]; f[o + 1] = p[1]; f[o + 2] = p[2]; f[o + 3] = n[0]; f[o + 4] = n[1]; f[o + 5] = n[2]; f[o + 6] = u; f[o + 7] = v; this.b[q] = lim(c[0], 0, 1) * 255; this.b[q + 1] = lim(c[1], 0, 1) * 255; this.b[q + 2] = lim(c[2], 0, 1) * 255; this.b[q + 3] = 255; return this.n++;
    }
    tri(a, b, c) { if (this.t + 3 > this.i.length) { const i = new Uint16Array(this.i.length * 2); i.set(this.i); this.i = i; } this.i[this.t++] = a; this.i[this.t++] = b; this.i[this.t++] = c; }
    quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
    done() { const m = { vb: gl.createBuffer(), ib: gl.createBuffer(), n: this.t }; gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bufferData(gl.ARRAY_BUFFER, this.f.subarray(0, this.n * 9), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.i.subarray(0, this.t), gl.STATIC_DRAW); return m; }
  }
  const WHITE = [1, 1, 1];
  // Starts a picture of w by h pixels that shows rw by rh units around cx, cy. far: how strong the perspective is.
  function open(w, h, cx, cy, rw, rh, far = 1100, deep = 700) {
    if (cv.width < w || cv.height < h) { cv.width = max(cv.width, w); cv.height = max(cv.height, h); } gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform4f(L.Vu, cx, cy, 2 / rw, 2 / rh); gl.uniform2f(L.Eu, far, deep);
  }
  function point() { const s = 36; gl.vertexAttribPointer(L.p, 3, gl.FLOAT, false, s, 0); gl.vertexAttribPointer(L.n, 3, gl.FLOAT, false, s, 12); gl.vertexAttribPointer(L.u, 2, gl.FLOAT, false, s, 24); gl.vertexAttribPointer(L.c, 4, gl.UNSIGNED_BYTE, true, s, 32); }
  // o: tex, tint, glass (see-through like its texture), glow (no shading), a (how solid), dull (no shine)
  function paintIt(m, M, o = {}) {
    if (m instanceof Geo) { if (!m.t) return; gl.bindBuffer(gl.ARRAY_BUFFER, dyn); gl.bufferData(gl.ARRAY_BUFFER, m.f.subarray(0, m.n * 9), gl.STREAM_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, dynI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.i.subarray(0, m.t), gl.STREAM_DRAW); } else { if (!m.n) return; gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); }
    point(); const g = o.tint || WHITE; gl.bindTexture(gl.TEXTURE_2D, o.tex || none); gl.uniformMatrix4fv(L.Mu, false, M); gl.uniform4f(L.Ku, o.tex ? 1 : 0, o.glass ? 1 : 0, o.glow || 0, o.dull ? 0 : 1); gl.uniform4f(L.Gu, g[0], g[1], g[2], o.a ?? 1); gl.drawElements(gl.TRIANGLES, m instanceof Geo ? m.t : m.n, gl.UNSIGNED_SHORT, 0);
  }

  /* ---------- From a drawing to a shape ---------- */
  // Draws a piece of the character sheet into a picture. box: x, y, width, height on the sheet; k: pixels per unit.
  const picture = (svg, box, k, css = '') => new Promise(ok => { const im = new Image(), [x, y, w, h] = box; im.onload = () => ok(im); im.onerror = () => ok(null); im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${round(w * k)}" height="${round(h * k)}" viewBox="${x} ${y} ${w} ${h}" style="${css}">${svg}</svg>`); });
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = max(1, round(w)); c.height = max(1, round(h)); return c; };
  // How far every point is from the edge of a drawing: more than 0 inside, less outside.
  function edt(on, w, h) {
    const INF = 1e9, g = new Float32Array(w * h), pass = (f, n, out, d) => { const v = new Int32Array(n), z = new Float32Array(n + 1); let k = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < n; q++) { let s; do { s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); } while (s <= z[k] && --k >= 0); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]]; } };
    const f = new Float32Array(max(w, h)), d = new Float32Array(max(w, h)); for (let i = 0; i < w * h; i++) g[i] = on(i) ? 0 : 1e6;
    for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; pass(f, h, 0, d); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; } for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; pass(f, w, 0, d); for (let x = 0; x < w; x++) g[y * w + x] = sqrt(d[x]); } return g;
  }
  function distance(m, w, h) { const a = edt(i => !m[i], w, h), b = edt(i => m[i], w, h), o = new Float32Array(w * h); for (let i = 0; i < w * h; i++) o[i] = m[i] ? a[i] - .5 : .5 - b[i]; return o; }
  // A drawing as a mask: s() is the distance to its edge, f() the same with the holes filled in, row() the stretches it covers at a height.
  function mask(im, box, faint, limb, hood) {
    const pad = 3, [x0, y0] = [floor(box[0]) - pad, floor(box[1]) - pad], w = ceil(box[2]) + pad * 2, h = ceil(box[3]) + pad * 2, c = sheet(w, h), g = c.getContext('2d', { willReadFrequently: true }); if (im) g.drawImage(im, pad, pad, box[2], box[3]);
    const px = g.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) m[i] = px[i * 4 + 3] > (faint ? 20 : 118) ? 1 : 0;
    const out = new Uint8Array(w * h), go = [0]; out[0] = 1; while (go.length) { const i = go.pop(), x = i % w; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < w * h && !out[j] && !m[j]) { out[j] = 1; go.push(j); } }
    const full = out.map(v => 1 - v), S = distance(m, w, h), F = distance(full, w, h), get = A => (x, y) => { x = lim(x + 100 - x0 - .5, 0, w - 1.001); y = lim(y - y0 - .5, 0, h - 1.001); const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * w + i; return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + w] * (1 - u) + A[k + w + 1] * u) * v; };
    const rows = full => { const runs = []; for (let y = 0; y < h; y++) { const r = []; let a = -1; for (let x = 0; x <= w; x++) { const on = x < w && full[y * w + x]; if (on && a < 0) a = x; if (!on && a >= 0) { r.push([a + x0 - 100, x + x0 - 100]); a = -1; } } runs.push(r); } return runs; }, runs = rows(full);
    let l = 1e9, r = -1e9, t = 1e9, b = -1e9; runs.forEach((q, y) => { if (q.length) { t = min(t, y + y0); b = max(b, y + y0 + 1); l = min(l, q[0][0]); r = max(r, q.at(-1)[1]); } });
    // Rows next to each other are averaged where they belong together, so that a round shape has no ridges.
    const along = runs => { const soft = runs.map((q, y) => q.map((e, i) => { let a = 0, c = 0, n = 0; for (let d = -4; d <= 4; d++) { const o = runs[y + d]; if (!o || o.length !== q.length) continue; const s = o[i], k = 5 - abs(d); if (abs(s[0] - e[0]) > 2.2 * abs(d) + .5 || abs(s[1] - e[1]) > 2.2 * abs(d) + .5) continue; a += s[0] * k; c += s[1] * k; n += k; } return [a / n, c / n]; }));
      return y => { y = lim(y - y0 - .5, 0, h - 1.001); const i = y | 0, u = y - i, p = soft[i], q = soft[i + 1]; return p.length === q.length && p.every((e, j) => abs(e[0] - q[j][0]) < 6 && abs(e[1] - q[j][1]) < 6) ? p.map((e, j) => [mix(e[0], q[j][0], u), mix(e[1], q[j][1], u)]) : u < .5 ? p : q; }; };
    // Without the thin things that stick out (ears, horns, spikes): only what a circle with the radius of limb fits into. The lower edge stays as it is.
    const core = () => {
      const all = Uint8Array.from(full); if (hood) runs.forEach((q, y) => { if (q.length > 1) all.fill(1, y * w + round(q[0][0] + 100 - x0), y * w + round(q.at(-1)[1] + 100 - x0)); });
      const grown = Uint8Array.from(all); for (let x = 0; x < w; x++) { let y = h - 1; while (y >= 0 && !all[y * w + x]) y--; if (y + y0 > t + (b - t) * .55) for (y++; y < h; y++) grown[y * w + x] = 1; }
      const pad = new Uint8Array(w * (h + 60)); pad.set(grown); for (let y = h; y < h + 60; y++) pad.set(grown.subarray((h - 1) * w), y * w);
      const d = edt(i => !pad[i], w, h + 60), near = edt(i => d[i] > limb, w, h + 60), O = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) O[i] = all[i] && near[i] <= limb + .5 ? 1 : 0; return { f: get(distance(O, w, h)), row: along(rows(O)) };
    };
    return { s: get(S), f: get(F), row: along(runs), box: [l, t, r, b], empty: r < l, core: limb ? core() : null };
  }
  // Wraps a skin around everything where the field is above 0. field(x, y) gives a function of z. look(p, n, front) gives [u, v, color].
  function skin(field, [x0, y0, z0, x1, y1, z1], s, look) {
    const nx = ceil((x1 - x0) / s) + 1, ny = ceil((y1 - y0) / s) + 1, nz = ceil((z1 - z0) / s) + 1, V = new Float32Array(nx * ny * nz), A = nx, B = nx * ny, id = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], G = new Geo(2048);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const f = field(x0 + i * s, y0 + j * s); for (let k = 0; k < nz; k++) V[i + j * A + k * B] = i && j && k && i < nx - 1 && j < ny - 1 && k < nz - 1 ? f(z0 + k * s) : -1; }
    const C = [0, 1, A, A + 1, B, B + 1, A + B, A + B + 1], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const o = i + j * A + k * B; let n = 0; for (let c = 0; c < 8; c++) if (V[o + C[c]] > 0) n++; if (!n || n === 8) continue; let x = 0, y = 0, z = 0, m = 0;
      for (const [a, b] of E) { const p = V[o + C[a]], q = V[o + C[b]]; if (p > 0 === q > 0) continue; const t = p / (p - q); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; m++; }
      id[o] = pos.length; pos.push([x0 + (i + x / m) * s, y0 + (j + y / m) * s, z0 + (k + z / m) * s]); let gx = 0, gy = 0, gz = 0; for (let c = 0; c < 8; c++) { const v = V[o + C[c]]; gx += c & 1 ? v : -v; gy += c & 2 ? v : -v; gz += c & 4 ? v : -v; } nor.push(unit([-gx, -gy, -gz]));
    }
    const sides = [new Int32Array(pos.length).fill(-1), new Int32Array(pos.length).fill(-1)], get = (v, f) => { if (sides[f][v] < 0) { const [u, w, c] = look(pos[v], nor[v], f === 0); sides[f][v] = G.v(pos[v], nor[v], u, w, c); } return sides[f][v]; };
    const quad = (a, b, c, d, flip) => { a = id[a]; b = id[b]; c = id[c]; d = id[d]; if (a < 0 || b < 0 || c < 0 || d < 0) return; const f = pos[a][2] + pos[b][2] + pos[c][2] + pos[d][2] >= 0 ? 0 : 1, q = [a, b, c, d].map(v => get(v, f)); flip ? G.quad(q[3], q[2], q[1], q[0]) : G.quad(...q); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = i + j * A + k * B, on = V[o] > 0; if (on !== V[o + 1] > 0) quad(o, o - A, o - A - B, o - B, on); if (on !== V[o + A] > 0) quad(o, o - B, o - B - 1, o - 1, on); if (on !== V[o + B] > 0) quad(o, o - 1, o - 1 - A, o - A, on); }
    return G;
  }
  // The colors of a drawing next to each other, front and back, spread a little beyond its edges so that the sides of a shape have a color too.
  function colors(front, rear, all, glass, [l, t, r, b]) {
    const box = [l + 97, t - 3, r - l + 6, b - t + 6], from = [(box[0] - all[0]) * 2, (box[1] - all[1]) * 2, box[2] * 2, box[3] * 2];
    const k = min(2.4, 420 / box[2], 420 / box[3]), w = round(box[2] * k), h = round(box[3] * k), c = sheet(w * 2, h), g = c.getContext('2d');
    [front, rear || front].forEach((im, i) => { if (!im) return; const p = sheet(w, h), q = p.getContext('2d'); q.drawImage(im, ...from, 0, 0, w, h); if (!glass) { q.globalCompositeOperation = 'destination-over'; for (const r of [1.5, 4, 9, 18]) { const was = sheet(w, h); was.getContext('2d').drawImage(p, 0, 0); for (let a = 0; a < 8; a++) q.drawImage(was, cos(a * PI / 4) * r, sin(a * PI / 4) * r); } } g.drawImage(p, i * w, 0); });
    return { tex: texture(c), uv: (x, y, f) => [(lim((x + 100 - box[0]) / box[2], .004, .996) + (f ? 0 : 1)) / 2, lim((y - box[1]) / box[3], .004, .996)] };
  }
  const made = new Map(); // finished shapes by what they are; the oldest are thrown away
  function keep(key, make) { let p = made.get(key); if (p) { made.delete(key); made.set(key, p); return p; } p = make().catch(e => { console.warn('model', key, e); return []; }); made.set(key, p); if (made.size > 160) { const [k, old] = made.entries().next().value; made.delete(k); old.then(a => { if (!gl) return; for (const m of a) { if (m.shared) continue; gl.deleteBuffer(m.mesh.vb); gl.deleteBuffer(m.mesh.ib); if (m.tex) gl.deleteTexture(m.tex); } }); } return p; }
  const breathe = () => new Promise(ok => setTimeout(ok, 0));

  // The head is a rounded ball; masks, beards and glasses follow its surface.
  const HEAD = 87, headOut = (x, y, z) => { const a = abs(x) / 49, b = abs(y - HEAD) / 47, c = abs(z) / 45; return ((a ** 2.35 + b ** 2.35 + c ** 2.35) ** (1 / 2.35) - 1) * 46; };
  const chestOut = (x, y, z) => (hypot(x / 35, z / 21) - 1) * 25;
  const blob = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * .25; }; // two shapes melted together
  const ball = (x, y, z, X, Y, Z, r) => r - hypot(x - X, y - Y, z - Z), rod = (x, y, z, a, b, r, r2 = r) => { const d = add(b, a, -1), p = [x - a[0], y - a[1], z - a[2]], u = lim(dot(p, d) / dot(d, d), 0, 1); return mix(r, r2, u) - hypot(p[0] - d[0] * u, p[1] - d[1] * u, p[2] - d[2] * u); };
  /* Makes a drawing solid. mode:
     round: every row of the drawing becomes a round slice, as deep as it is wide (times k). For hats, balloons, bottles.
     hood:  the same around the whole head, with the opening for the face only in front.
     flat:  a cushion of 2 T thick with round edges. For horns, wings, guitars, shoes.
     wrap:  lies on a round body (out), T thick; whatever sticks out beyond it is a cushion. For glasses, masks, scarves, crowns. */
  async function solid({ art, rear, box, mode = 'round', k = .94, T = 6, z = 0, zf, out = headOut, off = 1.5, ring, all, glass, cell = 2.5, css, extra, side = 6, brim, cut, turn, limb, thin = 5.5, shape, body, bend = 0 }) {
    const [im, ir, only] = await Promise.all([picture(art, box, 2, css), rear ? picture(rear, box, 2, css) : null, shape ? picture(art.replace(shape, ''), box, 2, css) : null]), M = mask(only || im, box, glass, limb, mode === 'hood'), N = M.core || M; if (M.empty) return []; await breathe(); const [l, t, r, b] = M.box, wide = max(...[...Array(ceil(b - t))].map((_, i) => { const q = M.row(t + i); return q.length ? mode === 'hood' ? (q.at(-1)[1] - q[0][0]) / 2 : max(...q.map(x => (x[1] - x[0]) / 2)) : 0; }));
    const deep = mode === 'round' || mode === 'hood' ? wide * k + 6 : mode === 'wrap' || mode === 'around' ? 60 + T : T + 5, zz = zf || (() => z);
    let field = {
      round: (x, y) => { const runs = N.row(y), F = N.f(x, y), S = cut ? M.s(x, y) : F, q = runs.map(([a, b]) => [(a + b) / 2, max(.6, (b - a) / 2)]); return Z => { Z -= z; if (!q.length) return min(F, -.2); let v = -1e9; for (const [c, w] of q) { const d = max(1.6, w * k); v = max(v, (1 - hypot((x - c) / w, Z / d)) * min(w, d)); } return min(v, F + 1.2, Z > 0 ? S + 1.2 : 1e9); }; },
      hood: (x, y) => { const runs = N.row(y), S = M.s(x, y); if (!runs.length) return () => min(N.f(x, y), -.2); const a = runs[0][0], b = runs.at(-1)[1], c = (a + b) / 2, w = (b - a) / 2, d = w * k; return Z => { const v = (1 - hypot((x - c) / w, (Z - z) / d)) * d, behind = Z - z; return min(v, behind > 2 ? S : 1e9); }; },
      flat: (x, y) => { const S = M.s(x, y), zo = zz(x, y), e = max(0, T - S); return Z => T - hypot(e, Z - zo); },
      // The drawing goes around half of the body, and once more behind.
      around: (x, y) => Z => min(M.s(Math.atan2(x, abs(Z)) / (PI / 2) * turn, y), T - abs(out(x, y, Z) - off)),
      wrap: (x, y) => { const S = M.s(x, y), zo = zz(x, y), e = max(0, side - S), far = out === headOut ? hypot(x / 49, (y - HEAD) / 47) : abs(x) / 36; return Z => { const o = out(x, y, Z), on = Z > (all ? -1e9 : -2) ? min(S, T - abs(o - off)) : -9; return max(on, min(side - hypot(e, Z - zo), (far - .93) * 30)); }; },
    }[mode];
    if (body) field = body; if (limb) { const was = field; field = (x, y) => { const f = was(x, y), e = max(0, thin - M.s(x, y)); return Z => max(f(Z), thin - hypot(e, Z)); }; } // what sticks out is a cushion
    const F = extra ? (x, y) => { const f = field(x, y), g = extra(x, y); return Z => max(f(Z), g(Z)); } : field;
    const Q = brim == null ? F : (x, y) => { const f = F(x, y); return Z => min(f(Z), y - brim); }, zr = zf ? [zf(l, t), zf(r, t), zf(0, t), zf(l, b), zf(r, b), zf(0, b)] : [z], lo = min(...zr, mode === 'wrap' && !all ? -8 : 1e9), hi = max(...zr), C = colors(im, ir, box, glass, M.box);
    const G = skin(Q, [l - 6, t - 6, mode === 'wrap' && !all ? lo - side - 4 : lo - deep, r + 6, b + 6, hi + deep], cell, (p, n, f) => { const a = Math.atan2(p[0], abs(p[2])), r = hypot(p[0], p[2]); return [...C.uv(turn ? a / (PI / 2) * turn : bend ? mix(p[0], a / (PI / 2) * r, bend) : p[0], p[1], f), WHITE]; }); return [{ mesh: G.done(), tex: C.tex, glass }];
  }
  // A shape described only by numbers, with one color or a color for every place.
  const clay = (field, box, cell, color) => { const c = typeof color === 'function' ? color : () => color; return { mesh: skin(field, box, cell, (p, n, f) => [0, 0, c(p, n)]).done() }; };

  /* ---------- What a character is made of ---------- */
  const strands = c => (p, n) => { const a = Math.atan2(p[0], p[2]), k = 1 + .055 * sin(a * 17 + p[1] * .05) - .03; return [c[0] * k, c[1] * k, c[2] * k]; };
  // Hair: a cap that follows the head, cut by the drawing in front and running down to the neck behind, plus what is special about each style.
  async function hairOf(style, hex, art, brim) {
    if (!style) return []; const box = [20, -10, 160, 200], im = art ? await picture(art, box, 2) : null, M = mask(im, box), c = rgb(hex), D = hex ? strands(c) : c; await breathe();
    const nape = { 1: 118, 2: 120, 3: 116, 4: 150, 5: 118, 6: 118, 7: 0, 8: 130, 9: 128, 10: 0 }[style] ?? 118, thick = { 3: 9, 8: 9, 10: 7 }[style] || 7;
    const cap = (x, y, S) => z => { const h = headOut(x, y, z), a = Math.atan2(z, abs(x) + 6) / (PI / 2), low = a > 0 ? mix(92, 50, step(0, .5, a)) : mix(92, nape, step(0, .55, -a)), shell = thick - h, F = z > -4 ? min(shell, S * .9) : -9; return max(F, nape ? min(shell, (low - y) * .8, a > .1 ? (z > 14 ? S : 9) : 9) : -9); };
    const curls = style === 3 ? [...Array(46)].map((_, i) => { const y = 1 - (i + .5) / 46 * 1.5, r = sqrt(max(0, 1 - y * y)), a = i * 2.39996; return [cos(a) * r * 49, HEAD - y * 47, sin(a) * r * 45]; }).filter(([x, y, z]) => z > 8 ? y < 58 + (z < 24 ? 14 : 0) : y < 112) : [];
    const special = {
      3: (x, y) => z => { let v = -9; for (const q of curls) v = max(v, ball(x, y, z, q[0], q[1], q[2], 14.5)); return v; },
      4: (x, y) => z => { const u = lim((y - 60) / 100, 0, 1), w = mix(55, 60, u), d = mix(50, 34, u); return min((1 - hypot(x / w, (z + 4) / d)) * 40, 158 - y + 5 * cos(x * .12), y - 40, (y > 70 ? -4 : 6) - z + max(0, abs(x) - 44) * .9, headOut(x, y, z) + 6, 9 - headOut(x, y, z) + max(0, y - 74) * 1.3); },
      5: (x, y) => z => ball(x, y, z, 0, 22, -10, 20),
      6: (x, y) => z => max(rod(x, y, z, [30, 52, -34], [58, 82, -44], 13, 17), rod(x, y, z, [58, 82, -44], [56, 138, -40], 17, 5)),
      7: (x, y) => z => { const r = hypot(y - HEAD, z * .98), a = Math.atan2(z, HEAD - y); return min(12.5 - abs(x) * mix(1, 1.7, lim((r - 50) / 30, 0, 1)), 57 + 27 * cos(lim((a - .15) * .8, -1.6, 1.6)) - r + 2.5 * cos(a * 14), r - 38, (1.02 - a) * 40, (a + 2.1) * 40); },
      8: (x, y) => { const S = M.s(x, y); return z => { const v = 66 - hypot(x, y - 72, z + 8) + 1.6 * sin(x * .32) * cos(y * .3) * cos(z * .3), h = headOut(x, y, z); return min(v, max(10 - z + max(0, abs(x) - 46) * .8, S, 46 - y), z > 0 && abs(x) < 47 && y > 58 ? h > 0 ? 10 - z : 9 : 9); }; },
      9: (x, y) => z => min((1 - hypot(x / mix(56, 59, lim((y - 60) / 70, 0, 1)), (z + 2) / 52)) * 45, 129 - y + (z < 0 ? 0 : -z * .2), y - 30, 16 - z + (y < 55 ? 20 : 0), headOut(x, y, z) + 6, 9 - headOut(x, y, z) + max(0, y - 74) * 1.3),
      10: (x, y) => z => { const u = lim((y - 128) / 50, 0, 1), w = mix(46, 66, u), d = mix(44, 34, u), drape = min((1 - hypot(x / w, (z + 1) / d)) * 36, y - 120, 172 - y - abs(x) * .12), hood = min(9 - abs(headOut(x, y, z)), max(-z + 6, M.s(x, y))); return blob(drape, hood, 8); },
    }[style], all = (x, y) => { const S = M.s(x, y), a = style === 7 || style === 10 ? null : cap(x, y, S), b = special && special(x, y); return z => { const v = a ? b ? blob(a(z), b(z), 5) : a(z) : b(z); return brim ? min(v, max(y - brim, 1.8 - headOut(x, y, z))) : v; }; }; // under a hat only a thin layer is left, so that no bald spot shows between the two
    const wide = { 4: 66, 6: 80, 8: 72, 9: 64, 10: 74 }[style] || 66, low = { 4: 170, 6: 148, 8: 142, 9: 136, 10: 178 }[style] || 128; return [clay(all, [-wide, { 5: -4, 7: -2, 8: 0 }[style] ?? 16, { 6: -68, 7: -90, 8: -80 }[style] || -64, wide, low, { 7: 74, 8: 66 }[style] || 62], 2.6, D)];
  }
  // Hats that a plain round slice would get wrong.
  const CUSTOM = {
    santa: (a, b) => [clay((x, y) => z => blob(min((1 - hypot(x / 51, (y - 56) / 48, z / 48)) * 48, 62 - y), max(rod(x, y, z, [22, 20, 0], [56, 26, -4], 21, 12), rod(x, y, z, [56, 26, -4], [66, 46, -4], 12, 8)), 8), [-58, 0, -56, 80, 66, 56], 2.6, rgb(a)), clay((x, y) => z => max(9 - hypot(hypot(x, z * 1.05) - 50, y - 55), ball(x, y, z, 67, 55, -4, 11)), [-66, 40, -64, 84, 72, 64], 2.6, rgb(b))],
    nightcap: (a, b) => { const A = rgb(a), B = rgb(b), tip = [[14, 14, 0], [58, 30, -4], [70, 66, -4]]; return [clay((x, y) => z => blob(min((1 - hypot(x / 51, (y - 56) / 50, z / 48)) * 48, 62 - y), max(rod(x, y, z, tip[0], tip[1], 24, 14), rod(x, y, z, tip[1], tip[2], 14, 6)), 9), [-58, -14, -56, 84, 76, 56], 2.4, p => { const s = p[0] > 52 ? p[1] - 4 : p[1] + p[0] * .42; return ((s + 200) / 9 | 0) % 2 ? A : B.map((v, i) => v * .75 + A[i] * .25); }), clay((x, y) => z => max(8 - hypot(hypot(x, z * 1.05) - 50, y - 55), ball(x, y, z, 70, 72, -4, 11)), [-66, 40, -64, 86, 88, 64], 2.6, B)]; },
    halo: (a, b) => [clay((x, y) => z => 4.2 - hypot(hypot(x, z) - 34, y - 14), [-46, 4, -46, 46, 24, 46], 2.4, rgb(a))],
    space: (a, b) => { const ring = clay((x, y) => z => 6.5 - hypot(hypot(x, z) - 42, (y - 141) * 1), [-56, 128, -56, 56, 154, 56], 2.6, rgb(a)), dome = clay((x, y) => z => 66 - hypot(x, y - 86, z), [-72, 14, -72, 72, 142, 72], 4, rgb(b)); return [ring, { ...dome, a: .2, late: 1 }]; },
    grad: (a, b) => { const A = rgb(a), B = rgb(b), K = A.map(v => v * .8); return [clay((x, y) => z => { const s = (abs(x) + abs(z)) * .707; return min(49 - s, 3.4 - abs(y - 25)); }, [-74, 16, -74, 74, 34, 74], 2.6, A), clay((x, y) => z => min((1 - hypot(x / 51, z / 47)) * 47, y - 27, 58 - y, 100), [-58, 22, -54, 58, 64, 54], 2.6, K), clay((x, y) => z => max(rod(x, y, z, [0, 21, 0], [50, 23, 22], 2.6), rod(x, y, z, [50, 23, 22], [53, 56, 24], 2.4), rod(x, y, z, [53, 56, 24], [53, 66, 24], 5, 6.5)), [-8, 12, -10, 64, 78, 36], 2, B)]; },
  };
  // apart: pieces of the drawing (by what they contain) that get a shape of their own.
  // limb: see mask(). Things that stick out of a hat are flat; only the hat itself is round.
  const RING = (x, y, z) => hypot(x, z * 1.06) - 51 - (52 - y) * .1, FLAT = (T, z = 0) => ({ mode: 'flat', T, z }), GEAR = /<g transform[^>]*><path fill-rule[^>]*><\/g>/;
  const brimmed = (color, w, d, y0, up, T = 2.8) => clay((x, y) => z => { const r = hypot(x / w, z / d); return min((1 - r) * 40, T - abs(y - y0 + (x / w) ** 2 * up - (z / d) ** 2 * 5)); }, [-w - 5, y0 - up - 8, -d - 5, w + 5, y0 + 12, d + 5], 2.6, rgb(color));
  const HATS = {
    crown: { mode: 'around', turn: 48.5, T: 3.2, off: 0, out: RING }, headband: { mode: 'around', turn: 47, T: 3.2, off: 8 }, ninja: { mode: 'around', turn: 45, T: 3.4, off: 8, apart: [[/<path d="M148 58[^>]*>/, FLAT(3, -4)]] }, phones: { mode: 'flat', T: 8 }, antenna: { mode: 'flat', T: 6 }, horns: { mode: 'flat', T: 9 }, antlers: { mode: 'flat', T: 6 },
    flower: { mode: 'flat', T: 7, z: 26 }, bow: { mode: 'flat', T: 9, z: 6 }, ears: { mode: 'flat', T: 8 }, pirate: { k: .52 }, cowboy: { k: .82, apart: [[/<path d="M22 36[^>]*>/, null]], plus: c => [brimmed(shade(c.a, -.2), 80, 62, 60, 25)] }, viking: { apart: [[/<path d="M50 34Q22[^>]*>/, { mode: 'flat', T: 9 }]] }, knight: { apart: [[/<path d="M100 22Q96-18[^>]*>/, { mode: 'flat', T: 6, z: -6 }]] }, dino: { limb: 12, bare: /<g class="jaw">.*?<\/g>/, apart: [[/<path d="M64 14 58-10[^>]*>/, null]], plus: c => [spikes(rgb(c.b), 2)] },
    police: { apart: [[/<path d="M56 58H144[^>]*>/, null]], plus: () => [bill('#23252f', 55), clay((x, y) => z => min(2.6 - abs(hypot(x / 51, z / 49) * 50 - 50), 7 - abs(y - 51)), [-56, 40, -54, 56, 62, 54], 2.4, rgb('#23252f'))] }, hardhat: { plus: c => [bill(shade(c.a, -.2), 55), clay((x, y) => z => min(4.5 - abs(hypot((y - 58) / 1, z) - 49) , 9 - abs(x), 50 - y), [-12, 2, -58, 12, 54, 58], 2.4, rgb(shade(c.a, -.12)))] },
    cap: { apart: [[/<path d="M92 56Q150 48[^>]*>/, null], [/<circle cx="100" cy="20"[^>]*>/, null]], swap: ['translate(80 42)', 'translate(100 40)'], body: (x, y) => z => min((1 - hypot(x / 54.5, (y - 63) / 45, z / 51.5)) * 46, 63 - y), plus: c => [bill(shade(c.a, -.2), 56), clay((x, y) => z => ball(x, y * 1.3, z, 0, 18 * 1.3, 0, 6), [-10, 8, -10, 10, 28, 10], 1.8, rgb(c.b))] },
  };
  // The peak of a cap: joined to the hat above the forehead, a little lower at both sides than in the middle.
  const bill = (color, y0) => clay((x, y) => z => { const r = hypot(x / 45, max(0, z - 30) / 54); return min((1 - r) * 40, 2.9 - abs(y - y0 - (z - 40) * .1 - x * x * .0048), z - 24); }, [-50, y0 - 8, 18, 50, y0 + 24, 90], 2.4, rgb(color));
  // A ridge of spikes from the forehead over the head and down the back.
  const spikes = (color, top) => clay((x, y) => z => { let v = -9; for (let i = 0; i < 6; i++) { const a = (24 - i * 27) * DEG, s = sin(a), c = -cos(a), r = 1 / hypot(c / (c < 0 ? HEAD - top : 58), s / 53); v = max(v, rod(x, y, z, [0, HEAD + c * (r - 5), s * (r - 5)], [0, HEAD + c * (r + 17), s * (r + 17)], 9, 1.5)); } return v; }, [-16, top - 24, -90, 16, 160, 70], 2.5, color);
  // Where the parts of a drawing that count as flames sit; they burn on their own.
  const unfire = s => { const spots = []; return [s.replace(/<path class="flame"[^>]*?d="([^"]+)"[^>]*>|<path d="([^"]+)" class="flame"[^>]*>/g, (e, a, b) => { for (const m of (a || b).matchAll(/M\s*(-?[\d.]+)[ ,]*(-?[\d.]+)\s*H\s*(-?[\d.]+)/g)) spots.push([(+m[1] + +m[3]) / 2, +m[2], abs(m[3] - m[1]) / 2]); return ''; }), spots]; };
  async function hatOf(id, art, brim) {
    const c = cut(id), own = CUSTOM[c.s]; if (own) return own(c.a, c.b); const box = [-30, -70, 260, 250], css = '', rear = Rig.hatBack(id, art, brim), o = HATS[c.s] || HATSETS[c.s] || {};
    const more = []; for (const [q, how] of o.apart || []) { const e = q.exec(art); if (!e) continue; art = art.replace(q, ''); if (how) more.push(...await solid({ art: `<defs>${(/<defs>(.*?)<\/defs>/s.exec(art) || ['', ''])[1]}</defs>` + e[0], box, ...how })); }
    if (o.swap) art = art.replaceAll(...o.swap); if (o.plus) more.push(...o.plus(c)); const from = o.bare ? art.replace(o.bare, '') : art; // bare: what is only there in front; same: the back looks like the front
    return [...await solid({ art, rear: o.same ? null : o.apart || o.bare ? Rig.hatBack(id + '-', from, brim) : rear, box, css, bend: c.p !== 'plain' && !isEmblem(c.p) ? .6 : 0, ...(brim > 900 ? { mode: 'hood', k: .95 } : {}), ...o }), ...more];
  }
  // Settings for single hats, back items and pets of the passes, by name.
  const HATSETS = {
    'p-gods-medusa': FLAT(12), 'p-neon-mohawk': FLAT(13), 'p-learner-book': { k: .55 }, 'p-crystal-tiara': { mode: 'around', turn: 46, T: 3, off: 0, out: RING }, 'p-super-cowl': { apart: [[/<path d="M58 30 68-18[^>]*>/, FLAT(7)]] }, 'p-toys-duck': { limb: 9 }, 'p-cops-cone': { same: 1 }, 'p-ocean-kraken': { limb: 10 }, 'p-ocean-bigwave': { limb: 16, thin: 9 },
    'p-space-planet': { apart: [[/<path d="M62 26Q20[^>]*>/, null]], plus: () => [clay((x, y) => z => { const X = x * .9 - (y - 18) * .43, Y = x * .43 + (y - 18) * .9 + z * .2; return 3.6 - hypot((hypot(X, z) - 59) * .5, Y); }, [-72, -26, -72, 72, 62, 72], 2.8, rgb('#c9b8ff'))] },
    'p-dino-rexhood': { limb: 12, thin: 7, bare: /<path d="M58 50 63 62[^>]*>/, apart: [[/<path d="M70 6 62-20[^>]*>/, null]], plus: () => [spikes(rgb('#1f7a4a'), -8)] }, 'p-west-sheriff': { k: .84, apart: [[/<path d="M10 40Q44 62[^>]*>/, null]], plus: () => [brimmed('#9a5f2c', 90, 66, 61, 24)] }, 'p-west-cactus': { apart: [[/<path d="M66 36Q42 38[^>]*>/, FLAT(7.5)]] }, 'p-robots-gears': { apart: [[GEAR, FLAT(4, 6)], [GEAR, FLAT(4, -6)]] }, 'p-robots-monitor': { limb: 8 },
    'p-knights-jousting': { apart: [[/<path d="M96 14Q60 0[^>]*>/, FLAT(8)]] }, 'p-knights-coif': { shape: /<circle r="6"[^>]*>/g }, 'p-dragon-nest': { apart: [[/<path d="M72 20 66-18[^>]*>/, FLAT(5)], [/<g class="mug">.*?<\/g>/, FLAT(6, 31)]] }, 'p-dragon-skull': { limb: 14, thin: 7 }, 'p-dragon-hood': { limb: 13, thin: 7 }, 'p-dragon-flame': { limb: 16, thin: 8 }, 'p-ninja-horned': { apart: [[/<path d="M100 32Q66 26[^>]*>/, FLAT(3.6, 41)], [/<circle cx="100" cy="24"[^>]*>/, FLAT(5, 44)]] }, 'p-gods-hermes': { limb: 8.5, thin: 5 },
    't-nightowl': { limb: 14, thin: 7 }, 't-samurai': { apart: [[/<path d="M100 34Q70 26[^>]*><[^>]*>/, FLAT(3.8, 42)]] }, 't-jester': { apart: [[/<path d="M50 58Q36 34[^>]*>/, FLAT(13)]] }, 't-rockstar': { limb: 15, thin: 8 }, 't-vampire': { apart: [[/<path d="M50 60Q20 30[^>]*>/, FLAT(5)], [/<path d="M46 48Q30 30[^>]*>/, FLAT(3.6, 3.4)]] }, 't-phoenix': { limb: 16, thin: 8 }, 't-gladiator': { apart: [[/<path d="M84 14Q70-34[^>]*><[^>]*>/, FLAT(8)]] },
    't-butterfly': { mode: 'around', turn: 47, T: 4, off: 8, apart: [[/<g transform="translate\(100 28\)[^]*?<\/g>/, FLAT(4)]] }, 't-soccer': { limb: 13, thin: 5 }, 't-gamer': { apart: [[/<path d="M64 26 54-12[^>]*><[^>]*>/, FLAT(6)], [/<path d="M46 88Q40 14[^>]*>/, FLAT(6)]] }, 't-dj': { apart: [[/<path d="M42 92Q34 6[^>]*>/, FLAT(7)]] }, 't-yeti': { apart: [[/<path d="M44 34Q22 24[^>]*><[^>]*>/, FLAT(8)]] }, 't-acrobat': { mode: 'around', turn: 47, T: 4, off: 8, apart: [[/<path d="M100 40Q70 10[^>]*>/, FLAT(5, -4)], [/<path d="M100 40Q84 16[^>]*>/, FLAT(4, 4)]] },
  }, BACKS = { surfboard: { T: 4, z: -32 }, cape: { T: 2.6, zf: (x, y) => -25 - (y - 134) * .06 + x * x * .0016 }, wings: { T: 3.2, zf: x => -24 - abs(x) * .34 }, pack: { T: 15, z: -33 }, guitar: { T: 7, z: -30 }, balloon: { mode: 'round', k: 1, z: -14 }, sack: { mode: 'round', k: .8, z: -30 }, tail: { T: 7, z: -14 } }, NECKS = { lei: { T: 3.6, off: 3, side: 3 }, scarf: { T: 5.5, off: 3.5, side: 5 }, apron: { T: 2.6, off: 3, side: 3 }, stetho: { T: 3, off: 2.6 } };
  async function backOf(id, art) { const c = cut(id); if (c.s === 'jet' || propOf(c.s)?.jet) return Things.jet(...(c.s === 'jet' ? [c.p === 'gold' ? '#f2b90f' : '#' + c.a, '#' + c.b, shade(c.a, -.2)] : ['#e0252f', '#ffd21f', '#8e1526', true])); const o = BACKS[c.s] || {}, T = o.T || 6.5; return solid({ art, box: [-60, -10, 320, 310], mode: 'flat', T, z: -22 - T, ...o }); }
  async function neckOf(id, art) { const c = cut(id); return solid({ art, box: [40, 116, 120, 130], mode: 'wrap', T: 3.4, off: 1.6, out: chestOut, side: 3.2, ...NECKS[c.s] }); }
  async function maskOf(id, art, css) {
    const c = cut(id), hairy = /^(beard|stache)$/.test(c.s) || c.s[0] === 'b' && c.s[1] === '-', plain = /^(round|square|shades|star|heart|goggles|three|snorkel|monocle|visor|sleepmask|cateye|flowers)$/.test(c.s), arms = plain && c.s !== 'monocle' && c.s !== 'visor';
    return solid({ art, css, box: [10, -30, 180, 200], mode: 'wrap', glass: !hairy, cell: 2.1, T: hairy ? 5.5 : plain ? 2.7 : 3, off: hairy ? 3 : plain ? 3.6 : 2.2, side: hairy ? 9 : 7, z: hairy ? 16 : 4, extra: arms ? (x, y) => z => rod(abs(x), y, z, [50.5, 89, 22], [51.5, 89, -4], 2.6) : null });
  }
  // low: under long trousers only the foot of a boot is built, so its shaft can't stick out of the leg.
  const shoeOf = (id, art, low) => solid({ art: `<g transform="translate(100 0)">${art.replace(/<path d="M-12 4-7 16-2 4Z[^>]*>/, '')}</g>`, box: low ? [70, -14, 66, 40] : [70, -44, 66, 70], mode: 'flat', T: 10.5, cell: 1.7 }).then(a => a.map(m => ({ ...m })));

  let headMesh; const headShape = () => headMesh ||= skin((x, y) => z => blob(-headOut(x, y, z), max(ball(abs(x), y, z * 1.5, 49, 94, 0, 10), -9), 4), [-64, 34, -50, 64, 140, 50], 2.5, (p, n, f) => f ? [(p[0] + 60) / 120, (p[1] - 36) / 104, WHITE] : [0, 0, WHITE]).done();
  let bareMesh; const bareShape = () => bareMesh ||= skin((x, y) => z => -headOut(x, y, z), [-54, 34, -50, 54, 140, 50], 2.5, (p, n, f) => f ? [(p[0] + 60) / 120, (p[1] - 36) / 104, WHITE] : [0, 0, WHITE]).done();
  // The face in layers, side by side: skin details, eyes, pupils, eyelids, mouth, open mouth.
  const FW = 120, FH = 104, FK = 2.2;
  function faceArt(P) {
    const box = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); box.innerHTML = P.look; const cutOut = q => { const e = [...box.querySelectorAll(q)], s = e.map(x => x.outerHTML).join(''); e.forEach(x => x.remove()); return s; }, talk = cutOut('.mouth-talk'), mouth = cutOut('.mouth'), eyes = cutOut('.eyes');
    const cells = [box.innerHTML, `<g class="e1">${eyes}</g>`, `<g class="e2">${eyes}</g>${/class="pup"/.test(box.innerHTML) ? '' : ''}`, `<g class="e3">${eyes}</g>`, mouth, talk]; return `<style>.mouth-talk{opacity:1}.e1 .pup,.e1 .pup~*{visibility:hidden}.e2,.e3{visibility:hidden}.e2 .pup{visibility:visible}.e3 .pup~*{visibility:visible}</style>` + cells.map((s, i) => `<svg x="${i * FW}" y="0" width="${FW}" height="${FH}" viewBox="40 36 ${FW} ${FH}">${s}</svg>`).join('');
  }
  async function faceOf(P) { const im = await picture(faceArt(P), [0, 0, FW * 6, FH], FK, `--skin:${P.SK};--nose:${P.dk}`); return [{ im, shared: 1 }]; }
  // Cloth: front, back and the plain pattern next to each other, for the body and the sleeves.
  const CL = [38, 118, 124, 146], CW = CL[2] * 3, CM = 100 - CL[0];
  // A pattern is laid around the body by its real length, so it is never stretched at the sides. Drawings that reach from side to side (belts, armor) are eased in to end at the seam.
  const ARC = (() => { const n = 12, o = [0], q = a => [abs(cos(a)) ** .86, .62 * abs(sin(a)) ** .86]; let p = q(PI / 2); for (let k = 1; k <= n / 2; k++) { let l = o[k - 1]; for (let i = 1; i <= 8; i++) { const v = q(PI / 2 - (k - 1 + i / 8) / n * PI); l += hypot(v[0] - p[0], v[1] - p[1]); p = v; } o.push(l); } return o; })();
  const lay = (k, w, art) => { const x = ARC[abs(k)] * w, e = ARC[6] * w, s = w * .5; return Math.sign(k) * (art && x > s ? s + (x - s) * (w - s) / (e - s) : x); };
  async function cloth(front, rear, plain, key) { const [x, y, w, h] = CL, im = await picture([front, rear, plain].map((s, i) => `<svg x="${i * w}" y="0" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">${s}</svg>`).join(''), [0, 0, w * 3, h], 2); const c = sheet(w * 6, h * 2); if (im) c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return [{ mesh: { n: 0 }, tex: texture(c) }]; }
  const looks = new Map();
  // Everything one character needs. Comes back at once; the parts drop in as soon as they are ready.
  function dress(a) {
    const key = JSON.stringify([a.skin, a.face, a.look, a.hair, a.hairC, a.shirt, a.pants, a.shoes, a.glasses, a.hat, a.back, a.neck]); let F = looks.get(key); if (F) { looks.delete(key); looks.set(key, F); return F; }
    const P = partsOf(a), pid = baseId(a.pants), pc = cut(pid), sid = baseId(a.shirt), sc = cut(sid), sh = P.sh, bg = f => `<rect x="0" y="80" width="200" height="220" fill="${f}"/>`; P.look = P.bare;
    F = { P, skin: rgb(P.SK), dark: rgb(P.dk), shirt: sc.s, pants: pc.s, long: !!sh.arm && !/Q60 158/.test(sh.arm), arm: !!sh.arm, sArt: !!themeOf(cut(a.shirt).s) || /^(robe|armor)$/.test(sc.s), pArt: !!themeOf(cut(a.pants).s), hood: P.brim > 900 && a.hat, noEar: P.brim > 900 && a.hat || !!P.hairBack && [4, 8, 9, 10].includes(a.hair), parts: {}, jets: [], ready: false, sleeve: rgb(P.sleeve[0] === '#' ? P.sleeve : '#888888'), leg: rgb(pc.a) };
    const defs = `<defs>${sh.defs}</defs>`, pants = drawPants(a.pants), pd = (/<defs>(.*?)<\/defs>/s.exec(pants) || ['', ''])[1], pf = (/fill="([^"]+)"/.exec(pants.replace(/<defs>.*?<\/defs>/s, '')) || [])[1] || '#' + pc.a, clean = s => s.replace(/<rect x="65" y="203"[^>]*>/, '').replace(/M69 206V([\d.]+)M131 206V[\d.]+"/, 'M58.500 190V280M141.500 190V280"').replace('M62 232H78V250H62ZM122 232H138V250H122Z', 'M48 229H69V247H48ZM131 229H152V247H131Z').replace(/<path d="M65 204[^>]*>/g, '').replace(/<path d="M66 204[^>]*>/g, '');
    const robe = sc.s === 'robe', deco = sh.deco.replace(/<path d="M65 196H135L141 246[^>]*>/, ''), tone = shade(pc.a, -.18), bib = P.bib ? `<defs>${pd}</defs><path d="M30 187H170V240H30Z" fill="${pf}"/><path d="M81 162 77 128M119 162 123 128" stroke="${tone}" stroke-width="7.5"/><path d="M78 158Q78 156 80 156H120Q122 156 122 158V190H78Z" fill="${pf}"/><path d="M78 190V158Q78 156 80 156H120Q122 156 122 158V190M30 188H78M122 188H170" fill="none" stroke="${tone}" stroke-width="2.2"/><path d="M90 170H110V182Q100 188 90 182Z" fill="${tone}"/><circle cx="82.500" cy="162" r="3.600" fill="#${pc.b}"/><circle cx="117.500" cy="162" r="3.600" fill="#${pc.b}"/>` : '', bibBack = P.bib ? `<defs>${pd}</defs><path d="M77 128 114 190M123 128 86 190" stroke="${tone}" stroke-width="7.5"/><path d="M30 187H170V240H30Z" fill="${pf}"/><path d="M30 188H170" stroke="${tone}" stroke-width="2.2"/>` : '';
    const jobs = { face: () => keep('f' + P.SK + a.look + '|' + a.face, () => faceOf(P)), shirt: () => keep('s' + a.shirt + (P.bib ? a.pants : ''), () => cloth(defs + bg(sh.fill) + deco + bib, defs + bg(sh.fill) + Rig.shirtBack(sh) + (robe ? `<path d="M40 186H160V197H40ZM40 240H160V248H40Z" fill="#${sh.b}"/>` : '') + bibBack, defs + bg(sh.fill))), pants: () => keep('p' + a.pants, () => cloth(`<defs>${pd}</defs>` + bg(pf) + clean(pants), `<defs>${pd}</defs>` + bg(pf) + (pc.p === 'side' || pc.s === 'cargo' ? clean(pants) : ''), `<defs>${pd}</defs>` + bg(pf))) };
    if (a.hair) { const h = hair(a.hair, hairHex(a.hairC)); if (P.hairBack || P.hairFront) jobs.hair = () => keep('h' + a.hair + hairHex(a.hairC) + '|' + (a.hair === 8 && P.brim ? '' : P.brim || ''), () => hairOf(a.hair, hairHex(a.hairC), h.front, P.brim)); }
    if (P.hat) jobs.hat = () => keep('H' + a.hat, () => hatOf(a.hat, P.hat, P.brim)); if (a.glasses) jobs.mask = () => keep('g' + a.glasses + P.SK, () => maskOf(a.glasses, drawGlasses(a.glasses), `--skin:${P.SK};--nose:${P.dk}`));
    const low = !/^(shorts|skirt)$/.test(pc.s) && /^(boot|high)$/.test(cut(baseId(a.shoes)).s); F.thin = low ? 13 : { boot: 25, high: 25 }[cut(baseId(a.shoes)).s] || 0; jobs.shoe = () => keep('o' + a.shoes + low, () => shoeOf(a.shoes, drawShoes(a.shoes, 1), low)); if (cut(baseId(a.shoes)).s === 'rocket') F.boots = 1;
    for (const k of ['back', 'neck']) if (a[k]) { const e = drawExtra(a[k]); if (e.back) { const [s, spots] = unfire(e.back); for (const q of spots) F.jets.push([q[0] - 100, q[1], q[2]]); jobs['b' + k] = () => keep('b' + a[k], () => backOf(a[k], s)); } if (e.front) jobs['n' + k] = () => keep('n' + a[k], () => neckOf(a[k], e.front)); }
    if (sc.s === 'hoodie') jobs.collar = () => keep('hd' + sc.a, async () => [clay((x, y) => z => blob(7 - hypot(hypot(x, (z + 5) * 1.15) - 20, y - 137 - z * .16), min(9 - abs(z + 22), (1 - hypot(x / 21, (y - 150) / 17)) * 16), 6), [-34, 122, -36, 34, 176, 24], 2.6, rgb(sh.dk))]);
    F.hover = !!(F.jets.length || F.boots); F.jobs = jobs; looks.set(key, F); if (looks.size > 48) looks.delete(looks.keys().next().value);
    F.done = Promise.all(Object.entries(jobs).map(async ([k, f]) => { F.parts[k] = await f(); })).then(() => { F.ready = true; F.at = performance.now(); }); return F;
  }

  /* ---------- Soft parts, put together again for every picture ---------- */
  const cloths = { skin: new Geo(3000), shirt: new Geo(3000), pants: new Geo(3000) };
  // Rings of points joined to a skin. Each ring: middle, half width, half depth (as arrows), then the height on the drawing. Front and back have their own picture.
  function loft(G, rings, art, box = 1) {
    const n = 12, rows = [], pt = (r, a) => { const c = cos(a), v = sin(a), s = abs(v) < 1e-9 ? 0 : v, e = box; const x = Math.sign(c) * abs(c) ** e, z = Math.sign(s) * abs(s) ** e; return [r[0][0] + r[1][0] * x + r[2][0] * z, r[0][1] + r[1][1] * x + r[2][1] * z, r[0][2] + r[1][2] * x + r[2][2] * z]; };
    for (let f = 0; f < 2; f++) { let prev = null; rings.forEach((r, i) => { const up = rings[max(0, i - 1)], dn = rings[min(rings.length - 1, i + 1)], row = []; for (let k = 0; k <= n; k++) { const a = PI * (f + k / n), p = pt(r, a), du = add(pt(dn, a), pt(up, a), -1), ds = add(pt(r, a + .08), pt(r, a - .08), -1), nn = unit(cross(du, ds)), out = add(p, r[0], -1), N = dot(nn, out) < -1e-6 ? [-nn[0], -nn[1], -nn[2]] : nn, x = lay(k - 6, r[4], art), u = CM + CL[2] * f - x; row.push(G.v(p, N, lim(u / CW, (f ? CL[2] : 0) / CW + .002, (f ? 2 : 1) * CL[2] / CW - .002), lim((r[3] - CL[1]) / CL[3], .003, .997))); } if (prev) for (let k = 0; k < n; k++) G.quad(prev[k], prev[k + 1], row[k + 1], row[k]); prev = row; }); }
  }
  // A line with a rounded corner: from a over j to e.
  function bend(a, j, e, soft = 12) { const d1 = add(j, a, -1), d2 = add(e, j, -1), l1 = hypot(...d1) || .01, l2 = hypot(...d2) || .01, u1 = unit(d1), u2 = unit(d2), r = min(soft, l1 * .7, l2 * .7), p1 = add(j, u1, -r), p2 = add(j, u2, r); return { l1, l: l1 + l2, end: u2, at(s) { if (s <= l1 - r) return [add(a, u1, s), u1]; if (s >= l1 + r) return [add(j, u2, s - l1), u2]; const u = (s - l1 + r) / (2 * r), q = mix3(mix3(p1, j, u), mix3(j, p2, u), u), t = add(mix3(j, p2, u), mix3(p1, j, u), -1); return [q, hypot(...t) < .05 ? u2 : unit(t)]; } }; }
  // A tube along such a line. list: [distance, thickness]. uv(angle, distance) finds the place on the cloth. Returns the sideways arrow at the end.
  function tube(G, path, list, side, uv, n = 12) {
    let S = side, prev = null; list.forEach(([s, r], i) => { const [c, T] = path.at(s); S = add(S, T, -dot(S, T)); if (hypot(...S) < .05) S = add([0, 0, 1], T, -T[2]); S = unit(S); const F = cross(T, S), a = list[max(0, i - 1)], b = list[min(list.length - 1, i + 1)], sl = b[0] - a[0] ? lim((a[1] - b[1]) / (b[0] - a[0]), -4, 4) : 0, row = [];
      for (let j = 0; j <= n + 1; j++) { const f = j <= n / 2, k = f ? j : j - 1, w = k / n * TAU, x = cos(w), z = k % (n / 2) ? -sin(w) : 0, d = [S[0] * x + F[0] * z, S[1] * x + F[1] * z, S[2] * x + F[2] * z], q = uv ? uv(x, z, s, w, f) : [0, 0]; row.push(G.v(add(c, d, r), unit(add(d, T, sl)), q[0], q[1])); } if (prev) for (let k = 0; k <= n; k++) if (k !== n / 2) G.quad(prev[k], prev[k + 1], row[k + 1], row[k]); prev = row; }); return S; // front and back have a picture each, so they don't share the points in between
  }
  const ends = (r, from, to, a = 1, b = 1) => [...(a ? [[from - r, .1], [from - r * .86, r * .5], [from - r * .5, r * .86]] : []), [from, r]].concat([[to, r]], b ? [[to + r * .5, r * .86], [to + r * .86, r * .5], [to + r, .1]] : []);
  function orb(G, c, X, Y, Z, n = 10) { let prev = null; for (let i = 0; i <= 7; i++) { const a = i / 7 * PI, row = []; for (let k = 0; k <= n; k++) { const b = k / n * TAU, x = sin(a) * cos(b), y = -cos(a), z = sin(a) * sin(b), p = [0, 1, 2].map(q => X[q] * x + Y[q] * y + Z[q] * z), lx = dot(X, X), ly = dot(Y, Y), lz = dot(Z, Z); row.push(G.v(add(c, p), unit([0, 1, 2].map(q => X[q] * x / lx + Y[q] * y / ly + Z[q] * z / lz)))); } if (prev) for (let k = 0; k < n; k++) G.quad(prev[k], prev[k + 1], row[k + 1], row[k]); prev = row; } }
  const scaled = (v, k) => [v[0] * k, v[1] * k, v[2] * k];

  // Puts the body together from the joints J (see joints() in js/rig.js).
  const TORSO = [[212.6, 8, 5], [212.4, 35.6, 21.6], [206, 36, 22.4], [196, 35.4, 22.2], [184, 34.8, 22], [172, 34.4, 21.8], [160, 34.2, 21], [150, 33.6, 20], [143, 31.6, 18.4], [138, 27.4, 16], [134.6, 21, 13], [133, 13, 10]], TUCKED = [[213, 33.8, 20.9], [206, 34.6, 21.6], [196, 34.8, 21.9], ...TORSO.slice(4)], HIPS = [[199, 32.5, 19], [206, 34, 21], [214, 34, 21], [221, 31, 19], [226, 24, 15], [228.5, 10, 7]];
  function body(F, J) {
    const { skin: sk, shirt, pants } = cloths; sk.reset(); shirt.reset(); pants.reset(); const { H, M, K, d1, d2, rh, rs } = J, robe = F.shirt === 'robe', skirt = F.pants === 'skirt';
    const spine = y => { if (y >= 206) return [add(H, d1, y - 206), d1, rh]; if (y <= 150) return [add(K, d2, y - 150), d2, rs]; const u = (206 - y) / 56, a = 2 * (u - .5) * (u - 1), b = -4 * u * (u - 1), c = 2 * u * (u - .5), da = 4 * u - 3, db = 4 - 8 * u, dc = 4 * u - 1, p = [0, 1, 2].map(i => a * H[i] + b * M[i] + c * K[i]), t = unit([0, 1, 2].map(i => -(da * H[i] + db * M[i] + dc * K[i]))); return [p, t, unit(mix3(rh, rs, u))]; };
    const slice = ([y, w, d], wide = 1) => { const [c, dn, r0] = spine(y), F = unit(cross(r0, dn)), R = cross(dn, F); return [c, scaled(R, w * wide), scaled(F, d * wide), y, w]; };
    loft(shirt, (F.pants === 'overall' && !robe ? TUCKED : TORSO).map(q => slice(q)), F.sArt, .86);
    // hips
    const hf = J.hf, dn = J.hd, hr = J.hr; if (!robe || !skirt) loft(pants, HIPS.map(([y, w, d]) => [add(H, dn, y - 206), scaled(hr, w), scaled(hf, d), y, w]), F.pArt, .86);
    // legs
    const wrap = { baggy: 1, flare: 1, cargo: 1 }[F.pants]; for (const [k, m] of [['L', -1], ['R', 1]]) {
      const l = J.legs[k], p = bend(l.a, l.j, l.e, 13), end = p.l, from = skirt ? 0 : F.pants === 'shorts' ? 24 : end - 14, r = s => s > end - F.thin ? 5.5 : 9.6; tube(sk, p, [6, 12, 18, 24, 29, 33, 37, 42, 48, 55].filter(s => s >= from && s < end - 3).map(s => [s, r(s)]).concat(ends(r(end - 2), end - 2, end - 2, 0, 1)), hr); // no skin under cloth, and a thin leg inside a boot
      if (!skirt) { const stop = F.pants === 'shorts' ? min(end, 33) : end - 3.5, wide = s => { const u = lim(s / p.l, 0, 1); return F.pants === 'flare' ? 14.4 + max(0, u - .45) * 10 : F.pants === 'baggy' ? 14.8 + 2.2 * step(0, .4, u) : F.pants === 'cargo' ? 15 : F.pants === 'shorts' ? 14.6 + u * 2.5 : 14.4 - u * 1.2; }, list = [[-6, 13], [2, 14.2]]; for (let i = 1; i <= 9; i++) list.push([mix(2, stop, i / 9), wide(mix(2, stop, i / 9))]); list.push([stop, 9]); tube(pants, p, list, hr, (x, z, s, w, f) => { const X = m * 19 + Math.asin(lim(x, -1, 1)) * 14.4; return [(f ? CM + X : CL[2] + CM - X) / CW, lim((206 + s / p.l * 64 - CL[1]) / CL[3], 0, .997)]; }); }
    }
    // a skirt or the lower half of a robe hangs from the hips and follows the knees
    if (skirt || robe) { const q = ['L', 'R'].map(k => { const { a, j, e } = J.legs[k]; return add(add(a, add(j, a, -1), 1.05), add(e, j, -1), .2); }), c = scaled(add(q[0], q[1]), .5), dx = add(q[1], q[0], -1), ex = abs(dot(dx, hr)) / 2, ez = abs(dot(dx, hf)) / 2, long = robe ? 1.12 : 1, G = robe ? shirt : pants, top = robe ? 194 : 202, w0 = robe ? 36.4 : 35, d0 = robe ? 23 : 22, w1 = ex + (robe ? 25 : 28), d1 = ez + 26, c0 = add(H, dn, top - 206), c1 = add(c0, add(c, c0, -1), long), rings = []; for (let i = 0; i <= 6; i++) { const u = i / 6; rings.push([mix3(c0, c1, u), scaled(hr, mix(w0, w1, u ** .8)), scaled(hf, mix(d0, d1, u ** .8)), mix(top, robe ? 247 : 246, u), mix(w0, robe ? 41 : 46, u)]); } rings.push([c1, scaled(hr, w1 * .3), scaled(hf, d1 * .3), robe ? 247 : 246, 12]); loft(G, rings, robe ? F.sArt : F.pArt, .95); }
    // neck and arms
    tube(sk, bend(add(K, d2, -4), J.N, J.D, 6), [[0, 12], [10, 11], [26, 11]], rs);
    for (const [k, m] of [['L', -1], ['R', 1]]) {
      const l = J.arms[k], p = bend(l.a, l.j, l.e, 11), end = p.l, S0 = l.s, S = tube(sk, p, [...ends(9.4, 0, 6, 1, 0), ...[.4, .7, .85, 1, 1.15, 1.3, 1.6].map(u => [u * p.l1, 9.3 - u * .5]).filter(q => q[0] < end - 5), [end - 4, 8.2]], S0); if (F.arm) { const stop = F.long ? end - 9 : min(end, 21), list = ends(11.6, 0, 6, 1, 0); for (let i = 1; i <= 7; i++) list.push([mix(6, stop, i / 7), F.shirt === 'robe' ? 11.4 + 4 * step(.5, 1, i / 7) : mix(11.5, F.long ? 10.6 : 12, i / 7)]); list.push([stop + .3, F.shirt === 'robe' ? 11 : 8.4]); tube(shirt, p, list, S0, (x, z, s, w) => [(CL[2] * 2 + 14 + w / TAU * 70) / CW, lim((s + 14) / CL[3], .003, .997)]); }
      const [, T] = p.at(end), B = cross(T, S); orb(sk, add(l.e, T, .5), scaled(S, 9.6), scaled(T, 10.4), scaled(B, 8.6)); const th = unit(add(add(scaled(S, -m), B, m * .1), T, -.35)); orb(sk, add(add(l.e, S, -m * 8), T, -2.5), scaled(S, 4.4), scaled(T, 6.4), scaled(B, 4.6), 8); if (l.f) tube(sk, { at: s => [add(l.e, T, s), T] }, ends(4.2, 6, 19, 0, 1), S, null, 8); l.T = T; l.S = S; l.B = B;
    }
  }
  const starArt = () => keep('star', () => solid({ art: `<path d="${EMBLEM.star}" transform="translate(100 100) scale(1.1)" fill="#ffd23f"/>`, box: [80, 80, 40, 40], mode: 'flat', T: 4, cell: 1.6 })), fire = () => { if (fire.m) return fire.m; const G = new Geo(200); let prev = null; for (let i = 0; i <= 6; i++) { const u = i / 6, r = (1 - u) ** .7 * (1 + .5 * sin(u * PI)), row = []; for (let k = 0; k <= 10; k++) { const a = k / 10 * TAU; row.push(G.v([cos(a) * r, u, sin(a) * r], [cos(a), .3, sin(a)], 0, 0, mix3([1, .95, .5], [1, .32, .06], u ** .8))); } if (prev) for (let k = 0; k < 10; k++) G.quad(prev[k], prev[k + 1], row[k + 1], row[k]); prev = row; } return fire.m = G.done(); };
  const phoneArt = () => keep('phone', () => solid({ art: '<rect x="89" y="81" width="22" height="38" rx="5" fill="#23304a"/><rect x="91" y="83" width="18" height="34" rx="3.500" fill="#3d4d73"/><rect x="93" y="85" width="9" height="9" rx="3" fill="#23304a"/><circle cx="97.500" cy="89.500" r="2.300" fill="#8fd0ff"/>', rear: '<rect x="89" y="81" width="22" height="38" rx="5" fill="#23304a"/><rect x="91" y="84" width="18" height="32" rx="2.500" fill="#bfe9ff"/><path d="M94 90H104M98 96H106M94 102H103M94 110H106" stroke="#1c7fe0" stroke-width="3" stroke-linecap="round"/>', box: [80, 70, 40, 60], mode: 'flat', T: 2.8, cell: 1.5 }));

  // The face as a picture, only painted again when something in it moves.
  function faceTex(st, J) {
    const F = st.fig, L0 = F.parts.face?.[0]?.im; if (!L0) return null; const e = st.el, now = performance.now(), q = v => round((parseFloat(v) || 0) * 2) / 2, ex = q(e.style.getPropertyValue('--ex')), ey = q(e.style.getPropertyValue('--ey')); st.blink ??= now + 1500 + Math.random() * 3000; if (now > st.blink + 170) st.blink = now + 2600 + Math.random() * 3400; const wink = now > st.blink && J.live ? 1 - abs((now - st.blink) / 85 - 1) : 0, shut = round(max(J.shut, wink) * 10) / 10, talk = e.classList.contains('talking') ? .25 + .75 * abs(sin(now / 70)) : 0, open = round(max(J.open, talk * .5) * 12) / 12, giddy = J.dizzy > .02 ? round(now / 40) : 0, key = [ex, ey, shut, open, giddy, talk ? 1 : 0].join(); if (st.faceKey === key && st.faceFor === F) return st.faceT; if (st.faceFor !== F) st.faceT = null;
    st.faceKey = key; st.faceFor = F; const c = st.faceC ||= sheet(FW * FK, FH * FK), g = c.getContext('2d'), w = c.width, h = c.height, cell = (i, dx = 0, dy = 0) => g.drawImage(L0, i * w, 0, w, h, dx * FK, dy * FK, w, h); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); cell(0);
    const about = (y, sx, sy, f) => { g.save(); g.translate(60 * FK, (y - 36) * FK); g.scale(sx, sy); g.translate(-60 * FK, -(y - 36) * FK); f(); g.restore(); };
    if (giddy) { for (const [i, x] of [79, 121].entries()) { g.save(); g.scale(FK, FK); g.translate(x - 40, 56); g.fillStyle = '#fff'; g.strokeStyle = '#3a3a52'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill(); g.stroke(); g.rotate((i ? -1 : 1) * now * .0073); g.strokeStyle = '#5a4fb0'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); for (let a = 0; a < 11; a += .4) g.lineTo(cos(a) * a, sin(a) * a); g.stroke(); g.restore(); } } else about(92, 1, max(.08, 1 - .92 * shut), () => { cell(1); cell(2, ex, ey); cell(3); });
    if (open > .05) about(112, .7 + .55 * open, .3 + 1.7 * open, () => cell(5)); else cell(4); st.faceT = texture(c, st.faceT); return st.faceT;
  }
  // A soft shadow on the floor, for characters in a scene.
  let spot; const shadow = (M, r) => { if (!spot) { const G = new Geo(60), m = G.v([0, 280, 0], [0, -1, 0]); for (let k = 0; k <= 20; k++) { const a = k / 20 * TAU; G.v([cos(a), 280, sin(a)], [0, -1, 0]); if (k) G.tri(m, k, k + 1); } spot = G.done(); } paintIt(spot, mul(M, size(r, 1, r * .55)), { glow: 1, tint: [.1, .08, .18], a: .2 }); };
  // Draws one character. W: from the space of the body to the picture.
  function figure(st, J, W) {
    const F = st.fig, P = F.parts, now = performance.now(), hd = mul(W, J.head), ch = mul(W, J.chest), list = (a, m, o = {}) => { for (const x of a || []) if (x.mesh && !!x.late === !!o.late) paintIt(x.mesh, x.m ? mul(m, x.m) : m, { tex: x.tex, glass: x.glass, a: x.a, tint: x.tint, ...o }); };
    body(F, J); if (P.shirt?.[0]) paintIt(cloths.shirt, W, { tex: P.shirt[0].tex, dull: 1 }); else paintIt(cloths.shirt, W, { tint: F.sleeve }); paintIt(cloths.pants, W, P.pants?.[0] ? { tex: P.pants[0].tex, dull: 1 } : { tint: F.leg }); paintIt(cloths.skin, W, { tint: F.skin });
    paintIt(F.noEar ? bareShape() : headShape(), hd, { tint: F.skin, tex: faceTex(st, J) }); list(P.hair, hd); list(P.hat, hd); list(P.bback, ch); list(P.bneck, ch); list(P.collar, ch);
    for (const k of ['L', 'R']) list(P.shoe, mul(W, J.legs[k].foot)); if (J.phone > .02 && st.things.phone) { list(st.things.phone, mul(W, mul(J.phoneAt, mul(size(J.phone), move(0, -100, 0))))); }
    for (const h of J.held || []) list(h.parts, mul(W, h.at)); for (const h of J.props || []) if (h.a == null) list(h.parts, mul(W, h.at));
    if (J.fire > .02) { const f = (m, x, y, z, r, len) => { const k = J.fire * (.82 + .18 * sin(now / 23 + x)) * (.9 + .1 * sin(now / 9 + x)); paintIt(fire(), mul(m, mul(move(x, y, z), size(r * J.fire, len * k, r * J.fire))), { glow: 1 }); paintIt(fire(), mul(m, mul(move(x, y - 1, z), size(r * .5 * J.fire, len * .6 * k, r * .5 * J.fire))), { glow: 1, tint: [1.4, 1.5, 2] }); }; for (const [x, y, r] of F.jets) f(ch, x, y - 3, -38, r * .95, 36); if (F.boots) for (const k of ['L', 'R']) for (const x of [-7, 11]) f(mul(W, J.legs[k].foot), x, 5, 0, 5.5, 20); }
    if (J.dizzy > .02 && st.things.star) for (let i = 0; i < 4; i++) { const w = now / 1000 * 4.6 + i * PI / 2; paintIt(st.things.star[0].mesh, mul(hd, mul(move(cos(w) * 58, 30, sin(w) * 58), mul(spinY(now / 6 % 360), mul(size(J.dizzy), move(0, -100, 0))))), { tex: st.things.star[0].tex }); }
    list(P.mask, hd); list(P.nneck, ch); list(P.nback, ch); list(P.hat, hd, { late: 1 }); for (const h of J.props || []) if (h.a != null) list(h.parts, mul(W, h.at), { a: h.a, glow: 1 }); // see-through things last
  }
  // Paints a character into its place on the page.
  function show(st, J) {
    if (!gl || !st.cx) return; const el = st.el, small = st.small; if (!st.w || (st.tick = (st.tick || 0) + 1) % 20 === 1) { const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return; if (w !== st.w || h !== st.h) { st.w = w; st.h = h; const ex = small ? 1 : 1.5, d = min(2, devicePixelRatio || 1) * (View.k || 1), k = min(d, sqrt(1.3e6 / (w * h * ex * ex))), c = st.cx.canvas, W = round(w * ex * k), H = round(h * ex * k); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const s = min(w / 200, h / 320); st.rw = w * ex / s; st.rh = h * ex / s; } }
    const c = st.cx.canvas, g = st.cx, w = c.width, h = c.height; if (!st.fig.ready && !st.shown && !st.poster) { st.wait ??= performance.now(); if (performance.now() - st.wait < 1200) return; }
    open(w, h, 0, 130, st.rw, st.rh); figure(st, J, J.W); g.clearRect(0, 0, w, h); const k = w / st.rw, sx = w / 2 + J.shadow[0] * k, sy = h / 2 + (281 - 130) * k; g.fillStyle = 'rgba(0,0,0,.13)'; g.beginPath(); g.ellipse(sx, sy, J.shadow[1] * k, 7.5 * k, 0, 0, TAU); g.fill(); g.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h); st.shown = true;
  }
  return { start, dress, show, figure, open, paintIt, solid, clay, skin, keep, starArt, phoneArt, inside, shadow, texture, picture, Geo, loft, tube, bend, orb, frame, mul, at, back, move, size, spinX, spinY, spinZ, add, dot, cross, unit, mix3, rgb, blob, ball, rod, redo, HATSETS, BACKS, NECKS, get gl() { return gl; }, get cv() { return cv; } };
})();
