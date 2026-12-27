// The 2D characters. Everything a character wears is described by a short text id,
// slot:shape:pattern:colour1:colour2, and drawn from that id, so any mix of parts works.
'use strict';
const SKINS = ['ffdfc4', 'f7c9a0', 'eab38a', 'd99a6c', 'c07f4f', 'a5673f', '84502f', '643a22', '472818', 'f6b8b0'];
const HAIRS = ['2b1d16', '53301c', '8a4f25', 'c98a3c', 'f0c75e', 'd9552b', '9a9aa5', 'f2f2f2', '3a7bd5', 'e0529c', '39b56a', '7b4fd0', '0e0d12', '6e2f1a', '7a1f2b', 'ff8a2b', 'ffa6cf', 'b79cf2', '2b3f8f', '35c2c4'];
const HAIR_STYLES = 11, FACES = 9;
const hairHex = c => HAIRS[c] || (/^[0-9a-f]{6}$/i.test(c) ? c : HAIRS[0]);
let uid = 0;
function shade(hex, k) { const n = parseInt(hex, 16), f = v => clamp(Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k), 0, 255); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); }
const EMBLEM = {
  star: 'M0-11 3.2-3.8 11-3.2 5 1.9 7 9.6 0 5.4-7 9.6-5 1.9-11-3.2-3.2-3.8Z', heart: 'M0 10C-14 0-11-10-5-10-2-10 0-8 0-6 0-8 2-10 5-10 11-10 14 0 0 10Z',
  bolt: 'M3-12-8 2H-1L-4 12 8-3H1Z', skull: 'M0-11C-8-11-11-5-10 1-9 4-6 4-6 6V10H6V6C6 4 9 4 10 1 11-5 8-11 0-11ZM-4-3A2.6 2.6 0 1 1-4 2 2.6 2.6 0 1 1-4-3ZM4-3A2.6 2.6 0 1 1 4 2 2.6 2.6 0 1 1 4-3Z',
  coin: 'M0-11A11 11 0 1 0 0 11 11 11 0 1 0 0-11ZM-2-6H2V6H-2Z', paw: 'M0 0C5 0 8 5 6 8 4 11 2 8 0 8S-4 11-6 8C-8 5-5 0 0 0ZM-8-4A2.6 3.4 0 1 1-8 2 2.6 3.4 0 1 1-8-4ZM8-4A2.6 3.4 0 1 1 8 2 2.6 3.4 0 1 1 8-4ZM-3.5-10A2.6 3.6 0 1 1-3.5-3 2.6 3.6 0 1 1-3.5-10ZM3.5-10A2.6 3.6 0 1 1 3.5-3 2.6 3.6 0 1 1 3.5-10Z',
  moon: 'M3-11A11 11 0 1 0 10 6 9 9 0 0 1 3-11Z', flame: 'M0-12C2-6 9-3 8 4 7 9 3 11 0 11S-8 9-8 3C-8-1-5-2-4-6-1-4 0-7 0-12Z', snow: 'M-1.4-11H1.4V-4L7-9 9-7 4-1.4H11V1.4H4L9 7 7 9 1.4 4V11H-1.4V4L-7 9-9 7-4 1.4H-11V-1.4H-4L-9-7-7-9-1.4-4Z',
  tree: 'M0-12 7-3H4L9 4H2V10H-2V4H-9L-4-3H-7Z', gift: 'M-10-5H-1V0H-10ZM1-5H10V0H1ZM-9 2H-1V10H-9ZM1 2H9V10H1ZM0-6C-8-6-8-13 0-8 8-13 8-6 0-6Z', pumpkin: 'M-2-11H3L2-7C9-9 12-3 11 2 10 8 5 10 0 9-5 10-10 8-11 2-12-3-9-9-2-7ZM-6-2-3 2H-8ZM6-2 8 2H3ZM-6 4H6L3 7H-3Z',
  web: 'M-11-11H-7L-1-5V-11H1V-5L7-11H11V-7L5-1H11V1H5L11 7V11H7L1 5V11H-1V5L-7 11H-11V7L-5 1H-11V-1H-5L-11-7Z', anchor: 'M0-12A3 3 0 0 1 2-6.500V-4H6V-1H2V7C6 6 7 4 8 1L11 5C9 10 4 11 0 11S-9 10-11 5L-8 1C-7 4-6 6-2 7V-1H-6V-4H-2V-6.500A3 3 0 0 1 0-12Z',
  bone: 'M-8-7A3.200 3.200 0 0 1-3-4L4 3A3.200 3.200 0 1 1 7 6 3.200 3.200 0 1 1 3 9 3.500 3.500 0 0 1 2 5L-5-2A3.200 3.200 0 1 1-8-7Z', badge: 'M0-12 4-8 9-9 9-3 12 1 8 5 7 10 0 11-7 10-8 5-12 1-9-3-9-9-4-8ZM0-5A4.500 4.500 0 1 0 0 4 4.500 4.500 0 1 0 0-5Z',
  shuriken: 'M0-12 3-3 12 0 3 3 0 12-3 3-12 0-3-3ZM0-2A2 2 0 1 0 0 2 2 2 0 1 0 0-2Z', alien: 'M0-11C8-11 11-5 8 2 6 7 2 11 0 11S-6 7-8 2C-11-5-8-11 0-11ZM-7-2C-3-3-1 0-1 3-5 4-7 1-7-2ZM7-2C3-3 1 0 1 3 5 4 7 1 7-2Z',
  rocket: 'M0-13C5-9 6-3 5 4L9 8V11L3 8H-3L-9 11V8L-5 4C-6-3-5-9 0-13ZM0-6A2.500 2.500 0 1 0 0-1 2.500 2.500 0 1 0 0-6Z', gem: 'M-6-9H6L11-3 0 11-11-3ZM-5-3H5L0 6Z', leaf: 'M-9 9C-11-3-3-11 10-11 11 1 4 10-6 7Z',
  talk: 'M-10-9H10V4H0L-6 10V4H-10Z', print: 'M0 11C-4 5-3 1-6-6L-3-7-1-2V-11H2L2-2 5-8 8-6C4 1 5 5 0 11Z', scale: 'M-10-6A5 5 0 0 0 0-6 5 5 0 0 0 10-6V-1A5 5 0 0 1 5 4 5 5 0 0 1 0 9 5 5 0 0 1-5 4 5 5 0 0 1-10-1Z',
};
const emblem = (n, x, y, s, c) => `<path fill-rule="evenodd" fill="#${c}" transform="translate(${x} ${y}) scale(${s})" d="${EMBLEM[n] || EMBLEM.star}"/>`;
/* ---------- Depth ----------
   Characters and everything they wear are drawn in plain colors. As the last step every plain fill turns into a soft gradient of that color,
   lit from the upper left, and patterns get a layer of light and shadow on top. The gradients are shared by all drawings on the page. */
const Depth = {
  box: null, have: new Set(),
  add(html) {
    if (!this.box) {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; this.box = document.createElementNS('http://www.w3.org/2000/svg', 'defs'); s.append(this.box); document.body.append(s);
      const layer = (id, kind, at, stops) => `<${kind}Gradient id="${id}" ${at}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</${kind}Gradient>`, W = '#fff', K = '#000';
      this.box.insertAdjacentHTML('beforeend', layer('d-ball', 'radial', 'cx=".34" cy=".24" r=".9"', [[0, W, .32], [.42, W, 0], [.5, K, 0], [1, K, .3]]) + layer('d-body', 'radial', 'cx=".36" cy=".42" r=".78"', [[0, W, .2], [.4, W, 0], [.5, K, 0], [1, K, .34]]) + layer('d-legs', 'linear', 'gradientUnits="userSpaceOnUse" x1="62" y1="0" x2="100" y2="0" spreadMethod="repeat"', [[0, K, .2], [.26, W, .02], [.4, W, .16], [.6, K, 0], [1, K, .28]]));
    } if (html) this.box.insertAdjacentHTML('beforeend', html);
  },
  fill(hex) {
    const h = (hex.length < 6 ? [...hex.slice(0, 3)].map(x => x + x).join('') : hex).toLowerCase(); if (!this.have.has(h)) { this.have.add(h); this.add(`<radialGradient id="d-${h}" cx=".34" cy=".24" r=".92"><stop stop-color="${shade(h, .26)}"/><stop offset=".45" stop-color="#${h}"/><stop offset="1" stop-color="${shade(h, -.27)}"/></radialGradient>`); } return `url(#d-${h})`;
  },
  // Goes over a finished drawing. data-flat keeps a shape as it is.
  on(svg) {
    this.box || this.add(); return svg.split(/(<pattern.*?<\/pattern>|<clipPath.*?<\/clipPath>)/s).map((s, i) => i % 2 ? s : s.replace(/<(?:path|rect|circle|ellipse)\b[^>]*>/g, e => {
      if (e.includes('data-flat')) return e; const m = /fill="(?:#([0-9a-f]{6}|[0-9a-f]{3})|url\(#p\d+\))"/i.exec(e); if (!m) return e;
      if (m[1]) return /^0+$/.test(m[1]) ? e : e.replace(m[0], `fill="${this.fill(m[1])}"`);
      return e + e.replace(m[0], 'fill="url(#d-ball)"').replace(/ (?:stroke|data-j)="[^"]*"/g, '');
    })).join('');
  },
  // An arm or a leg: a line with darker edges and a light streak along the middle.
  tube(d, c, w) { const h = c.replace('#', ''); return `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="${shade(h, -.2)}" stroke-width="${w}"/><path d="${d}" stroke="${c}" stroke-width="${w * .72}"/><path d="${d}" stroke="${shade(h, .2)}" stroke-width="${w * .26}" opacity=".7"/></g>`; },
};
// A fill for a clothing pattern. Returns [defs, paint].
function paint(pat, a, b) {
  const id = 'p' + (++uid), A = '#' + a, B = '#' + b, P = (w, h, x, tr = '') => [`<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" ${tr}><rect width="${w}" height="${h}" fill="${A}"/>${x}</pattern>`, `url(#${id})`];
  switch (pat) {
    case 'stripes': return P(16, 16, `<rect width="16" height="7" fill="${B}"/>`);
    case 'bars': return P(16, 16, `<rect width="6" height="16" fill="${B}"/>`);
    case 'slant': return P(14, 14, `<rect width="6" height="14" fill="${B}"/>`, 'patternTransform="rotate(35)"');
    case 'dots': return P(16, 16, `<circle cx="4" cy="4" r="3" fill="${B}"/><circle cx="12" cy="12" r="3" fill="${B}"/>`);
    case 'checks': return P(18, 18, `<path d="M0 0H9V9H0ZM9 9H18V18H9Z" fill="${B}"/>`);
    case 'plaid': return P(20, 20, `<path d="M0 0H7V20H0ZM0 0H20V7H0Z" fill="${B}" opacity=".5"/>`);
    case 'zig': return P(16, 14, `<path d="M0 9 8 3 16 9V13L8 7 0 13Z" fill="${B}"/>`);
    case 'camo': return P(34, 30, `<path d="M3 4Q12-2 17 6 12 14 5 11ZM20 15Q30 11 32 20 26 28 20 23Z" fill="${B}"/><path d="M4 20Q10 16 14 22 10 28 5 26Z" fill="${B}" opacity=".5"/>`);
    case 'fade': return [`<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${A}"/><stop offset="1" stop-color="${B}"/></linearGradient>`, `url(#${id})`];
    case 'spark': return P(24, 24, `<path d="M6 1 7.500 5 11 6 7.500 7.500 6 11 4.500 7.500 1 6 4.500 5ZM18 13 19 16 22 17 19 18 18 21 17 18 14 17 17 16Z" fill="${B}"/>`);
    case 'gold': return [`<linearGradient id="${id}" x2="1" y2="1"><stop stop-color="#fff6c2"/><stop offset=".18" stop-color="#ffd94a"/><stop offset=".42" stop-color="#d99a06"/><stop offset=".56" stop-color="#ffe98a"/><stop offset=".74" stop-color="#f2b90f"/><stop offset="1" stop-color="#a86c00"/></linearGradient>`, `url(#${id})`];
    default: return ['', A];
  }
}
const cut = id => { const [k, s, p, a, b] = String(id).split(':'); return { k, s, p: p || 'plain', a: a || '888888', b: b || 'ffffff' }; };
const isEmblem = p => p in EMBLEM;

// The ordinary shape under a piece of time limited clothing.
const baseId = id => { const c = cut(id), T = themeOf(c.s), x = T && T[c.k]; return x && typeof x !== 'string' ? [c.k, x[0], 'plain', six(x[1]), six(x[2])].join(':') : id; };
function drawShirt(id) {
  const T = themeOf(cut(id).s); if (T) { const d = drawShirt(baseId(id)); d.body += T.shirt[3]; d.deco += T.shirt[3]; d.em = T.em; return d; }
  const { s, p, a, b } = cut(id), [d, f] = paint(isEmblem(p) ? 'plain' : p, a, b), dk = shade(a, -.18), long = s !== 'tee' && s !== 'polo' && s !== 'vest';
  const arm = s === 'vest' ? '' : long ? 'M72 150Q52 168 51 192' : 'M72 150Q60 158 56 170', arm2 = s === 'vest' ? '' : long ? 'M128 150Q148 168 149 192' : 'M128 150Q140 158 144 170';
  const body = 'M66 152Q66 135 84 134H116Q134 135 134 152L136 210Q100 220 64 210Z';
  let x = '';
  if (s === 'hoodie') x = `<path d="M74 138Q100 164 126 138 128 128 100 128 72 128 74 138Z" fill="${dk}"/><path d="M80 186H120L126 206Q100 212 74 206Z" fill="${dk}"/><path d="M93 152V168M107 152V168" stroke="#${b}" stroke-width="3" stroke-linecap="round"/>`;
  if (s === 'jacket') x = `<path d="M90 134H110V215H90Z" fill="#${b}"/><path d="M90 134 82 150 90 164ZM110 134 118 150 110 164Z" fill="${dk}"/>`;
  if (s === 'polo') x = `<path d="M84 133 100 150 116 133 108 130H92Z" fill="#${b}"/><circle cx="100" cy="158" r="2" fill="#${b}"/><circle cx="100" cy="168" r="2" fill="#${b}"/>`;
  if (s === 'suit') x = `<path d="M86 134H114L100 176Z" fill="#fff"/><path d="M96 138H104L106 166 100 174 94 166Z" fill="#${b}"/><path d="M86 134 78 156 100 178 122 156 114 134 100 172Z" fill="${dk}"/>`;
  if (s === 'robe') x = `<path d="M65 196H135L141 246Q122 252 104 250L100 206 96 250Q78 252 59 246Z" fill="${f}"/><path d="M84 135 112 188M116 135 94 172" fill="none" stroke="#${b}" stroke-width="7"/><path d="M60 243Q78 249 96 247M140 243Q122 249 104 247" fill="none" stroke="#${b}" stroke-width="5"/><rect x="64.500" y="186" width="71" height="11" fill="#${b}"/><path d="M92 196 86 220M97 196 98 222" stroke="#${b}" stroke-width="6"/>`;
  if (s === 'armor') x = `<path d="M58 158Q58 134 84 134L86 146Q70 148 68 160ZM142 158Q142 134 116 134L114 146Q130 148 132 160Z" fill="${shade(a, .12)}"/><path d="M74 146Q100 160 126 146V170Q100 184 74 170Z" fill="${shade(a, .25)}"/><rect x="65" y="190" width="70" height="9" fill="#${b}"/><circle cx="100" cy="194" r="6" fill="${shade(b, .3)}"/>`;
  const em = isEmblem(p) ? emblem(p, 100, s === 'hoodie' ? 176 : 174, s === 'hoodie' ? .9 : 1.35, b) : '';
  const deco = x + em, hem = s === 'robe' ? '' : '<path d="M64 204 64 210Q100 220 136 210L135.700 204Q100 214 64 204Z" fill="#000" opacity=".12"/>';
  return { defs: d, body: `<path d="${body}" fill="${f}"/>${deco}${hem}`, deco, arm, arm2, fill: f, dk, s, p, a, b };
}
function drawPants(id, bib) {
  const T = themeOf(cut(id).s); if (T) return drawPants(baseId(id), bib) + (bib ? '' : T.pants[3]);
  const { s, p, a, b } = cut(id), [d, f] = paint(isEmblem(p) ? 'plain' : p === 'side' ? (s === 'skirt' ? 'bars' : 'plain') : p, a, b); let o;
  if (s === 'skirt') o = `<path d="M66 204H134L146 246Q100 258 54 246Z" fill="${f}"/>`;
  else { const y = s === 'shorts' ? 238 : 268, w = s === 'baggy' ? 5 : s === 'flare' ? 10 : 0; o = `<path d="M65 204H135L${134 + w} ${y}H106L100 226 94 ${y}H${66 - w}Z" data-flat="" fill="${f}" stroke="${f}" stroke-width="3" stroke-linejoin="round"/>`; if (p === 'side' && s !== 'skirt') o += `<path d="M69 206V${y}M131 206V${y}" stroke="#${b}" stroke-width="5"/>`; }
  if (s === 'cargo') o += `<path d="M62 232H78V250H62ZM122 232H138V250H122Z" fill="${shade(a, -.2)}"/>`; if (s === 'overall') o = (bib ? '' : o) + `<path d="M80 172H120V206H80Z" fill="${f}"/><path d="M82 176 76 140M118 176 124 140" stroke="${shade(a, -.18)}" stroke-width="7"/><circle cx="83" cy="176" r="3" fill="#${b}"/><circle cx="117" cy="176" r="3" fill="#${b}"/>`;
  if (bib) return `<defs>${d}</defs>${o}`;
  if (isEmblem(p)) { const y = s === 'shorts' || s === 'skirt' ? 226 : 244; o += emblem(p, 80, y, .85, b) + emblem(p, 120, y, .85, b); }
  const leg = /<path d="(M65 204[^"]+)"/.exec(o); if (leg) o += `<path d="${leg[1]}" fill="url(#d-legs)"/>`; // light runs down each leg
  return `<defs>${d}</defs>${o}<rect x="65" y="203" width="70" height="7" fill="#000" opacity=".16"/>`;
}
function drawShoes(id, solo) {
  const T = themeOf(cut(id).s); if (T && solo) return drawShoes(baseId(id), 1) + T.shoes[3]; if (T) return drawShoes(baseId(id)) + [-1, 1].map(m => `<g transform="translate(${m < 0 ? 77 : 123} 274) scale(${m} 1)">${T.shoes[3]}</g>`).join('');
  const { s, p, a, b } = cut(id), [d, f] = paint(isEmblem(p) ? 'plain' : p, a, b), one = m => { const g = {
    sneaker: `<path d="M-17 0V-14Q-6-19 4-14 8-6 18-5 22-3 21 2H-17Z" fill="${f}"/><rect x="-18" y="0" width="40" height="6" rx="3" fill="#${b}"/><path d="M0-12 6-8M-4-9 3-5" stroke="#${b}" stroke-width="2.500"/>`,
    boot: `<path d="M-17 2V-30H5V-10Q20-9 21 2Z" fill="${f}"/><rect x="-18" y="0" width="40" height="6" rx="2" fill="#${b}"/><rect x="-18" y="-32" width="24" height="7" rx="3" fill="#${b}"/>`,
    sandal: `<path d="M-15-2H18Q20 4 14 5H-15Z" fill="#${b}"/><path d="M-10-1Q-6-14 4-10L12-1" fill="none" stroke="#${a}" stroke-width="5"/>`,
    claw: `<path d="M-17 2V-16Q4-18 14-8 24-6 24 4Z" fill="${f}"/><path d="M8 6 12-3 16 6ZM15 6 19-3 24 6ZM1 6 5-3 9 6Z" fill="#${b}"/>`,
    rocket: `<path d="M-17 0V-20H4Q8-8 20-6V0Z" fill="${f}"/><rect x="-18" y="-2" width="40" height="6" rx="3" fill="#${b}"/><path d="M-12 4-7 16-2 4ZM6 4 11 16 16 4Z" fill="#ff9a1f"/>`,
    high: `<path d="M-17 0V-28H3L6-14Q18-10 21 2H-17Z" fill="${f}"/><rect x="-18" y="0" width="40" height="6" rx="3" fill="#${b}"/><path d="M-3-24H4M-1-18H6M2-12H9" stroke="#${b}" stroke-width="3"/>`,
    slipper: `<path d="M-17 2V-8Q-8-6-4-12 14-20 22 0V4H-17Z" fill="${f}"/><path d="M-17-8Q-8-6-4-12" fill="none" stroke="#${b}" stroke-width="6" stroke-linecap="round"/>`,
  }[s] || '', art = g + (isEmblem(p) ? emblem(p, s === 'boot' || s === 'high' ? -8 : 4, s === 'boot' || s === 'high' ? -15 : -5, .55, b) : ''); return m ? `<g transform="translate(${m < 0 ? 77 : 123} 274) scale(${m} 1)">${art}</g>` : art; };
  return `<defs>${d}</defs>` + (solo ? one(0) : one(-1) + one(1));
}
function drawGlasses(id) {
  const P = propOf(cut(id).s); if (P) return P.art;
  const T = themeOf(cut(id).s); if (T) return cut(id).s[0] === 'b' ? T.beard || '' : T.face;
  const g = cut(id).p === 'gold' ? paint('gold') : ['', '']; return (g[0] && `<defs>${g[0]}</defs>`) + glassesArt(id, g[1]);
}
function glassesArt(id, gold) {
  const { s, a, b } = cut(id), A = gold || '#' + a, B = '#' + b, two = x => `<g transform="translate(79 92)">${x}</g><g transform="translate(121 92)">${x}</g><path d="M93 90Q100 86 107 90M52 88H65M135 88H148" fill="none" stroke="#${gold ? 'd99a06' : a}" stroke-width="4"/>`;
  switch (s) {
    case 'round': return two(`<circle r="15" fill="${B}" fill-opacity=".28" stroke="${A}" stroke-width="5"/>`);
    case 'square': return two(`<rect x="-16" y="-13" width="32" height="26" rx="6" fill="${B}" fill-opacity=".28" stroke="${A}" stroke-width="5"/>`);
    case 'shades': return two(`<path d="M-17-10H17V0Q14 14 0 14T-17 0Z" fill="${A}"/><path d="M-10-6H0L-7 5Z" fill="${B}" opacity=".5"/>`);
    case 'star': return two(`<path d="${EMBLEM.star}" transform="scale(1.550)" fill="${B}" fill-opacity=".75" stroke="${A}" stroke-width="2"/>`);
    case 'heart': return two(`<path d="${EMBLEM.heart}" transform="scale(1.600)" fill="${B}" fill-opacity=".75" stroke="${A}" stroke-width="2.200"/>`);
    case 'visor': return `<rect x="50" y="78" width="100" height="26" rx="12" fill="${A}"/><path d="M60 84H128L118 92H60Z" fill="${B}" opacity=".6"/>`;
    case 'mask': return `<path fill-rule="evenodd" d="M48 84Q76 70 100 82 124 70 152 84 150 112 122 110 106 108 100 98 94 108 78 110 50 112 48 84ZM79 83A12 11 0 1 0 79 105 12 11 0 1 0 79 83ZM121 83A12 11 0 1 0 121 105 12 11 0 1 0 121 83Z" fill="${A}"/>`;
    case 'patch': return `<path d="M50 74 150 88" stroke="${A}" stroke-width="4"/><path d="M104 80H138Q138 108 121 108T104 80Z" fill="${A}"/>${emblem('skull', 121, 92, .7, b)}`;
    case 'monocle': return `<g transform="translate(121 92)"><circle r="16" fill="${B}" fill-opacity=".3" stroke="${A}" stroke-width="5"/><path d="M12 12Q24 30 14 48" fill="none" stroke="${A}" stroke-width="2.500"/></g>`;
    case 'goggles': return `<path d="M48 92H152" stroke="${shade(a, -.3)}" stroke-width="10"/>${two(`<circle r="17" fill="${B}" fill-opacity=".45" stroke="${A}" stroke-width="7"/><path d="M-8-4-2-10" stroke="#fff" stroke-width="3"/>`)}`;
    case 'beard': return `<path fill-rule="evenodd" d="M54 104Q58 138 100 140 142 138 146 104 138 120 124 106 100 98 76 106 62 120 54 104ZM84 113Q100 128 116 113 100 110 84 113Z" fill="${A}"/>`;
    case 'stache': return `<path d="M100 106Q86 99 74 107 62 113 56 106 60 122 78 118 92 117 100 111 108 117 122 118 140 122 144 106 138 113 126 107 114 99 100 106Z" fill="${A}"/>`;
    case 'cateye': return two(`<path d="M-17-7Q-6-14 8-12L20-20Q20 2 14 9 4 16-7 12-16 7-17-7Z" fill="${B}" fill-opacity=".3" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>`).replace('<g transform="translate(79 92)">', '<g transform="translate(79 92) scale(-1 1)">');
    case 'flowers': return two(`${[0, 60, 120, 180, 240, 300].map(r => `<circle cy="-13" r="7.500" fill="${A}" transform="rotate(${r})"/>`).join('')}<circle r="11.500" fill="${B}"/><path d="M-6-3-1-8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`);
    case 'three': return `<path d="M52 88H148" stroke="${A}" stroke-width="5"/><path fill-rule="evenodd" d="M60 78H140V107H108L104 98H96L92 107H60ZM66 84V101H90L94 92V84ZM106 84V92L110 101H134V84Z" fill="${A}"/><path d="M66 84H94V92L90 101H66Z" fill="#ff3b4e" fill-opacity=".5"/><path d="M106 84H134V101H110L106 92Z" fill="#27a8ff" fill-opacity=".5"/>`;
    case 'sleepmask': return `<path d="M54 86Q56 74 76 74 92 74 100 80 108 74 124 74 144 74 146 86 147 108 124 109 108 109 100 98 92 109 76 109 53 108 54 86Z" fill="${A}"/><path d="M68 90Q78 100 88 90M112 90Q122 100 132 90M70 94 66 98M78 96V101M86 94 90 98M114 94 110 98M122 96V101M130 94 134 98" fill="none" stroke="${B}" stroke-width="3" stroke-linecap="round"/>`;
    case 'snorkel': return `<path d="M154 112V40Q154 28 164 28" fill="none" stroke="${B}" stroke-width="8" stroke-linecap="round"/><path d="M154 108Q152 122 120 118" fill="none" stroke="${B}" stroke-width="6" stroke-linecap="round"/><path d="M50 90H150" stroke="${shade(a, -.3)}" stroke-width="8"/><rect x="58" y="74" width="84" height="36" rx="17" fill="#bfeaff" fill-opacity=".5" stroke="${A}" stroke-width="7"/>`;
    case 'clown': return face(A, `<g fill="${B}"><circle cx="46" cy="58" r="17"/><circle cx="40" cy="82" r="15"/><circle cx="60" cy="40" r="13"/><circle cx="154" cy="58" r="17"/><circle cx="160" cy="82" r="15"/><circle cx="140" cy="40" r="13"/></g>`, `<path d="M79 68V74M79 110V118M121 68V74M121 110V118" stroke="#2f8df0" stroke-width="5" stroke-linecap="round"/><path d="M72 112Q100 142 128 112 100 122 72 112Z" fill="#e6334a"/><circle cx="100" cy="102" r="10" fill="#e6334a"/><circle cx="97" cy="98" r="3" fill="#fff"/>`);
    case 'skull': return face(A, '', `<path d="M100 99 94 109H106Z" fill="${B}"/><path d="M78 118H122M84 113V123M92 113V123M100 113V123M108 113V123M116 113V123" stroke="${B}" stroke-width="3" stroke-linecap="round"/>`);
    case 'kitty': return face(A, `<path d="M54 62 48 24 84 44ZM146 62 152 24 116 44Z" fill="${A}"/><path d="M58 52 55 34 74 45ZM142 52 145 34 126 45Z" fill="${B}"/>`, `<path d="M94 103H106L100 110Z" fill="${B}"/><path d="M100 110Q93 120 86 114M100 110Q107 120 114 114M70 106 46 102M70 113 48 116M130 106 154 102M130 113 152 116" fill="none" stroke="${B}" stroke-width="3" stroke-linecap="round"/>`);
    case 'robot': return `<rect x="96" y="22" width="8" height="22" fill="${B}"/><circle cx="100" cy="20" r="7" fill="${B}"/><path fill-rule="evenodd" d="M58 42H142Q154 42 154 54V122Q154 134 142 134H58Q46 134 46 122V54Q46 42 58 42ZM64 76V108H94V76ZM106 76V108H136V76Z" fill="${A}"/><path d="M64 76H94V108H64ZM106 76H136V108H106Z" fill="none" stroke="${B}" stroke-width="4"/><path d="M78 120H122" stroke="${B}" stroke-width="7" stroke-dasharray="6 4"/>`;
  } return '';
}
// A mask over the whole face, with holes so the eyes still show.
const face = (c, back, front) => `${back}<path fill-rule="evenodd" d="M95 40H105Q149 40 149 84V94Q149 135 105 135H95Q51 135 51 94V84Q51 40 95 40ZM79 79A13 14 0 1 0 79 107 13 14 0 1 0 79 79ZM121 79A13 14 0 1 0 121 107 13 14 0 1 0 121 79Z" fill="${c}"/>${front}`;
function drawHat(id) {
  const P = propOf(cut(id).s); if (P) return P.art;
  const T = themeOf(cut(id).s); if (T) return T.hat;
  const { s, p, a, b } = cut(id), [d, f] = paint(isEmblem(p) ? 'plain' : p, a, b), A = p === 'gold' ? f : '#' + a, B = '#' + b, dk = shade(a, -.2), em = (x, y, k) => isEmblem(p) ? emblem(p, x, y, k, b) : '';
  const m = {
    cap: `<path d="M46 62Q45 20 100 20T154 62Z" fill="${f}"/><path d="M92 56Q150 48 180 63 150 73 92 66Z" fill="${dk}"/><circle cx="100" cy="20" r="5" fill="${B}"/>${em(80, 42, 1)}`,
    beanie: `<path d="M46 58Q46 14 100 14T154 58Z" fill="${f}"/><rect x="42" y="50" width="116" height="16" rx="8" fill="${dk}"/><circle cx="100" cy="12" r="10" fill="${B}"/>${em(100, 38, .9)}`,
    top: `<path d="M57 50 61-8Q100-14 139-8L143 50Z" fill="${f}"/><path d="M58.200 32H141.800L142.700 46H57.300Z" fill="${B}"/><rect x="38" y="46" width="124" height="11" rx="5.500" fill="${dk}"/>${em(100, 14, 1)}`,
    crown: `<path d="M50 57 44 10 72 32 100 2 128 32 156 10 150 57Z" fill="${f}"/><rect x="49" y="47" width="102" height="11" rx="4" fill="${dk}"/><circle cx="100" cy="51" r="5" fill="${B}"/><circle cx="74" cy="51" r="4" fill="${B}"/><circle cx="126" cy="51" r="4" fill="${B}"/><circle cx="44" cy="10" r="5" fill="${B}"/><circle cx="100" cy="2" r="6" fill="${B}"/><circle cx="156" cy="10" r="5" fill="${B}"/>`,
    party: `<path d="M64 46 100-24 136 46Q100 56 64 46Z" fill="${f}"/><circle cx="100" cy="-22" r="10" fill="${B}"/>${em(100, 26, 1)}`,
    santa: `<path d="M52 56Q58 2 104 4 158 4 164 50 140 26 146 58Z" fill="${A}"/><rect x="44" y="46" width="112" height="18" rx="9" fill="${B}"/><circle cx="165" cy="54" r="11" fill="${B}"/>`,
    witch: `<path d="M52 52Q80-2 132-28 118 4 148 52Z" fill="${f}"/><path d="M59 38H140L148 52H52Z" fill="${B}"/><ellipse cx="100" cy="54" rx="74" ry="10" fill="${dk}"/>${em(100, 20, .7)}`,
    cowboy: `<path d="M53 58Q52 4 80 6 100 18 120 6 148 4 147 58Z" fill="${f}"/><path d="M53 40H147V54H53Z" fill="${B}"/><path d="M22 36Q44 56 100 54T178 36Q170 70 100 67T22 36Z" fill="${dk}"/>${em(100, 43, .7)}`,
    space: `<circle cx="100" cy="86" r="66" fill="${B}" opacity=".22"/><circle cx="100" cy="86" r="66" fill="none" stroke="${A}" stroke-width="8"/><path d="M58 62Q70 36 96 32" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".8"/><rect x="60" y="138" width="80" height="12" rx="6" fill="${A}"/>`,
    antenna: `<path d="M52 60Q100 34 148 60" fill="none" stroke="${A}" stroke-width="7"/><path d="M76 46Q66 20 58 6M124 46Q134 20 142 6" fill="none" stroke="${A}" stroke-width="5"/><circle cx="57" cy="4" r="10" fill="${B}"/><circle cx="143" cy="4" r="10" fill="${B}"/>`,
    police: `<path d="M44 42Q46 10 100 10T156 42L146 54H54Z" fill="${A}"/><rect x="54" y="46" width="92" height="12" fill="${dk}"/><path d="M56 58H144Q130 72 100 72T56 58Z" fill="#15171f"/>${emblem('badge', 100, 32, 1.100, b)}`,
    robber: `<path d="M46 60Q46 14 100 14T154 60Z" fill="${f}"/><rect x="42" y="50" width="116" height="15" rx="7" fill="${dk}"/>`,
    pirate: `<path d="M34 56Q40 16 100 4 160 16 166 56 130 40 100 42T34 56Z" fill="${A}"/><path d="M34 56Q70 34 100 36T166 56Q130 46 100 48T34 56Z" fill="${B}"/>${emblem(isEmblem(p) ? p : 'skull', 100, 24, 1, b)}`,
    horns: `<path d="M62 52Q34 40 38 6 56 28 80 40ZM138 52Q166 40 162 6 144 28 120 40Z" fill="${f}"/><path d="M41 18Q46 24 53 28M159 18Q154 24 147 28" stroke="${B}" stroke-width="5"/>`,
    dino: `<path d="M44 114Q34 2 100 2T156 114L146 100V84Q146 48 100 48T54 84V100Z" fill="${f}"/><path d="M64 14 58-10 82 6ZM88 4 100-24 112 4ZM118 6 142-10 136 14Z" fill="${B}"/><circle cx="74" cy="27" r="8" fill="#fff"/><circle cx="126" cy="27" r="8" fill="#fff"/><circle cx="75" cy="28" r="4.500" fill="#1f2230"/><circle cx="125" cy="28" r="4.500" fill="#1f2230"/><g class="jaw"><path d="M60 57 65 67 70 52 77 62 83 47 90 58 95 45 100 57 105 45 110 58 117 47 123 62 130 52 135 67 140 57 100 38Z" fill="#fff"/></g>`,
    ninja: `<path d="M50 74Q48 60 54 54 100 40 146 54 152 62 150 74 100 58 50 74Z" fill="${f}"/><path d="M148 58 178 48 170 62 180 74 148 68Z" fill="${A}"/><rect x="80" y="50" width="40" height="15" rx="4" fill="${B}"/>${emblem(isEmblem(p) ? p : 'shuriken', 100, 57, .5, a)}`,
    halo: `<ellipse cx="100" cy="12" rx="38" ry="10" fill="none" stroke="${A}" stroke-width="8"/>`,
    phones: `<path d="M46 88Q44 20 100 20T154 88" fill="none" stroke="${A}" stroke-width="8"/><rect x="36" y="76" width="20" height="34" rx="9" fill="${B}"/><rect x="144" y="76" width="20" height="34" rx="9" fill="${B}"/>`,
    flower: `<g transform="translate(136 44)">${[0, 72, 144, 216, 288].map(r => `<ellipse cy="-11" rx="7" ry="10" fill="${A}" transform="rotate(${r})"/>`).join('')}<circle r="7" fill="${B}"/></g>`,
    antlers: `<path d="M74 48Q66 22 44 16M62 28 58 4M126 48Q134 22 156 16M138 28 142 4" fill="none" stroke="${A}" stroke-width="8" stroke-linecap="round"/><path d="M54 58Q100 38 146 58" stroke="${B}" stroke-width="7" fill="none"/>`,
    pumpkin: `<path d="M46 66Q36 14 78 12 100 4 122 12 164 14 154 66Q100 48 46 66Z" fill="${A}"/><path d="M80 14Q70 30 74 54M120 14Q130 30 126 54M100 10V50" stroke="${dk}" stroke-width="4" fill="none"/><path d="M96 12 92-6 106-4 104 12Z" fill="${B}"/>`,
    knight: `<path fill-rule="evenodd" d="M46 128V80Q46 20 100 20T154 80V128L120 140V104H146V76H54V104H80V140Z" fill="${f}"/><path d="M100 22Q96-18 140-14 116 0 110 24Z" fill="${B}"/>`,
    grad: `<path d="M48 60V28H152V60Q100 46 48 60Z" fill="${dk}"/><path d="M100 4 170 28 100 50 30 28Z" fill="${A}"/><path d="M100 28 154 34V60" stroke="${B}" stroke-width="4" fill="none"/><circle cx="154" cy="62" r="6" fill="${B}"/>`,
    ears: `<path d="M56 50 46 6 86 32ZM144 50 154 6 114 32Z" fill="${A}"/><path d="M60 42 54 18 76 32ZM140 42 146 18 124 32Z" fill="${B}"/>`,
    chef: `<path d="M58 44Q34 34 44 12 54-6 74 2 82-18 104-14 124-14 130 2 152-4 158 16 162 36 142 44Z" fill="${f}"/><rect x="50" y="36" width="100" height="24" rx="6" fill="${B}"/><path d="M78 42V54M100 42V54M122 42V54" stroke="${dk}" stroke-width="3" opacity=".4"/>`,
    viking: `<path d="M50 34Q22 34 24-4 40 14 62 18ZM150 34Q178 34 176-4 160 14 138 18Z" fill="${B}"/><path d="M45 60Q45 12 100 12T155 60Z" fill="${f}"/><path d="M92 13H108V56H92Z" fill="${dk}"/><rect x="43" y="50" width="114" height="13" rx="5" fill="${dk}"/><circle cx="58" cy="56.500" r="3" fill="${B}"/><circle cx="100" cy="56.500" r="3" fill="${B}"/><circle cx="142" cy="56.500" r="3" fill="${B}"/>`,
    propeller: `<path d="M46 60Q46 18 100 18T154 60Z" fill="${f}"/><path d="M78 21Q66 36 68 60H46Q47 28 78 21ZM122 21Q134 36 132 60H154Q153 28 122 21Z" fill="${B}"/><path d="M100 18V4" stroke="${dk}" stroke-width="5"/><path d="M100 4Q70-14 58 0 72 14 100 4 130 14 142 0 130-14 100 4Z" fill="${B}"/><circle cx="100" cy="4" r="5" fill="${dk}"/><rect x="42" y="52" width="116" height="12" rx="6" fill="${dk}"/>`,
    headband: `<path d="M47 72Q50 54 60 50 100 40 140 50 150 54 153 72 100 52 47 72Z" fill="${f}"/>${emblem(isEmblem(p) ? p : 'star', 100, 52, .75, b)}`,
    beret: `<path d="M56 56Q24 50 32 28 44 4 100 4 152 2 162 22 168 44 144 56 100 44 56 56Z" fill="${f}"/><path d="M52 60Q52 48 100 47T148 60Q100 50 52 60Z" fill="${dk}"/><path d="M99 7 104-6" stroke="${dk}" stroke-width="6" stroke-linecap="round"/>${em(100, 28, 1.1)}`,
    bucket: `<path d="M58 44 66 8Q100 0 134 8L142 44Z" fill="${f}"/><path d="M57 38H143L170 66Q100 82 30 66Z" fill="${dk}"/><path d="M50 50Q100 62 150 50M42 57Q100 71 158 57" fill="none" stroke="${B}" stroke-width="2" stroke-dasharray="5 4"/>${em(100, 24, 1)}`,
    boater: `<path d="M56 50V12Q100 4 144 12V50Z" fill="${f}"/><path d="M56 32H144V48H56Z" fill="${B}"/><rect x="26" y="47" width="148" height="10" rx="5" fill="${f}"/><path d="M27 52H173" stroke="${dk}" stroke-width="2"/>${em(100, 21, .7)}`,
    nightcap: `<path d="M50 56Q54 4 102 2 148 0 168 58 150 34 140 32L150 56Z" fill="${f}"/><rect x="43" y="46" width="114" height="17" rx="8.500" fill="${B}"/><circle cx="168" cy="62" r="11" fill="${B}"/>${em(92, 28, .9)}`,
    sunhat: `<path d="M56 54Q56 6 100 6T144 54Z" fill="${f}"/><path d="M55 38H145L146 53H54Z" fill="${B}"/><ellipse cx="100" cy="55" rx="82" ry="10" fill="${dk}"/>${em(100, 45, .6)}`,
    hardhat: `<path d="M45 58Q45 12 100 12T155 58Z" fill="${f}"/><path d="M90 9Q100 5 110 9V46H90Z" fill="${dk}"/><rect x="40" y="50" width="120" height="11" rx="5.500" fill="${dk}"/><path d="M66 20Q62 32 62 46M134 20Q138 32 138 46" stroke="${dk}" stroke-width="4" fill="none"/>${em(100, 38, .9)}`,
    bow: `<path d="M100 26 64 6V48ZM100 26 136 6V48Z" fill="${f}"/><circle cx="100" cy="27" r="9" fill="${B}"/>`,
  }; return `<defs>${d}</defs>${m[s] || ''}`;
}
// Straps run from the shoulders down the front and under the arms.
const STRAPS = f => `<path d="M85 134Q79 146 79 162T69 192M115 134Q121 146 121 162T131 192" fill="none" stroke="${f}" stroke-width="7.5" stroke-linecap="round"/><path d="M79 160H121" stroke="${f}" stroke-width="4"/>`;
// A jetpack: two tanks side by side on a plate, with bands, domes, fins and nozzles. js/things.js has the same one as a solid.
const JET = (A, B, D, cone) => { const one = m => `<g transform="translate(${100 + m * 25} 0) scale(${m} 1)"><path d="M12 166 27 184V200L12 192Z" fill="${B}"/><rect x="-14" y="${cone ? 134 : 126}" width="28" height="${cone ? 64 : 72}" rx="${cone ? 5 : 14}" fill="${A}"/>${cone ? `<path d="M-14 137 0 108 14 137Z" fill="${B}"/>` : `<path d="M-14 141V140A14 14 0 0 1 14 140V141Z" fill="${B}"/>`}<path d="M-14 158H14V166H-14ZM-14 182H14V187H-14Z" fill="${cone ? '#fff' : B}"/><path d="M-8 197H8L11 207H-11Z" fill="#59627a"/></g><path class="flame" d="M${100 + m * 25 - 9} 207H${100 + m * 25 + 9}L${100 + m * 25} 238Z" fill="${cone ? '#ff9a1f' : B}"/>`; return `<rect x="84" y="142" width="32" height="46" rx="6" fill="${D}"/>` + one(-1) + one(1); };
// Extras: some sit behind the body, some in front, pets stand next to the player.
function drawExtra(id) {
  const P = propOf(cut(id).s); if (P) return { back: P.slot === 'back' ? P.art : '', front: P.slot === 'pet' ? `<g class="pet" transform="translate(172 250)">${P.art}</g>` : P.slot === 'neck' ? P.art : P.jet ? STRAPS('#8e1526') : '' };
  const T = themeOf(cut(id).s); if (T) return cut(id).s[0] === 'n' ? { back: '', front: `<path d="M80 134 100 162 120 134" fill="none" stroke="${'#' + six(T.bg[1])}" stroke-width="8" stroke-linejoin="round"/><g transform="translate(100 172) scale(.68)"><path d="M0-24 7-18 16-18 18-9 24-2 19 6 18 15 9 18 2 24-6 19-15 18-18 9-24 2-19-6-18-15-9-18Z" fill="#ffd76a" stroke="#c98a12" stroke-width="2"/><circle r="15.500" fill="#fff"/><circle r="15.500" fill="#${T.bg[0]}" fill-opacity=".28"/>${T.em}</g>` } : cut(id).s[0] === 'b' ? { back: T.back, front: T.front || '' } : { back: '', front: `<g class="pet" transform="translate(172 250)">${T.pet}</g>` };
  const { s, p, a, b } = cut(id), [d, f] = paint(isEmblem(p) ? 'plain' : p, a, b), A = p === 'gold' ? f : '#' + a, B = '#' + b, dk = shade(a, -.2), D = `<defs>${d}</defs>`; let back = '', front = '';
  const eyes = (x, y, g = 9) => `<circle cx="${x - g / 2}" cy="${y}" r="3" fill="#1c1c28"/><circle cx="${x + g / 2}" cy="${y}" r="3" fill="#1c1c28"/>`;
  switch (s) {
    case 'cape': back = `${D}<path d="M72 138H128L160 256Q100 274 40 256Z" fill="${f}"/>${isEmblem(p) ? emblem(p, 100, 236, 1.500, b) : ''}`; front = `<path d="M72 138Q100 154 128 138L126 132H74Z" fill="${A}"/><circle cx="100" cy="146" r="6" fill="${B}"/>`; break;
    case 'wings': back = `${D}<path d="M88 150Q50 96 8 110 18 130 14 146 28 152 28 170 46 172 52 188 74 186 88 170ZM112 150Q150 96 192 110 182 130 186 146 172 152 172 170 154 172 148 188 126 186 112 170Z" fill="${f}"/><path d="M80 160Q50 130 22 122M120 160Q150 130 178 122" stroke="${B}" stroke-width="4" fill="none"/>`; break;
    case 'pack': back = `${D}<rect x="48" y="140" width="104" height="66" rx="20" fill="${f}"/>${isEmblem(p) ? emblem(p, 100, 176, 1.900, b) : ''}`; front = STRAPS(B); break;
    case 'jet': back = JET(A, B, dk); front = STRAPS(dk); break;
    case 'scarf': front = `${D}<path d="M66 134Q100 154 134 134L136 146Q100 168 64 146Z" fill="${f}"/><path d="M112 150H130L136 192H114Z" fill="${f}"/><path d="M114 192H136" stroke="${B}" stroke-width="5"/>${isEmblem(p) ? emblem(p, 123, 174, .750, b) : ''}`; break;
    case 'chain': front = `<path d="M76 136Q100 182 124 136" fill="none" stroke="${A}" stroke-width="5" stroke-dasharray="7 3"/>${emblem(isEmblem(p) ? p : 'coin', 100, 172, 1.100, b)}`; break;
    case 'medal': front = `<path d="M82 134 100 168 118 134" fill="none" stroke="${B}" stroke-width="8"/><circle cx="100" cy="176" r="13" fill="${A}"/>${emblem(isEmblem(p) ? p : 'star', 100, 176, .7, 'ffffff')}`; break;
    case 'apron': front = `${D}<path d="M85 136 80 156M115 136 120 156" stroke="${B}" stroke-width="5" fill="none"/><path d="M79 152H121L123 180H133L135 226Q100 236 65 226L67 180H77Z" fill="${f}"/><path d="M79 152H121L121.500 158H78.500Z" fill="${B}"/><path d="M82 198H118V210Q100 220 82 210Z" fill="${dk}"/>${isEmblem(p) ? emblem(p, 100, 176, 1.200, b) : ''}`; break;
    case 'stetho': front = `<path d="M83 134Q80 160 92 168 100 172 108 168 120 160 117 134M100 171Q100 190 113 189" fill="none" stroke="${A}" stroke-width="4.500" stroke-linecap="round"/><circle cx="117" cy="188" r="8" fill="${B}"/><circle cx="117" cy="188" r="4" fill="${A}"/>`; break;
    case 'lei': front = [...Array(11).keys()].map(i => { const t = i / 10, x = 75 + 50 * t, y = 138 + 124 * t * (1 - t); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${i * 31})">${[0, 72, 144, 216, 288].map(q => `<circle cy="-4.600" r="4" fill="${i % 2 ? B : A}" transform="rotate(${q})"/>`).join('')}<circle r="2.600" fill="${i % 2 ? '#fff' : '#ffd23f'}"/></g>`; }).join(''); break;
    case 'surfboard': back = `<g transform="translate(100 196) rotate(28) scale(.76) translate(-100 -155)"><path d="M100 44Q134 92 130 176 126 236 100 266 74 236 70 176 66 92 100 44Z" fill="${A}"/><path d="M71 150H129.500L130 174H70Z" fill="${B}"/><path d="M71 182H130" stroke="${B}" stroke-width="5"/><path d="M100 52V260" stroke="${dk}" stroke-width="3"/>${isEmblem(p) ? emblem(p, 100, 112, 1.700, b) : ''}</g>`; front = STRAPS(dk); break;
    case 'tie': front = `<path d="M100 144 78 134V156ZM100 144 122 134V156Z" fill="${A}"/><circle cx="100" cy="145" r="6" fill="${B}"/>`; break;
    case 'tail': back = `<path d="M120 210Q176 220 178 262 184 276 192 268 196 210 130 192Z" fill="${A}"/><path d="M150 210 160 196 164 218ZM172 226 186 218 182 240Z" fill="${B}"/>`; break;
    case 'balloon': back = `<path d="M150 192Q168 140 160 74" fill="none" stroke="#8b93a8" stroke-width="2.500"/><g class="float"><ellipse cx="162" cy="44" rx="26" ry="32" fill="${A}"/>${emblem(isEmblem(p) ? p : 'star', 162, 44, 1.200, b)}<path d="M156 76H168L162 70Z" fill="${dk}"/></g>`; break;
    case 'sack': back = `<path d="M128 150Q176 134 184 186 184 222 148 220 118 214 128 150Z" fill="${A}"/>${emblem(isEmblem(p) ? p : 'coin', 160, 186, 1.300, b)}`; break;
    case 'cat': case 'dog': front = `<g class="pet" transform="translate(172 252)"><ellipse cy="14" rx="19" ry="17" fill="${A}"/><circle cy="-10" r="18" fill="${A}"/>${s === 'cat' ? `<path d="M-17-14-15-36-2-26ZM17-14 15-36 2-26Z" fill="${A}"/>` : `<path d="M-16-20Q-30-14-24 6L-14 0ZM16-20Q30-14 24 6L14 0Z" fill="${B}"/>`}<ellipse cy="-3" rx="8" ry="6" fill="${B}"/><circle cy="-6" r="2.500" fill="#1c1c28"/>${eyes(0, -14, 14)}<path d="M-8 28V20M8 28V20" stroke="${B}" stroke-width="7" stroke-linecap="round"/></g>`; break;
    case 'guitar': back = `<g transform="rotate(38 100 180)"><rect x="93" y="70" width="14" height="80" rx="3" fill="${dk}"/><rect x="88" y="54" width="24" height="24" rx="5" fill="${A}"/><path d="M100 138Q128 134 126 158 120 172 134 188 138 222 100 224 62 222 66 188 80 172 74 158 72 134 100 138Z" fill="${A}"/><circle cx="100" cy="180" r="12" fill="${B}"/>${isEmblem(p) ? emblem(p, 100, 202, .800, b) : ''}<path d="M97 66V206M103 66V206" stroke="#fff" stroke-width="1.500" opacity=".8"/></g>`; front = `<path d="M74 138 128 200" stroke="${B}" stroke-width="7" stroke-linecap="round"/>`; break;
    case 'penguin': front = `<g class="pet" transform="translate(172 250)"><ellipse cy="0" rx="21" ry="30" fill="${A}"/><path d="M-19-6Q-32 6-25 18ZM19-6Q32 6 25 18Z" fill="${A}"/><ellipse cy="6" rx="14" ry="21" fill="#fff"/><circle cx="-6" cy="-12" r="7" fill="#fff"/><circle cx="6" cy="-12" r="7" fill="#fff"/>${eyes(0, -12, 11)}<path d="M-6-6H6L0 2Z" fill="#ffb21f"/><path d="M-16 28H-2V34H-18ZM2 28H16L18 34H2Z" fill="#ffb21f"/><path d="M-14 4Q0 12 14 4" fill="none" stroke="${B}" stroke-width="5"/></g>`; break;
    case 'fox': front = `<g class="pet" transform="translate(170 252)"><path d="M14 22Q40 18 34-14 18-4 12 14Z" fill="${A}"/><path d="M34-14Q24-8 21 0L33 3Q36-6 34-14Z" fill="#fff"/><ellipse cy="14" rx="17" ry="17" fill="${A}"/><path d="M-20-32-4-24H4L20-32 18-8 0 6-18-8Z" fill="${A}"/><path d="M-17-9-6-8 0 5ZM17-9 6-8 0 5Z" fill="#fff"/>${eyes(0, -13, 14)}<circle cy="2" r="3.500" fill="#1c1c28"/><path d="M-12 1Q0 10 12 1" fill="none" stroke="${B}" stroke-width="5"/></g>`; break;
    case 'bunny': front = `<g class="pet" transform="translate(172 252)"><path d="M-14-20Q-22-52-10-54 0-52-3-22ZM14-20Q22-52 10-54 0-52 3-22Z" fill="${A}"/><path d="M-12-26Q-15-46-10-47-5-45-6-26ZM12-26Q15-46 10-47 5-45 6-26Z" fill="${B}"/><circle cx="17" cy="18" r="7" fill="#fff"/><ellipse cy="14" rx="17" ry="17" fill="${A}"/><circle cy="-10" r="17" fill="${A}"/><ellipse cy="17" rx="10" ry="11" fill="#fff"/>${eyes(0, -13, 14)}<path d="M-3.500-7H3.500L0-3Z" fill="${B}"/><path d="M0-3V0M-5 1Q-2 3 0 0 2 3 5 1" fill="none" stroke="#1c1c28" stroke-width="1.800" stroke-linecap="round"/><path d="M-3 2H3V6H-3Z" fill="#fff"/><ellipse cx="-10" cy="29" rx="9" ry="5" fill="${A}"/><ellipse cx="10" cy="29" rx="9" ry="5" fill="${A}"/></g>`; break;
    case 'turtle': front = `<g class="pet" transform="translate(174 252)"><path d="M22 20 34 26 20 27Z" fill="${B}"/><rect x="-18" y="18" width="12" height="14" rx="5" fill="${B}"/><rect x="8" y="18" width="12" height="14" rx="5" fill="${B}"/><circle cx="-24" cy="0" r="12" fill="${B}"/><path d="M-20 8-8 14V24L-22 14Z" fill="${B}"/><path d="M-22 22Q-22-14 3-14T28 22Z" fill="${A}"/><path d="M-5-3H11L16 8 9 18H-4L-11 8ZM-5-3-10-9M11-3 15-9M16 8 25 8M-11 8-20 8" fill="none" stroke="${dk}" stroke-width="3" stroke-linejoin="round"/><rect x="-24" y="18" width="54" height="7" rx="3.500" fill="${dk}"/><circle cx="-28" cy="-3" r="2.800" fill="#1c1c28"/><circle cx="-19" cy="-3" r="2.800" fill="#1c1c28"/><path d="M-28 4q4.500 4 9 0" fill="none" stroke="#1c1c28" stroke-width="2" stroke-linecap="round"/></g>`; break;
    case 'hedgehog': front = `<g class="pet" transform="translate(172 252)"><path d="M-21 24-29 17-23 10-31 1-23-3-28-13-18-14-20-25-10-22-7-33 1-26 9-33 12-22 21-24 19-13 29-12 23-2 31 2 23 10 29 17 21 24Z" fill="${A}"/><path d="M-15-8-17-14M-6-16-7-23M6-16 8-23M15-8 18-14" stroke="${dk}" stroke-width="3" stroke-linecap="round"/><ellipse cy="9" rx="18" ry="19" fill="${B}"/><circle cx="-14" cy="-7" r="5" fill="${B}"/><circle cx="14" cy="-7" r="5" fill="${B}"/>${eyes(0, 1, 15)}<circle cy="8" r="3.600" fill="#1c1c28"/><path d="M-5 13q5 5 10 0" fill="none" stroke="#1c1c28" stroke-width="2" stroke-linecap="round"/><ellipse cx="-9" cy="29" rx="7" ry="4" fill="${dk}"/><ellipse cx="9" cy="29" rx="7" ry="4" fill="${dk}"/></g>`; break;
    case 'panda': front = `<g class="pet" transform="translate(172 252)"><circle cx="-15" cy="-26" r="8" fill="${A}"/><circle cx="15" cy="-26" r="8" fill="${A}"/><ellipse cy="14" rx="20" ry="17" fill="#fff"/><path d="M-20 8Q-8 14-10 28-22 26-20 8ZM20 8Q8 14 10 28 22 26 20 8Z" fill="${A}"/><circle cy="-11" r="19" fill="#fff"/><ellipse cx="-8" cy="-13" rx="6" ry="7" fill="${A}"/><ellipse cx="8" cy="-13" rx="6" ry="7" fill="${A}"/><circle cx="-7" cy="-13" r="2.200" fill="#fff"/><circle cx="7" cy="-13" r="2.200" fill="#fff"/><ellipse cy="-5" rx="3.500" ry="2.500" fill="#1c1c28"/><path d="M-12 3Q0 11 12 3" fill="none" stroke="${B}" stroke-width="5"/></g>`; break;
    case 'ghost': front = `<g class="float"><path d="M154 262V222Q154 200 173 200T192 222V262L184 254 173 262 162 254Z" fill="${A}"/>${eyes(173, 222, 13)}<ellipse cx="173" cy="234" rx="5" ry="6" fill="${B}"/></g>`; break;
    case 'ufo': front = `<g class="float"><path d="M158 212A15 16 0 0 1 188 212Z" fill="${B}" opacity=".7"/><ellipse cx="173" cy="216" rx="26" ry="9" fill="${A}"/><circle cx="160" cy="217" r="2.500" fill="#fff"/><circle cx="173" cy="219" r="2.500" fill="#fff"/><circle cx="186" cy="217" r="2.500" fill="#fff"/></g>`; break;
    case 'bird': front = `<g class="pet" transform="translate(162 126)"><g class="float">${KIT.wing(-4, 0, `<path d="M2 4Q-8-34-30-36-26-26-30-18-22-16-22-6-14-6-10 6Z" fill="${dk}"/>`, 'side far')}<path d="M-12 6Q-14-20 4-20T20 2Q18 20 4 22L-10 38Z" fill="${A}"/><path d="M16-12 30-6 17 0Z" fill="#ffb21f"/><circle cx="9" cy="-10" r="3" fill="#1c1c28"/>${KIT.wing(-2, 4, `<path d="M6 4Q-10-26-38-24-32-16-36-8-27-6-26 3-17 3-8 14 4 14 6 4Z" fill="${B}"/>`, 'side near')}</g></g>`; break;
    case 'drake': front = `<g class="pet" transform="translate(172 250)"><g class="float">${KIT.mz(KIT.wing(10, 2, `<path d="M6-2Q16-30 38-26 32-18 34-8 27-8 24 2 17 0 6 9Z" fill="${B}"/>`))}<ellipse cy="14" rx="17" ry="17" fill="${A}"/><circle cy="-12" r="17" fill="${A}"/><path d="M-12-24-14-38-4-28ZM12-24 14-38 4-28Z" fill="${B}"/>${eyes(0, -15, 14)}<path d="M-6-5H6" stroke="${dk}" stroke-width="3" stroke-linecap="round"/><ellipse cy="17" rx="9" ry="11" fill="${B}" opacity=".7"/></g></g>`; break;
    case 'bot': front = `<g class="pet" transform="translate(172 250)"><rect x="-17" y="-2" width="34" height="28" rx="7" fill="${A}"/><rect x="-19" y="-30" width="38" height="26" rx="9" fill="${A}"/><rect x="-14" y="-25" width="28" height="15" rx="6" fill="#10142a"/><circle cx="-6" cy="-17" r="3.500" fill="${B}"/><circle cx="6" cy="-17" r="3.500" fill="${B}"/><path d="M0-30V-40" stroke="${A}" stroke-width="4"/><circle cy="-42" r="4" fill="${B}"/></g>`; break;
  } if (p === 'gold') { if (!back) front = D + front; else if (!back.startsWith(D)) back = D + back; } return { back, front };
}
function drawScene(id) { const P = propOf(cut(id).s); if (P) return P.art; const T = themeOf(cut(id).s); if (T) return T.scene; const { p, a, b } = cut(id), [d, f] = paint(isEmblem(p) ? 'plain' : p, a, b); let e = ''; if (isEmblem(p)) for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) e += emblem(p, 25 + x * 50 + (y % 2) * 22, 20 + y * 65, 1.200, b); return `<defs>${d}</defs><rect x="-40" y="-40" width="280" height="380" fill="${f}"/>${e}`; }

const EYES = [
  g => g(`<g class="pup"><ellipse rx="7" ry="9.500" fill="#1c1c28"/><circle cx="2.500" cy="-3.500" r="2.600" fill="#fff"/></g>`),
  g => g(`<ellipse rx="10" ry="12" fill="#fff"/><g class="pup"><circle cx="0" cy="1" r="6.500" fill="#1c1c28"/><circle cx="2.500" cy="-2" r="2.200" fill="#fff"/></g>`),
  g => g(`<path d="M-8 2Q0-9 8 2" fill="none" stroke="#1c1c28" stroke-width="4.500" stroke-linecap="round"/>`),
  g => g(`<g class="pup"><ellipse rx="7" ry="9.500" fill="#1c1c28"/><circle cx="2.500" cy="-3.500" r="2.600" fill="#fff"/></g><path d="M-9-7-13-11M-5-10-7-15M0-11V-16" stroke="#1c1c28" stroke-width="2.600" stroke-linecap="round"/>`),
  g => g(`<ellipse rx="10" ry="12" fill="#fff"/><g class="pup"><circle cx="0" cy="2" r="6.500" fill="#2f7a4d"/><circle cx="0" cy="2" r="3.500" fill="#1c1c28"/></g><path d="M-11-3Q0-12 11-3V-14H-11Z" fill="var(--skin)"/>`),
];
const MOUTHS = ['M88 112Q100 124 112 112', 'M86 110Q100 114 114 110 112 128 100 128T86 110Z', 'M92 116Q104 118 112 110', 'M90 114H110', 'M84 109Q100 130 116 109Z'];
const FACE = [[0, 0, 0], [1, 1, 0], [0, 2, 1], [3, 0, 2], [2, 4, 2], [4, 3, 0], [3, 1, 1], [1, 2, 0], [0, 4, 2]]; // eyes, mouth, detail

// Hats that cover the top of the head hide the hair above this line.
const BRIM = { cap: 54, beanie: 56, top: 50, santa: 54, witch: 52, cowboy: 58, police: 52, robber: 56, pirate: 48, pumpkin: 54, grad: 46, chef: 50, viking: 56, propeller: 56, nightcap: 54, sunhat: 52, hardhat: 56, dino: 999, knight: 999, space: 999, party: 30, beret: 52, bucket: 52, boater: 50 };
// Hair of which a hat covers most disappears completely, so no loose bits stick out. hair style -> the lowest edge of a hat that still leaves most of it in view. 999 above: a hat around the whole head.
const HAIR_FITS = { 1: 49, 2: 49, 3: 40, 5: 20, 7: 20 };
function hair(style, c) {
  const C = '#' + c, D = shade(c, -.15), fringe = `<path d="M50 88Q42 34 102 32 160 34 150 88 144 58 118 52 90 76 50 88Z" fill="${C}"/>`, r = { back: '', front: '' };
  switch (style) {
    case 1: r.front = `<path d="M50 86Q44 36 100 32 156 36 150 86 146 64 128 58 100 68 72 58 54 64 50 86Z" fill="${C}"/>`; break;
    case 2: r.front = fringe; break;
    case 3: r.front = [[56, 66, 14], [66, 48, 16], [84, 38, 17], [104, 35, 17], [124, 40, 17], [140, 54, 15], [147, 72, 11]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${C}"/>`).join(''); break;
    case 4: r.back = `<path d="M44 90Q40 28 100 28T156 90L162 156Q100 176 38 156Z" fill="${D}"/>`; r.front = fringe; break;
    case 5: r.back = `<circle cx="100" cy="24" r="20" fill="${D}"/>`; r.front = `<path d="M50 86Q44 36 100 32 156 36 150 86 140 56 100 54T50 86Z" fill="${C}"/>`; break;
    case 6: r.back = `<path d="M138 50Q190 56 176 140 152 134 146 90Z" fill="${D}"/>`; r.front = `<path d="M50 86Q44 36 100 32 156 36 150 86 140 56 100 54T50 86Z" fill="${C}"/>`; break;
    case 7: r.front = `<path d="M86 54Q78 6 100 4T114 54Q100 60 86 54Z" fill="${C}"/>`; break;
    case 8: r.back = `<circle cx="100" cy="72" r="66" fill="${D}"/>`; r.front = `<path d="M51 84Q50 44 100 42T149 84Q132 58 100 60T51 84Z" fill="${C}"/>`; break;
    case 9: r.back = `<path d="M42 90Q38 28 100 28T158 90L156 126Q140 134 138 104H62Q60 134 44 126Z" fill="${D}"/>`; r.front = `<path d="M51 80Q54 40 100 38T149 80Q100 62 51 80Z" fill="${C}"/>`; break;
    case 10: r.back = `<path d="M40 92Q38 24 100 24T160 92L168 164Q100 188 32 164Z" fill="${D}"/>`; r.front = `<path fill-rule="evenodd" d="M44 92Q42 26 100 26T156 92Q156 142 100 150 44 142 44 92ZM100 50Q60 52 60 92 62 132 100 134 138 132 140 92 140 52 100 50Z" fill="${C}"/>`; break;
  } return r;
}
// A collected face: eyes, nose, mouth and what belongs to it, without the head.
function drawLook(id) {
  const { s } = cut(id), F = WHOLE[s]; if (!F) return ''; const own = themeOf(s) ? themeOf(s).look : '';
  return `<g class="eyes"><g transform="translate(79 92)">${F.eyes[0]}</g><g transform="translate(121 92)">${F.eyes[1]}</g></g>${F.art}${own ? `<g>${own}</g>` : ''}${F.mouth ? `<g class="mouth">${F.mouth}</g><ellipse class="mouth-talk" cx="100" cy="116" rx="10" ry="8" fill="#8c2230"/>` : ''}`;
}
const headArt = sk => `<circle cx="51" cy="94" r="10" fill="#${sk}"/><circle cx="149" cy="94" r="10" fill="#${sk}"/><rect x="51" y="40" width="98" height="94" rx="44" fill="#${sk}"/>`;
// Everything a character is made of, as drawings: used by the still character below and by the jointed one in js/rig.js.
function partsOf(a) {
  const look = WHOLE[cut(a.look).s], sk = look && look.skin || SKINS[a.skin] || SKINS[1], SK = '#' + sk, dk = shade(sk, -.13), sh = drawShirt(a.shirt), h = hair(a.hair, hairHex(a.hairC)), pet = a.extra && slotOf(a.extra) === 'extra' ? drawExtra(a.extra).front : '', ex = ['back', 'neck'].map(k => a[k]).filter(Boolean).map(drawExtra).reduce((x, y) => ({ back: x.back + (y.back || ''), front: x.front + (y.front || '') }), { back: '', front: '' }), F = FACE[a.face] || FACE[0];
  const eye = EYES[F[0]](x => `<g transform="translate(79 92)">${x}</g><g transform="translate(121 92)">${x}</g>`), mo = F[1], open = mo === 1 || mo === 4, worn = cut(a.hat).s, mask = cut(a.glasses).s, brim = (themeOf(worn) || propOf(worn) || {}).brim || BRIM[worn], covered = brim > (HAIR_FITS[a.hair] || 900), hid = ++uid;
  // Tucks hair under a hat; the big round style keeps showing behind it.
  const under = (x, back) => !x || covered || !back && /^(clown|robot)$/.test(mask) ? '' : brim && !(back && a.hair === 8) ? `<clipPath id="h${hid}${back ? 'b' : 'f'}"><path d="M-20 ${brim}H220V300H-20Z"/></clipPath><g clip-path="url(#h${hid}${back ? 'b' : 'f'})">${x}</g>` : x;
  const face = look ? drawLook(a.look) : `<g class="eyes">${eye}</g><path d="M96 100Q100 106 104 100" fill="none" stroke="${dk}" stroke-width="4" stroke-linecap="round"/>
${F[2] === 1 ? `<g fill="${dk}"><circle cx="68" cy="108" r="2"/><circle cx="74" cy="112" r="2"/><circle cx="132" cy="108" r="2"/><circle cx="126" cy="112" r="2"/></g>` : F[2] === 2 ? '<g fill="#ff6b6b" opacity=".35"><circle cx="68" cy="110" r="8"/><circle cx="132" cy="110" r="8"/></g>' : ''}
<path class="mouth" d="${MOUTHS[mo]}" fill="${open ? '#8c2230' : 'none'}" stroke="${open ? 'none' : '#5a2a22'}" stroke-width="4.500" stroke-linecap="round"/><ellipse class="mouth-talk" cx="100" cy="116" rx="10" ry="8" fill="#8c2230"/>`;
  return { sk, SK, dk, sh, ex, pet, bare: face, face: face + (a.glasses ? drawGlasses(a.glasses) : ''), brim, under, hairBack: under(h.back, 1), hairFront: under(h.front), hat: a.hat ? drawHat(a.hat) : '', sleeve: sh.fill.startsWith('url') ? '#' + cut(baseId(a.shirt)).a : sh.fill, bib: /^pants:overall/.test(baseId(a.pants)) };
}
/* Draw a whole character. o.view crops: 'head' or 'full'. o.rig, or a victory animation, draws the jointed character. */
function avatar(a, o = {}) {
  if (o.view !== 'head' && (o.rig || /\bem-/.test(o.cls))) return Rig.draw(a, o);
  const { SK, dk, sk, sh, ex, pet, face, hairBack, hairFront, hat, sleeve, bib } = partsOf(a), full = o.view !== 'head';
  const arm = p => p ? Depth.tube(p, sleeve, 22) : '';
  // An arm that holds something is raised, with the thing drawn in its hand.
  const armOf = (r, item) => { const g = `${Depth.tube(r ? 'M128 150Q148 168 149 194' : 'M72 150Q52 168 51 194', SK, 18)}${arm(r ? sh.arm2 : sh.arm)}`, x = r ? 149 : 51, hand = `<circle cx="${x}" cy="200" r="10" fill="${SK}"/>`; return item ? `<g class="holds"><g transform="rotate(${r ? -62 : 62} ${r ? 128 : 72} 150)">${g}</g><g transform="translate(${r ? 182 : 18} 155)">${item}<circle r="9" fill="${SK}"/></g></g>` : `<g class="arm-${r ? 'r' : 'l'}">${g}${hand}</g>`; };
  return Depth.on(`<svg class="av ${o.cls || ''}" viewBox="${full ? '0 -30 200 320' : '36 -6 128 146'}" style="--skin:${SK};--nose:${dk}" aria-hidden="true"><g class="av-all">${full ? '<ellipse cx="100" cy="281" rx="52" ry="7" fill="#000" opacity=".12"/>' : ''}<g>${ex.back}</g>${full ? `<g>${Depth.tube(`M82 206V${o.sit ? 244 : 262}M118 206V${o.sit ? 244 : 262}`, SK, 20)}${o.sit ? `<g transform="translate(0 -28)">${drawShoes(a.shoes)}</g><g transform="translate(0 82.400) scale(1 .6)">${drawPants(a.pants)}</g>` : drawShoes(a.shoes) + drawPants(a.pants)}</g>` : ''}
<g class="av-top">${hairBack}${armOf(0, o.left)}${armOf(1, o.right)}
<rect x="88" y="120" width="24" height="24" rx="8" fill="${dk}"/><defs>${sh.defs}</defs>${sh.body}${bib && full ? drawPants(a.pants, 1) : ''}
<g class="av-head">${headArt(sk)}${face}${hairFront}${hat}</g></g>${ex.front}${pet ? `<g class="mypet">${pet}</g>` : ''}</g></svg>`);
}
// A picture of one item on its own, for the shop, passes and wardrobe.
const VIEW = { shirt: '34 118 132 106', pants: '48 196 104 80', shoes: '54 236 92 50', glasses: '40 60 120 66', look: '34 34 132 118', hat: '20 -34 164 184', extra: '0 6 206 280', scene: '0 0 200 300' };
function itemArt(id, who) {
  const k = cut(id).k; let x, v = VIEW[k]; if (k === 'emote') return `<span class="emoteart">${avatar({ ...(S ? S.av : DEFAULT_AV()), extra: '', back: '', ...who }, { cls: 'em-' + cut(id).s })}</span>`; if (k === 'idle') return `<span class="emoteart">${avatar({ ...(S ? S.av : DEFAULT_AV()), extra: '', back: '', ...who }, { cls: 'em-i_' + cut(id).s })}</span>`; if (k === 'title') return `<span class="titleart" dir="auto">${esc(titleText(id))}</span>`;
  if (k === 'shirt') { const s = drawShirt(id), c = s.fill.startsWith('url') ? '#' + cut(baseId(id)).a : s.fill; x = `<defs>${s.defs}</defs>${s.arm ? Depth.tube(s.arm + s.arm2, c, 22) : ''}${s.body}`; }
  else if (k === 'pants') { x = drawPants(id); if (/:overall/.test(baseId(id))) v = '40 134 120 140'; } else if (k === 'shoes') x = drawShoes(id); else if (k === 'glasses') { x = drawGlasses(id); if (/:(clown|skull|kitty|robot|snorkel|beard|stache|[tpbn]-)/.test(id)) v = '22 10 156 130'; }
  else if (k === 'hat') { x = drawHat(id); v = /:[tp]-/.test(id) ? '4 -40 192 170' : /:(space|knight|dino)/.test(id) ? '24 -20 160 176' : '20 -34 164 112'; }
  else if (k === 'look') { const sk = WHOLE[cut(id).s]?.skin || SKINS[S ? S.av.skin : 1] || SKINS[1]; x = `<g style="--skin:#${sk};--nose:${shade(sk, -.13)}">${headArt(sk)}${drawLook(id)}</g>`; }
  else if (k === 'scene') x = drawScene(id);
  else { const e = drawExtra(id), s = cut(id).s, P = propOf(s); x = e.back + e.front; v = { cape: '30 124 140 150', wings: '0 90 200 110', pack: '38 126 124 92', jet: '40 122 120 120', scarf: '54 124 92 80', chain: '66 128 68 62', medal: '66 128 68 66', tie: '70 128 60 34', apron: '52 126 96 108', stetho: '68 126 66 76', lei: '60 124 80 60', surfboard: '20 104 160 180', bunny: '134 190 76 96', turtle: '132 208 80 80', tail: '112 184 90 96', balloon: '126 6 74 116', guitar: '20 60 150 160', sack: '112 136 84 94', bird: '120 84 76 86', drake: '130 202 84 84' }[s] || (P ? { back: '-10 60 220 210', pet: '118 178 108 108', neck: '54 118 92 100' }[P.slot] : s.startsWith('b-') ? '-10 60 220 210' : s.startsWith('t-') ? '122 196 100 96' : s.startsWith('n-') ? '62 126 76 70' : '') || '134 198 72 86'; }
  return `<svg class="item" viewBox="${v}" aria-hidden="true">${k === 'scene' ? x : Depth.on(x)}</svg>`;
}
