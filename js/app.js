// Screens around the map: sign-up, character editor, profile, rewards, shop and settings.
'use strict';
const VERSION = '1.2', CHANGES = [{ v: '1.2', d: '2026-12-26', items: ['c8', 'c9', 'c10', 'c11', 'c12', 'c13'] }, { v: '1.1', d: '2026-12-26', items: ['c4', 'c7', 'c5', 'c6'] }, { v: '1.0', d: '2026-12-26', items: ['c1', 'c2', 'c3'] }];
const ic = (d, x = '') => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" ${x}>${d}</svg>`;
const ICON = {
  map: ic('<circle cx="12" cy="12" r="10" fill="#35c9e6"/><path d="M5 5.500Q9 3 11 5T9 9 7 12 4 11 2.500 9 5 5.500ZM13 8Q17 5 20.500 7.500 22.500 12 20 16 16 18 15 14T13 8ZM8 15Q12 15 11 18T8 21Q6 18 8 15Z" fill="#3fbf4d"/>'),
  profile: ic('<circle cx="12" cy="8" r="5.500" fill="#ffc592"/><path d="M6.500 8Q6 2 12 2T17.500 8Q15 4.500 12 5T6.500 8Z" fill="#7a4522"/><path d="M2.500 22Q3 14.500 12 14.500T21.500 22Z" fill="#ff5a1f"/>'),
  rewards: ic('<rect x="3" y="10" width="18" height="12" rx="2" fill="#e6334a"/><rect x="2" y="6.500" width="20" height="5" rx="1.500" fill="#ff5b6e"/><path d="M10 6.500H14V22H10Z" fill="#ffd23f"/><path d="M12 6.500Q4 6 6 2.500T12 6.500 18 2.500 12 6.500Z" fill="none" stroke="#ffd23f" stroke-width="2.200"/>'),
  shop: ic('<path d="M3 9H21V20Q21 22 19 22H5Q3 22 3 20Z" fill="#ffe3b0"/><path d="M2 3H22L23 9Q21 12 18.500 9.500 15.500 12 12 9.500 8.500 12 5.500 9.500 3 12 1 9Z" fill="#7a4fe0"/><path d="M7 3H12V9.500Q8.500 12 5.500 9.500ZM17 3H22L23 9Q21 12 18.500 9.500Z" fill="#b99cff"/><rect x="13" y="14" width="5" height="8" rx="1" fill="#a86a2f"/><rect x="5.500" y="14" width="5" height="4" rx="1" fill="#6cc8ee"/>'),
  settings: ic('<path d="M10 1H14L14.700 4 17.300 5.100 20 3.500 22.500 6.500 20.700 9 21.200 11.500 23 13 21.500 16.500 18.600 16.500 17 18.500 17.500 21.500 14 23 12 20.700 10 23 6.500 21.500 7 18.500 5.400 16.500 2.500 16.500 1 13 2.800 11.500 3.300 9 1.500 6.500 4 3.500 6.700 5.100 9.300 4Z" fill="#8492ab"/><circle cx="12" cy="12" r="4" fill="#fff"/>'),
  back: ic('<path d="M14.500 5 7.500 12 14.500 19" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'),
  coin: ic('<circle cx="12" cy="12" r="10.500" fill="#e09a00"/><circle cx="12" cy="11" r="9.500" fill="#ffc928"/><path d="M8 7H16V11Q16 14 12.500 14L9 17V14Q8 14 8 12.500Z" fill="#e09a00"/>'),
  sound: ic('<path d="M3 9H7L13 4V20L7 15H3Z" fill="currentColor"/><path d="M16 8Q19 12 16 16M18.500 5Q24 12 18.500 19" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/>'),
  tick: ic('<path d="M5 13 10 18 20 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'), cross: ic('<path d="M6 6 18 18M18 6 6 18" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'),
  trophy: ic('<path d="M6 2H18V9Q18 15 12 15T6 9Z" fill="#ffc928"/><path d="M6 4H2Q2 10 7 10.500M18 4H22Q22 10 17 10.500" fill="none" stroke="#e09a00" stroke-width="2"/><path d="M10.500 14H13.500V18H10.500Z" fill="#e09a00"/><rect x="7" y="18" width="10" height="4" rx="1.500" fill="#a86a2f"/>'),
  lock: ic('<rect x="4" y="10" width="16" height="12" rx="3" fill="currentColor"/><path d="M8 10V7Q8 3 12 3T16 7V10" fill="none" stroke="currentColor" stroke-width="2.800"/>'),
  gTime: ic('<circle cx="12" cy="13" r="9" fill="#fff" stroke="#1c9cea" stroke-width="3"/><path d="M12 8V13L15 15M9 1.500H15" stroke="#1c9cea" stroke-width="2.600" fill="none" stroke-linecap="round"/>'), gPerfect: ic('<circle cx="12" cy="12" r="10" fill="#ff4b5f"/><circle cx="12" cy="12" r="6.500" fill="#fff"/><circle cx="12" cy="12" r="3.300" fill="#ff4b5f"/>'),
  gCombo: ic('<path d="M12 1C14 7 20 9 19.500 15 19 20 15.500 23 12 23S4.500 20 4.500 14.500C4.500 11 7 10 8 6 11 8 12 5 12 1Z" fill="#ff8a1f"/><path d="M12 11C13 14 16 15 15.500 18 15 20.500 13.500 21.500 12 21.500S8.500 20.500 8.500 17.500 11 14 12 11Z" fill="#ffd23f"/>'), gHint: ic('<path d="M12 1.500A7.500 7.500 0 0 1 16 15.500V18H8V15.500A7.500 7.500 0 0 1 12 1.500Z" fill="#ffd23f"/><rect x="8.500" y="19" width="7" height="3.500" rx="1.500" fill="#8492ab"/>'),
  warn: ic('<path d="M12 1.500 23.500 22H.500Z" fill="#ffc928" stroke="#b81c38" stroke-width="1.500" stroke-linejoin="round"/><path d="M12 8V14.500" stroke="#b81c38" stroke-width="2.800" stroke-linecap="round"/><circle cx="12" cy="18.500" r="1.700" fill="#b81c38"/>'),
  boat: ic('<path d="M11 1V14H3Q5 5 11 1Z" fill="#fff" stroke="#8492ab"/><path d="M13 3Q20 8 21 14H13Z" fill="#ff8a3c"/><path d="M1 16H23Q21 22 17 22H7Q3 22 1 16Z" fill="#e6394a"/>'), plane: ic('<path d="M10 2H13L17 10H21Q23.500 10 23.500 12T21 14H17L13 22H10L12 14H6L4 17H1.500L3 12 1.500 7H4L6 10H12Z" fill="#ff8a3c" stroke="#b85a14"/>'),
  pencil: ic('<path d="M3 21 4.500 15.500 16 4 20 8 8.500 19.500Z" fill="#ffc928" stroke="#8a5a34" stroke-width="1.500"/><path d="M16 4 18 2 22 6 20 8Z" fill="#ff7f9c" stroke="#8a5a34" stroke-width="1.500"/>'), eye: ic('<path d="M1 12Q12-1 23 12 12 25 1 12Z" fill="#fff" stroke="currentColor" stroke-width="2.200"/><circle cx="12" cy="12" r="4" fill="currentColor"/>'), shut: ic('<path d="M2 10Q12 20 22 10M5 14 3 17M12 16V20M19 14 21 17" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>'),
  shirt: '<svg class="item" viewBox="34 118 132 106">' + '<path d="M72 150Q60 158 56 170M128 150Q140 158 144 170" stroke="#ff5a1f" stroke-width="22" stroke-linecap="round"/><path d="M66 152Q66 135 84 134H116Q134 135 134 152L136 210Q100 220 64 210Z" fill="#ff5a1f"/></svg>',
  face: ic('<circle cx="12" cy="12" r="10" fill="#ffd08a"/><circle cx="8.500" cy="10.500" r="1.600"/><circle cx="15.500" cy="10.500" r="1.600"/><path d="M8 15Q12 18.500 16 15" fill="none" stroke="#1c1c28" stroke-width="2" stroke-linecap="round"/>'),
};
/* ---------- Small shared pieces ---------- */
const coinTag = n => `<span class="coins">${ICON.coin}<b>${n}</b></span>`;
function badge() { $$('.mycoins').forEach(e => e.innerHTML = coinTag(S.coins)); const n = S ? passClaims() : 0, b = $('#nav [data-tab=rewards]'); if (b) b.classList.toggle('dot', n > 0); }
const passClaims = () => Object.keys(S.passes).reduce((n, id) => n + claimable(id).length, 0);
const claimable = id => { const l = passLevel(id), o = []; for (let i = 0; i < l; i++) if (!S.passes[id].got[i]) o.push(i); return o; };
let toasts = Promise.resolve();
let waiting = 0; // when many things are won at once, only the first few are announced
function toast(icon, text) { if (waiting > 4) return; waiting++; toasts = toasts.then(async () => { const d = document.createElement('div'); d.className = 'toast'; d.dir = 'auto'; d.setAttribute('role', 'status'); d.innerHTML = icon + `<span>${esc(text)}</span>`; $('#toasts').append(d); Sound.play('claim'); await new Promise(r => setTimeout(r, 1900)); waiting--; d.classList.add('bye'); setTimeout(() => d.remove(), 350); }); }
function ask(html, btns, setup) {
  return new Promise(ok => {
    const m = $('#modal'), was = document.activeElement; m.innerHTML = `<div class="box" role="dialog" aria-modal="true" data-ui>${html}<div class="acts">${btns.map(([l, c], i) => `<button class="btn ${c}" data-b="${i}">${esc(l)}</button>`).join('')}</div></div>`; applyDir(); m.classList.add('open'); Sound.play('pop');
    const end = v => { m.classList.remove('open'); m.onclick = null; removeEventListener('keydown', key); was?.focus?.({ preventScroll: true }); ok(v); }, key = e => { if (e.key === 'Escape') end(btns.length > 1 ? 0 : btns[0][2]); };
    addEventListener('keydown', key); m.onclick = e => { const b = e.target.closest('[data-b]'); if (b) end(btns[b.dataset.b][2]); }; setup && setup(m); if (!setup) $('.btn', m)?.focus({ preventScroll: true });
  });
}
function confetti() { if (!animOn()) return; const c = $('#confetti'); c.innerHTML = Array.from({ length: 70 }, () => `<i style="left:${rnd(100)}%;background:${pick(['#ff5a1f', '#ffc928', '#2fb457', '#1c9cea', '#7a4fe0', '#f06bb0'])};--x:${rnd(200) - 100}px;--r:${rnd(900)}deg;animation-delay:${rnd(500)}ms;animation-duration:${1700 + rnd(1300)}ms"></i>`).join(''); setTimeout(() => c.innerHTML = '', 3600); }
function applySettings() {
  const s = S ? S.set : { dark: false, anim: animOn() };
  document.documentElement.dataset.theme = s.dark ? 'dark' : 'light'; document.body.classList.toggle('still', !s.anim); $('meta[name=theme-color]').content = s.dark ? '#0d3c55' : '#3ad3d0';
}
const langOptions = sel => Object.keys(LANGS).map(c => [c, LANGS[c].own]).sort((a, b) => langName(a[0]).localeCompare(langName(b[0]), uiLang())).map(([c, o]) => `<option value="${c}" ${c === sel ? 'selected' : ''}>${esc(o)}${langName(c) !== o ? ' · ' + esc(langName(c)) : ''}</option>`).join('');

/* ---------- Character editor (used for sign-up and from the profile) ---------- */
const EDIT_TABS = ['face', 'clothes', 'extra', 'titles'];
// The sections of each tab: [heading, slot].
const SECTIONS = { face: [['hair', 'hair'], ['face', 'face'], ['skin', 'skin'], ['faceAcc', 'worn']], clothes: [['shirt', 'shirt'], ['pants', 'pants'], ['shoes', 'shoes'], ['badges', 'badge']], extra: [['pets', 'extra'], ['scene', 'scene']], titles: [['titles', 'title']] };
const SORTS = { new: () => t('sNew'), az: () => 'A–Z', za: () => 'Z–A', high: () => t('sHigh'), low: () => t('sLow') };
function sorted(ids) {
  const by = S && S.set.sort || 'new', age = i => S && S.owned[i] || 0, rank = i => RARITY.indexOf(rarity(i)), name = (a, b) => itemName(a).localeCompare(itemName(b), uiLang());
  return [...ids].sort({ new: (a, b) => age(b) - age(a), az: name, za: (a, b) => name(b, a), high: (a, b) => rank(b) - rank(a) || age(b) - age(a), low: (a, b) => rank(a) - rank(b) || age(b) - age(a) }[by]);
}
const rClass = id => 'r-' + rarity(id);
function editor(root, av, start = 'face') {
  let tab = start; const icon = { face: ICON.face, clothes: ICON.shirt, extra: itemArt('extra:cat:plain:ff8a3c:ffffff'), titles: ICON.trophy };
  root.innerHTML = `<div class="ed"><div class="edview"></div><div class="edtabs">${EDIT_TABS.map(k => `<button type="button" data-slot="${k}">${icon[k]}<span>${esc(t(k))}</span></button>`).join('')}</div>${S ? `<label class="edsort"><span>${esc(t('sortBy'))}</span><select class="field">${Object.entries(SORTS).map(([k, f]) => `<option value="${k}" ${k === (S.set.sort || 'new') ? 'selected' : ''}>${esc(f())}</option>`).join('')}</select></label>` : ''}<div class="edopts"></div><div class="wheelpop" hidden></div></div>`;
  const view = () => { const v = $('.edview', root), sc = av.scene ? `<svg class="bg" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice">${drawScene(av.scene)}</svg>` : ''; v.innerHTML = sc + avatar(av, { cls: 'idle' }) + (av.title ? itemArt(av.title) : ''); look(); };
  const colorOf = k => k === 'hair' ? hairHex(av.hairC) : cut(av[k]).a;
  const opts = () => {
    $$('.edtabs button', root).forEach(b => b.classList.toggle('on', b.dataset.slot === tab)); const o = $('.edopts', root), was = Object.fromEntries($$('.strip', o).map(x => [x.dataset.s, x.scrollLeft]));
    const b = (k, v, on, inner, cls = 'r-basic') => `<button type="button" class="${cls} ${on ? 'on' : ''}" data-k="${k}" data-v="${esc(v)}">${inner}</button>`, item = (k, i, on, art = i) => `<button type="button" class="${rClass(i)} ${on ? 'on' : ''}" data-k="${k}" data-v="${esc(i)}" title="${esc(itemName(i))} · ${esc(t(RNAME[rarity(i)]))}">${itemArt(art)}</button>`;
    const head = x => avatar({ ...av, hat: '', glasses: '', extra: '', ...x }, { view: 'head' }), won = (...ks) => S ? Object.keys(S.owned).filter(i => ks.includes(i.split(':')[0])) : [];
    const none = `<svg class="item" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="#9aa6bb" stroke-width="2.500"/><path d="M6.500 17.500 17.500 6.500" stroke="#9aa6bb" stroke-width="2.500"/></svg>`;
    const list = k => {
      if (k === 'skin') return SKINS.map((c, i) => b(k, i, av.skin === i, `<i class="sw" style="background:#${c}"></i>`)).join('');
      if (k === 'hair') return START_HAIR.map(i => b(k, i, av.hair === i, head({ hair: i }))).join('');
      if (k === 'face') return START_FACES.map(i => b(k, i, av.face === i, head({ face: i }))).join('');
      if (k === 'worn') return b(k, '', !av.hat && !av.glasses, none) + sorted([...STARTER.face, ...won('hat', 'glasses')]).map(i => item(k, i, av.hat === i || av.glasses === i)).join('');
      if (TINT.has(k)) { const seen = new Set(); return sorted([...STARTER[k], ...won(k)].filter(i => !seen.has(itemKey(i)) && seen.add(itemKey(i)))).map(i => { const on = itemKey(av[k]) === itemKey(i); return item(k, i, on, on ? av[k] : i); }).join(''); }
      const mine = won(k); if (!mine.length && !STARTER[k].length) return `<p class="empty">${ICON.rewards}${esc(t('earnIt'))}</p>`; return (k === 'extra' || k === 'badge' ? b(k, '', !av[k], none) : '') + sorted([...STARTER[k], ...mine]).map(i => item(k, i, av[k] === i)).join('');
    };
    o.innerHTML = SECTIONS[tab].map(([h, k]) => `<h4 data-ui>${esc(t(h))}</h4><div class="strip ${k}" data-s="${k}">${list(k)}</div>`).join('');
    $$('.strip', o).forEach(x => { if (was[x.dataset.s] != null) x.scrollLeft = was[x.dataset.s]; else { const on = $('.on', x); if (on) x.scrollLeft += on.getBoundingClientRect().left - x.getBoundingClientRect().left - (x.clientWidth - on.clientWidth) / 2; } }); applyDir(); placeBars();
  };
  // The color wheel: hue around, strength outwards, brightness on the slider.
  const openWheel = k => {
    const w = $('.wheelpop', root); let [h, s, v] = toHsv(colorOf(k)); w.hidden = false;
    const quick = k === 'hair' ? HAIRS : ['ff5a1f', 'e02d3c', 'f7b500', '2fb457', '1c9cea', '7a4fe0', 'f06bb0', '2b3147', 'ffffff', '8a5a34'];
    w.innerHTML = `<div class="whead"><b data-ui>${esc(t('color'))}</b><button type="button" class="wok" aria-label="${esc(t('done'))}">${ICON.tick}</button></div><div class="wrow"><div class="wheel" role="slider" tabindex="0" aria-label="${esc(t('color'))}" aria-valuemin="0" aria-valuemax="360"><i class="wdim"></i><i class="wdot"></i></div><div class="wside"><input type="range" min="8" max="100" aria-label="${esc(t('color'))}"><div class="quick">${quick.map(c => `<button type="button" data-q="${c}" style="background:#${c}" aria-label="#${c}"></button>`).join('')}</div></div></div>`;
    const el = $('.wheel', w), dot = $('.wdot', w), rng = $('input', w);
    const put = (paint = true) => {
      const hex = hsv(h, s, v), a = h * Math.PI / 180; dot.style.left = 50 + 50 * s * Math.sin(a) + '%'; dot.style.top = 50 - 50 * s * Math.cos(a) + '%'; dot.style.background = '#' + hex; $('.wdim', w).style.opacity = (1 - v) * .85; rng.value = Math.round(v * 100); rng.style.setProperty('--full', '#' + hsv(h, s, 1)); el.setAttribute('aria-valuenow', Math.round(h));
      if (!paint) return; if (k === 'hair') av.hairC = hex; else av[k] = tint(av[k], hex); view(); const on = $(`.edopts .on[data-k="${k}"]`, root); if (on) on.innerHTML = k === 'hair' ? avatar({ ...av, hat: '', glasses: '', extra: '' }, { view: 'head' }) : itemArt(av[k]);
    };
    const at = e => { const r = el.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; h = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360; s = Math.min(1, Math.hypot(x, y) / (r.width / 2)); if (v < .15) v = .8; put(); };
    el.onpointerdown = e => { el.setPointerCapture(e.pointerId); at(e); Sound.play('tile'); }; el.onpointermove = e => { if (el.hasPointerCapture(e.pointerId)) at(e); };
    el.onkeydown = e => { const d = { ArrowRight: [6, 0], ArrowLeft: [-6, 0], ArrowUp: [0, .06], ArrowDown: [0, -.06] }[e.key]; if (d) { e.preventDefault(); h = (h + d[0] + 360) % 360; s = clamp(s + d[1], 0, 1); put(); } };
    rng.oninput = () => { v = rng.value / 100; put(); }; $$('[data-q]', w).forEach(b => b.onclick = e => { e.stopPropagation(); [h, s, v] = toHsv(b.dataset.q); Sound.play('pop'); put(); });
    $('.wok', w).onclick = e => { e.stopPropagation(); Sound.play('tap'); shut(); }; put(false); const box = root.closest('.popup,.box'); if (box) box.scrollBy({ top: root.getBoundingClientRect().bottom + 10 - (box.getBoundingClientRect().bottom - ($('.pdone', box)?.offsetHeight || 0)), behavior: animOn() ? 'smooth' : 'auto' });
  }, shut = () => { $('.wheelpop', root).hidden = true; };
  if ($('.edsort select', root)) $('.edsort select', root).onchange = e => { S.set.sort = e.target.value; save(); Sound.play('tap'); $$('.strip', root).forEach(x => x.removeAttribute('data-s')); opts(); };
  root.onclick = e => {
    const s = e.target.closest('[data-slot]'), v = e.target.closest('[data-v]'); if (s) { tab = s.dataset.slot; Sound.play('tap'); shut(); opts(); $('.edopts', root).scrollTop = 0; return; } if (!v) return;
    const k = v.dataset.k, x = v.dataset.v; Sound.play('pop');
    if (k === 'worn') { const sl = x.split(':')[0]; if (!x) av.hat = av.glasses = ''; else av[sl] = av[sl] === x ? '' : x; opts(); } // tap again to take it off
    else if (TINT.has(k)) { av[k] = tint(x, cut(av[k]).a); opts(); openWheel(k); }
    else { av[k] = ['skin', 'face', 'hair'].includes(k) ? +x : x; $$(`[data-k="${k}"]`, root).forEach(b => b.classList.toggle('on', b === v)); if (k === 'hair') openWheel('hair'); }
    view(); $('.edview .av', root)?.classList.add('jump');
  };
  view(); opts();
}

/* ---------- Eyes that follow the pointer, or the last tap ---------- */
const gaze = { x: innerWidth / 2, y: innerHeight / 2, on: false, raf: 0 };
function look() {
  if (gaze.raf || !gaze.on) return; gaze.raf = requestAnimationFrame(() => {
    gaze.raf = 0; for (const a of $$('.edview .av,.hero .av,.scene .av,.try .av')) { const r = a.getBoundingClientRect(); if (!r.width) continue; const dx = gaze.x - r.left - r.width / 2, dy = gaze.y - r.top - r.height * .38, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 60); a.style.setProperty('--ex', (dx / d * k * 3.6).toFixed(2) + 'px'); a.style.setProperty('--ey', (dy / d * k * 4).toFixed(2) + 'px'); }
  });
}
for (const ev of ['pointermove', 'pointerdown']) addEventListener(ev, e => { gaze.x = e.clientX; gaze.y = e.clientY; gaze.on = true; look(); }, { passive: true });
setInterval(look, 400); // characters that appeared since the last move

/* ---------- Scroll bars that always show when something is cut off ---------- */
const BARRED = '.strip,.edopts,.passes,.mlangs,.wchips,.langs,.haul,#pbody,.popup,#modal .box,#lbody,.results', bars = new Map();
function placeBars() {
  for (const [el, b] of bars) if (!el.isConnected || !b.isConnected) { b.remove(); bars.delete(el); }
  for (const el of $$(BARRED)) {
    const over = el.scrollHeight - el.clientHeight, wide = el.matches('.strip,.passes,.mlangs'), max = wide ? el.scrollWidth - el.clientWidth : over; let b = bars.get(el);
    if (max < 4 || !el.clientHeight || !el.offsetParent && getComputedStyle(el).position !== 'fixed') { if (b) b.hidden = true; continue; }
    if (!b) {
      b = document.createElement('div'); b.className = 'sbar' + (wide ? ' wide' : ''); b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<i></i>'; el.after(b); if (getComputedStyle(b.parentNode).position === 'static') b.parentNode.style.position = 'relative'; bars.set(el, b); el.addEventListener('scroll', placeBars, { passive: true });
      let from = null; b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); b.setPointerCapture(e.pointerId); from = [e.clientX, e.clientY, el.scrollLeft, el.scrollTop]; const r = b.firstChild.getBoundingClientRect(); if (wide ? e.clientX < r.left || e.clientX > r.right : e.clientY < r.top || e.clientY > r.bottom) { const s = b.getBoundingClientRect(); wide ? el.scrollLeft += e.clientX - (r.left + r.width / 2) : el.scrollTop += (e.clientY - (r.top + r.height / 2)) / s.height * el.scrollHeight; from[2] = el.scrollLeft; from[3] = el.scrollTop; } };
      b.onpointermove = e => { if (!from) return; const s = b.getBoundingClientRect(); wide ? el.scrollLeft = from[2] + (e.clientX - from[0]) / s.width * el.scrollWidth : el.scrollTop = from[3] + (e.clientY - from[1]) / s.height * el.scrollHeight; }; b.onpointerup = b.onpointercancel = () => { from = null; }; b.onclick = e => e.stopPropagation();
    }
    b.hidden = false; const th = b.firstChild.style, rtl = getComputedStyle(el).direction === 'rtl', x = el.offsetLeft, y = el.offsetTop, W = el.offsetWidth, H = el.offsetHeight;
    if (wide) { b.style.cssText = `left:${x + 16}px;top:${y + H - 9}px;width:${W - 32}px`; th.width = Math.max(12, 100 * el.clientWidth / el.scrollWidth) + '%'; const p = Math.abs(el.scrollLeft) / max, room = 100 - parseFloat(th.width); th.left = (rtl ? 1 - p : p) * room + '%'; }
    else { const pad = Math.min(26, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 4), foot = $('.pdone,.box.big>.acts', el)?.offsetHeight || 0; b.style.cssText = `left:${rtl ? x + 2 : x + W - 11}px;top:${y + pad}px;height:${H - pad * 2 - foot}px`; th.height = Math.max(12, 100 * el.clientHeight / el.scrollHeight) + '%'; th.top = el.scrollTop / max * (100 - parseFloat(th.height)) + '%'; }
  }
}
setInterval(placeBars, 300); addEventListener('resize', placeBars);

/* ---------- First screen ---------- */
const guest = { name: '', av: null };
function signup() {
  document.body.dataset.view = ''; $('#nav').classList.remove('up'); const sky = $('#sky'); sky.hidden = false; sky.classList.remove('gone'); guest.av ||= DEFAULT_AV();
  const known = localNames();
  sky.innerHTML = `<div class="skybank">${cloudBank('sky', 420)}</div><div class="skybank b2">${cloudBank('sky2', 420)}</div><div class="seam">${cloudBank('seam', 420)}</div><form class="popup" data-ui novalidate><img src="icons/icon-192.png" alt="" width="64" height="64"><h1>${esc(t('create'))}</h1>
<label for="uname">${esc(t('username'))}</label><input id="uname" class="field" maxlength="16" autocomplete="username" autocapitalize="off" spellcheck="false" value="${esc(guest.name)}"><p class="err" id="uerr" role="alert"></p>
<label for="ulang">${esc(t('yourLang'))}</label><select id="ulang" class="field">${langOptions(guestLang)}</select><div id="ued"></div><div class="pdone"><button class="btn go wide" id="udone">${esc(t('done'))}</button>${known.length || Cloud.on ? `<button type="button" class="link" id="uhave">${esc(t('have'))}</button>` : ''}</div></form>`;
  applyDir(); editor($('#ued'), guest.av);
  $('#uname').oninput = e => { guest.name = e.target.value; $('#uerr').textContent = ''; };
  $('#ulang').onchange = async e => { const v = e.target.value; try { await loadLang(v); guestLang = v; World.texts(); signup(); } catch { $('#uerr').textContent = t('netErr'); } };
  $('.popup').onsubmit = async e => {
    e.preventDefault(); const name = $('#uname').value.trim(), bad = nameProblem(name), err = $('#uerr'), btn = $('#udone');
    if (bad) { err.textContent = t(bad); Sound.play('wrong'); $('#uname').focus(); return $('#uname').scrollIntoView({ block: 'center' }); }
    btn.disabled = true; btn.textContent = t('checking'); let tag = freeTag(name), code, id;
    if (Cloud.on) { code = makeCode(); try { ({ uid: id, tag } = await Cloud.claim(name, tag, code)); } catch { btn.disabled = false; btn.textContent = t('done'); err.textContent = t('netErr'); return Sound.play('wrong'); } }
    S = newPlayer(name, tag, guestLang, guest.av); if (id) { S.uid = id; S.code = code; } guest.name = ''; guest.av = null; store.set('jargon:cur', fullName(S)); save(); enter(true);
  };
  if ($('#uhave')) $('#uhave').onclick = signin;
}
async function signin() {
  const known = localNames(), pickOne = n => { S = upgrade(store.get(acctKey(n))); store.set('jargon:cur', n); enter(true); };
  const go = await ask(`<h2>${esc(t('signin'))}</h2>${known.map(n => `<button class="who" data-who="${esc(n)}">${avatar(store.get(acctKey(n)).av, { view: 'head' })}<b dir="ltr">${esc(n)}</b></button>`).join('')}${Cloud.on ? `<label for="sname">${esc(t('username'))}</label><input id="sname" class="field" dir="ltr" placeholder="Dawson#5826" autocomplete="username" autocapitalize="off" spellcheck="false"><label for="scode">${esc(t('code'))}</label><input id="scode" class="field" dir="ltr" placeholder="ABCD-EFGH-JKLM" autocomplete="current-password" autocapitalize="characters" spellcheck="false"><p class="err" id="serr" role="alert"></p>` : ''}`, [[t('cancel'), 'ghost', 0], ...(Cloud.on ? [[t('signin'), 'go', 1]] : [])], m => $$('[data-who]', m).forEach(b => b.onclick = () => { m.classList.remove('open'); pickOne(b.dataset.who); }));
  if (!go) return; const name = $('#sname').value.replace(/\s/g, ''), code = cleanCode($('#scode').value);
  try {
    if (!/^\w{3,16}#\d{4}$/.test(name)) throw new Error('BAD'); const id = await Cloud.signIn(name, code), far = await Cloud.pull(); if (!far) throw new Error('BAD');
    S = upgrade({ ...far, uid: id, code, synced: far.up }); store.set(acctKey(fullName(S)), S); store.set('jargon:cur', fullName(S)); await loadLang(S.lang); enter(true);
  } catch (e) { toast(ICON.cross, t(e.message === 'NET' ? 'netErr' : 'codeBad')); }
}
async function enter(rise) {
  await loadLang(S.lang).catch(() => { }); applySettings(); World.texts(); nav(); badge(); World.mode = 'world'; World.cont = null; World.clouds('hide'); World.jump(World.frame());
  if (rise) { // the sky, the clouds under it and the map below them move up together
    const m = $('#map'), sky = $('#sky'); m.classList.add('low', 'now'); void m.offsetWidth; Sound.play('whoosh'); m.classList.remove('now', 'low'); sky.classList.add('gone'); await wait(1650);
  }
  $('#sky').hidden = true; $('#sky').innerHTML = ''; document.body.dataset.view = 'world'; $('#nav').classList.add('up'); Sound.play('pop'); checkAch(); World.challenge();
}
async function boot() {
  applySettings(); await loadLang('en'); await loadLang(guestLang).catch(() => { guestLang = 'en'; }); World.build(); World.langButton();
  try { localStorage.removeItem('tilde-v1'); } catch { }
  const cur = store.get('jargon:cur'); S = cur ? upgrade(store.get(acctKey(cur))) : null; if (!S) { World.clouds('hide'); return signup(); }
  $('#sky').hidden = true; await enter(false); syncNow();
}
async function syncNow() {
  if (!S || !Cloud.on || Lesson.on) return;
  try {
    if (!S.uid) { // an account made before cloud saves were switched on
      const who = S, code = makeCode(), old = acctKey(fullName(S)), c = await Cloud.claim(S.name, S.tag, code); if (S !== who) return; S.uid = c.uid; S.code = code; S.tag = c.tag; if (acctKey(fullName(S)) !== old) store.del(old); store.set('jargon:cur', fullName(S)); save(); await Cloud.push(); return;
    }
    if (await Cloud.sync() && !Lesson.on) { upgrade(S); await loadLang(S.lang); applySettings(); World.texts(); nav(); badge(); if (tabNow !== 'map') open(tabNow); }
  } catch { }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (S && S.uid && Cloud.on && S.up !== S.synced) Cloud.push(true).catch(() => { }); } else syncNow(); });
addEventListener('online', syncNow);

/* ---------- Bottom buttons and panels ---------- */
let tabNow = 'map';
function nav() {
  $('#nav').innerHTML = ['map', 'profile', 'rewards', 'shop', 'settings'].map(k => `<button data-tab="${k}" class="${k === tabNow ? 'on' : ''}" aria-label="${esc(t(k))}" ${k === tabNow ? 'aria-current="page"' : ''}>${ICON[k]}<span>${esc(t(k))}</span></button>`).join(''); applyDir();
}
$('#nav').onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; const k = b.dataset.tab; if (k === tabNow) { if (k === 'map' && World.mode === 'cont') World.toWorld(); return; } Sound.play(k === 'map' ? 'down' : 'whoosh'); open(k); };
const PANELS = { profile: panelProfile, rewards: panelRewards, shop: panelShop, settings: panelSettings, board: panelBoard, user: panelUser };
// Profile, rewards, shop and the leaderboards sit in the sky above the map: they come down as the map sinks away, and swipe
// sideways between each other. Settings is a sheet that rises from below.
const inSky = k => k !== 'map' && k !== 'settings', PLACE = ['board', 'user', 'map', 'profile', 'rewards', 'shop', 'settings'];
function open(k) {
  const from = tabNow, same = k === from; tabNow = k; document.body.dataset.tab = k; $$('#nav [data-tab]').forEach(b => { const on = b.dataset.tab === k; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  const p = $('#panel'), b = $('#pbody'), m = $('#map'), still = f => { p.classList.add('now'); m.classList.add('now'); f(); void p.offsetWidth; p.classList.remove('now'); m.classList.remove('now'); }; document.body.classList.toggle('panel-open', k !== 'map');
  if (same) { const y = b.scrollTop; PANELS[k](b); applyDir(); b.scrollTop = y; return; }
  $('.ghostpanel')?.remove();
  if (k === 'map') { p.classList.remove('open'); m.classList.remove('low'); World.challenge(); return; }
  let old = null; if (from !== 'map') { old = p.cloneNode(true); old.classList.add('ghostpanel', 'now'); old.removeAttribute('id'); $$('button[id],input[id],select[id],div[id]', old).forEach(x => { if (x.id === 'pbody') x.classList.add('pbody'); x.removeAttribute('id'); }); }
  const y = b.scrollTop, rtl = !!LANGS[uiLang()].rtl, dir = (PLACE.indexOf(k) > PLACE.indexOf(from) ? 1 : -1) * (rtl ? -1 : 1);
  still(() => {
    if (old) { p.after(old); $('.pbody', old).scrollTop = y; } PANELS[k](b); applyDir(); b.scrollTop = 0; p.className = inSky(k) ? 'sky' : ''; p.style.setProperty('--x', '0');
    if (old && inSky(k) && inSky(from)) { p.classList.add('open'); p.style.transform = `translateX(${dir * 100}%)`; } if (from === 'settings') m.classList.add('low'); if (k === 'settings' && inSky(from)) m.classList.remove('low');
  });
  p.style.transform = ''; p.classList.add('open'); if (inSky(k)) m.classList.add('low');
  if (old) { old.classList.remove('now'); void old.offsetWidth; if (inSky(k) && inSky(from)) old.style.transform = `translateX(${-dir * 100}%)`; setTimeout(() => old.remove(), animOn() ? 1100 : 0); }
}
const RNAME = { basic: 'rBasic', common: 'rCommon', uncommon: 'rUncommon', cool: 'rCool', awesome: 'rAwesome' };
const rTag = id => `<span class="rtag ${rClass(id)}">${esc(t(RNAME[rarity(id)]))}</span>`;
const headRow = k => `<header class="phead"><h1>${esc(t(k))}</h1><span class="mycoins">${coinTag(S.coins)}</span></header>`;

let achTab = 'pathways', langView = null, userView = null;
const sceneBg = av => av.scene ? `<svg class="bg" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice">${drawScene(av.scene)}</svg>` : '';
const statRow = (xp, levels, words, streak) => `<div class="stats"><div><b>${xp.toLocaleString()}</b>XP</div><div><b>${levels.toLocaleString()}</b>${esc(t('levels'))}</div><div><b>${words.toLocaleString()}</b>${esc(t('words'))}</div><div><b>${streak}</b>${esc(t('streak'))}</div></div>`;
const langTabs = (list, on) => `<div class="mlangs" role="tablist">${list.map(l => `<button role="tab" data-ml="${l}" aria-selected="${l === on}">${esc(langName(l))}</button>`).join('')}</div>`;
// The achievement list. `has` tells if one is earned; `count` gives the progress, which only the player's own profile has.
function achBlock(b, lang, has, count) {
  const list = () => {
    $('.achs', b).innerHTML = (achTab === 'other' ? `<p class="sub">${esc(t('achSecret'))}</p>` : '') + ACH.filter(a => a.g === achTab).map(a => { const d = has(a), secret = a.g === 'other', open = !secret || S.ach[a.id], v = count ? Math.min(count(a), a.n) : 0; return `<div class="ach ${d ? 'done' : ''}"><span class="medal">${d ? ICON.trophy : ICON.lock}</span><div><b>${esc(secret ? nick(a) : a.text())}</b>${secret && open ? `<small>${esc(a.text())}</small>` : ''}${count && open ? `<div class="bar"><i style="width:${d ? 100 : 100 * v / a.n}%"></i></div>` : ''}</div>${a.prize ? `<span class="prize" title="${esc(t('prize'))}">${a.prize.coins ? `${ICON.coin}<b>${a.prize.coins}</b>` : itemArt(a.prize.item)}</span>` : ''}<em>${d || !count || !open ? '' : `${v.toLocaleString()}/${a.n.toLocaleString()}`}</em></div>`; }).join('');
    $$('[data-ach]', b).forEach(x => x.setAttribute('aria-selected', x.dataset.ach === achTab)); $('.achof', b).textContent = achTab === 'other' || !lang ? '' : langName(lang);
  };
  $('.achwrap', b).innerHTML = `<div class="ptitle"><h2>${esc(t('achievements'))} <small class="achof"></small></h2><b>${ACH.filter(has).length}/${ACH.length}</b></div><div class="tabs" role="tablist">${['pathways', 'challenges', 'other'].map(g => `<button role="tab" data-ach="${g}">${esc(t(g))}</button>`).join('')}</div><div class="achs"></div>`;
  list(); $$('[data-ach]', b).forEach(x => x.onclick = () => { achTab = x.dataset.ach; Sound.play('tap'); list(); });
}
function panelProfile(b) {
  const live = S.streak.day >= dayNo() - 1 ? S.streak.n : 0, mine = Object.keys(S.prog).filter(l => S.prog[l].n).sort((x, y) => S.prog[y].n - S.prog[x].n);
  if (!mine.includes(langView)) langView = S.learn && mine.includes(S.learn.lang) ? S.learn.lang : mine[0] || null;
  b.innerHTML = `${headRow('profile')}<div class="hero">${sceneBg(S.av)}${avatar(S.av, { cls: 'idle' })}</div><div class="who-am"><div><h2 dir="ltr">${esc(S.name)} <small>#${esc(S.tag)}</small><button class="mini" id="pname" aria-label="${esc(t('rename'))}" title="${esc(t('rename'))}">${ICON.pencil}</button></h2>${itemArt(S.av.title || STARTER.title[0])}</div><button class="btn go" id="pedit">${esc(t('edit'))}</button></div>
${statRow(S.xp, S.st.levels, val.words(), live)}
<div class="ptitle"><h2>${esc(t('learned'))}</h2></div>${mine.length ? `<p class="sub">${esc(t('learning'))}</p>${langTabs(mine, langView)}<div class="card-s wordbox"></div>` : `<div class="card-s"><p class="empty">${ICON.map}${esc(t('noWords'))}</p></div>`}<div class="achwrap"></div>`;
  const words = async () => {
    const l = langView, box = $('.wordbox', b); if (!l || !box) return; if (!DATA[l]) { box.innerHTML = ''; try { await loadLang(l); } catch { return; } if (langView !== l || !box.isConnected) return; }
    const p = progOf(l), T = DATA[l], N = DATA[S.lang], know = Object.keys(p.w).map(Number), bad = Object.keys(p.x).map(Number).sort((x, y) => p.x[y] - p.x[x]), full = know.filter(w => mastered(p, w)), chip = (w, c = '') => `<span class="wchip ${c}">${tx(T.w[w], l)}${l === S.lang ? '' : `<small dir="auto">${esc(N.w[w])}</small>`}</span>`;
    const part = (h, n, body) => `<h3>${esc(t(h))} <small>${n}</small></h3>${body}`;
    box.innerHTML = `<div class="lbar"><div class="bar"><i style="width:${100 * know.length / T.w.length}%"></i></div><b dir="ltr">${know.length}/${T.w.length}</b></div>${bad.length ? part('struggled', bad.length, `<div class="wchips">${bad.map(w => chip(w, 'bad')).join('')}</div>`) : ''}${full.length ? part('mastered', full.length, `<div class="wchips">${full.map(w => chip(w, 'full')).join('')}</div>`) : ''}${part('learnedN', know.length - full.length, `<div class="wchips">${know.filter(w => !full.includes(w)).map(w => chip(w)).join('')}</div>`)}`;
  }, ach = () => achBlock(b, langView, a => !!achDone(a, langView), a => a.get(a.g === 'other' ? null : langView ? progOf(langView) : NO_LANG));
  words(); ach(); $$('[data-ml]', b).forEach(x => x.onclick = () => { langView = x.dataset.ml; Sound.play('tap'); $$('[data-ml]', b).forEach(y => y.setAttribute('aria-selected', y === x)); words(); ach(); }); $('#pedit').onclick = () => edit(); $('#pname').onclick = rename;
}
// A new name keeps the number when that is still free, and moves the save to the new name.
async function rename() {
  let want = ''; const y = await ask(`<h2>${esc(t('rename'))}</h2><label for="rname">${esc(t('username'))}</label><input id="rname" class="field" maxlength="16" autocomplete="off" autocapitalize="off" spellcheck="false" dir="ltr" value="${esc(S.name)}"><p class="err" id="rerr" role="alert"></p>`, [[t('cancel'), 'ghost', 0], [t('save'), 'go', 1]], m => {
    const i = $('#rname'), ok = $('[data-b="1"]', m), see = () => { want = i.value.trim(); const bad = nameProblem(want); $('#rerr').textContent = bad && want.length > 2 ? t(bad) : ''; ok.disabled = !!bad || want === S.name; }; i.oninput = see; i.onkeydown = e => { if (e.key === 'Enter' && !ok.disabled) ok.click(); }; see(); i.focus(); i.select();
  });
  if (!y) return; const old = acctKey(fullName(S)), who = S;
  if (S.uid && Cloud.on) { try { await Cloud.rename(want); } catch { return toast(ICON.cross, t('netErr')); } if (S !== who) return; }
  else { const same = want.toLowerCase() === S.name.toLowerCase(); if (!same && localNames().some(n => n.toLowerCase() === (want + '#' + S.tag).toLowerCase())) S.tag = freeTag(want); S.name = want; }
  if (acctKey(fullName(S)) !== old) store.del(old); store.set('jargon:cur', fullName(S)); save(); Sound.play('claim'); if (tabNow === 'profile') open('profile');
}

/* ---------- Leaderboards ---------- */
const board = { lang: 'all', by: 'words', at: 0 }, BNAME = { words: 'bWords', levels: 'bLevels', coins: 'bCoins', xp: 'bXp' }, blank = `<svg class="av" viewBox="36 -6 128 146" aria-hidden="true"><rect x="51" y="40" width="98" height="94" rx="44" fill="#9aa6bb"/><path d="M50 190Q50 138 100 138T150 190Z" fill="#9aa6bb"/></svg>`;
const unit = (k, n) => k === 'coins' ? `${ICON.coin}${n.toLocaleString()}` : `${n.toLocaleString()}<small>${k === 'xp' ? 'XP' : esc(t(k))}</small>`;
async function boardRows() {
  const get = u => (board.lang === 'all' ? u.all : u.langs[board.lang] || {})[board.by] || 0; let l;
  if (Cloud.on && S.uid) l = (await Cloud.top(board.lang, board.by)).map(cleanPublic); else l = localNames().map(n => cleanPublic(publicSelf(n === fullName(S) ? S : upgrade(store.get(acctKey(n))))));
  return l.filter(u => u && get(u) > 0).map(u => ({ u, n: get(u) })).sort((a, b) => b.n - a.n);
}
function panelBoard(b) {
  const langs = Object.keys(LANGS).sort((x, y) => langName(x).localeCompare(langName(y), uiLang()));
  b.innerHTML = `<header class="phead center"><h1>${esc(t('board'))}</h1></header><select class="field" id="blang" aria-label="${esc(t('pickLang'))}"><option value="all">${esc(t('allLangs'))}</option>${langs.map(l => `<option value="${l}" ${l === board.lang ? 'selected' : ''}>${esc(langName(l))}</option>`).join('')}</select>
<div class="bmetrics" role="tablist">${BOARDS.map(k => `<button role="tab" data-by="${k}" aria-selected="${k === board.by}">${esc(t(BNAME[k]))}</button>`).join('')}</div><div class="brows" aria-live="polite"></div>${Cloud.on ? '' : `<p class="note center">${esc(t('boardLocal'))}</p>`}`;
  const draw = async () => {
    const box = $('.brows', b), turn = ++board.at; box.classList.add('wait'); let rows; try { rows = await boardRows(); } catch { if (turn === board.at) { box.classList.remove('wait'); box.innerHTML = `<p class="empty">${ICON.cross}${esc(t('netErr'))}</p>`; } return; } if (turn !== board.at || !box.isConnected) return; box.classList.remove('wait');
    box.innerHTML = rows.length ? rows.map(({ u, n }, i) => { const hid = S.hide[u.id], me = u.id === S.pid; return `<div class="brow ${me ? 'me' : ''} ${hid ? 'hid' : ''}" style="--i:${Math.min(i, 12)}"><button class="bopen" data-u="${i}"><b class="rank n${i + 1}">${i + 1}</b><span class="bface">${hid ? blank : avatar(u.av, { view: 'head' })}</span><span class="bname">${hid ? `<b>${esc(t('hidden'))}</b>` : `<b dir="ltr">${esc(u.name)} <small>#${esc(u.tag)}</small></b>${itemArt(u.av.title)}`}</span><span class="bval">${hid ? '' : unit(board.by, n)}</span></button>${me ? '' : `<button class="mini" data-h="${i}" aria-label="${esc(t(hid ? 'showAgain' : 'hide'))}" title="${esc(t(hid ? 'showAgain' : 'hide'))}">${hid ? ICON.shut : ICON.eye}</button>`}</div>`; }).join('') : `<p class="empty">${ICON.trophy}${esc(t('nobody'))}</p>`;
    $$('[data-u]', box).forEach(x => x.onclick = () => { userView = rows[x.dataset.u].u; Sound.play('whoosh'); open('user'); }); $$('[data-h]', box).forEach(x => x.onclick = () => { hideUser(rows[x.dataset.h].u); draw(); });
  };
  $('#blang').onchange = e => { board.lang = e.target.value; Sound.play('tap'); draw(); }; $$('[data-by]', b).forEach(x => x.onclick = () => { board.by = x.dataset.by; Sound.play('tap'); $$('[data-by]', b).forEach(y => y.setAttribute('aria-selected', y === x)); draw(); }); draw();
}
function hideUser(u) { if (S.hide[u.id]) delete S.hide[u.id]; else S.hide[u.id] = 1; Sound.play(S.hide[u.id] ? 'off' : 'pop'); save(); }
// Someone else's profile, opened from a leaderboard. A hidden player's profile is blank until they are shown again.
function panelUser(b) {
  const u = userView, hid = S.hide[u.id], me = u.id === S.pid, btn = me ? '' : `<button class="btn ghost" id="uhide">${hid ? ICON.eye : ICON.shut}${esc(t(hid ? 'showAgain' : 'hide'))}</button>`;
  if (hid) b.innerHTML = `<header class="phead center"><h1>${esc(t('profile'))}</h1></header><div class="hero none">${blank.replace('36 -6 128 146', '0 -30 200 320')}</div><div class="who-am"><h2>${esc(t('hidden'))}</h2>${btn}</div>`;
  else {
    const mine = Object.keys(u.langs).sort((x, y) => u.langs[y].levels - u.langs[x].levels); let l = board.lang !== 'all' && u.langs[board.lang] ? board.lang : mine[0] || null;
    b.innerHTML = `<header class="phead center"><h1>${esc(t('profile'))}</h1></header><div class="hero">${sceneBg(u.av)}${avatar(u.av, { cls: 'idle' })}</div><div class="who-am"><div><h2 dir="ltr">${esc(u.name)} <small>#${esc(u.tag)}</small></h2>${itemArt(u.av.title)}</div><div class="acts"><button class="btn go" id="ucos">${esc(t('cosmetics'))}</button>${btn}</div></div>${statRow(u.all.xp, u.all.levels, u.all.words, u.streak)}${mine.length ? `<div class="ptitle"><h2>${esc(t('learning'))}</h2></div>${langTabs(mine, l)}<div class="ustat"></div>` : ''}<div class="achwrap"></div>`;
    const draw = () => { const x = u.langs[l]; if (x) $('.ustat', b).innerHTML = `<div class="stats">${BOARDS.map(k => `<div><b>${x[k].toLocaleString()}</b>${k === 'xp' ? 'XP' : esc(t(k))}</div>`).join('')}</div>`; achBlock(b, l, a => a.g === 'other' ? u.ach.includes(a.id) : !!x && x.ach.includes(a.id)); };
    draw(); $$('[data-ml]', b).forEach(x => x.onclick = () => { l = x.dataset.ml; Sound.play('tap'); $$('[data-ml]', b).forEach(y => y.setAttribute('aria-selected', y === x)); draw(); });
    const box = i => `<span class="${rClass(i)}" title="${esc(itemName(i))}">${itemArt(i)}</span>`, worn = ['hat', 'glasses', 'shirt', 'pants', 'shoes', 'badge', 'extra', 'scene', 'title'].map(k => u.av[k]).filter(Boolean);
    $('#ucos').onclick = () => { Sound.play('tap'); ask(`<div class="try">${sceneBg(u.av)}${avatar(u.av, { cls: 'idle' })}</div><h3>${esc(t('wearing'))}</h3><div class="haul">${worn.map(box).join('')}</div>${u.own.length ? `<h3>${esc(t('owned'))} (${u.count})</h3><div class="haul">${u.own.map(box).join('')}</div>` : ''}`, [[t('cont'), 'go', 1]]); };
  }
  if ($('#uhide')) $('#uhide').onclick = () => { hideUser(u); open('user'); };
}

async function edit(slot) {
  const av = { ...S.av }, y = await ask('<div id="mded"></div>', [[t('cancel'), 'ghost', 0], [t('save'), 'go', 1]], m => { $('.box', m).classList.add('big'); editor($('#mded'), av, slot); });
  if (y) { S.av = av; S.st.char++; Sound.play('claim'); save(); checkAch(); if (tabNow !== 'map') open(tabNow); }
}

let passView = null;
const claimable2 = id => !!S.passes[id] && claimable(id).length > 0;
function panelRewards(b) {
  passView ||= S.pass; const P = PASS[passView], own = !!S.passes[P.id], lv = passLevel(P.id), xp = own ? S.passes[P.id].xp : 0, cl = own ? claimable(P.id) : [];
  b.innerHTML = `${headRow('rewards')}<div class="tiers" role="tablist">${Object.keys(TIERS).map(k => `<button role="tab" class="t-${k}" data-tier="${k}" aria-selected="${k === P.tier}">${esc(t(k === 'legendary' ? 'tierLegendary' : RNAME[k]))}${PASSES.some(p => p.tier === k && claimable2(p.id)) ? '<i class="new"></i>' : ''}</button>`).join('')}</div><div class="passes t-${P.tier}">${PASSES.filter(p => p.tier === P.tier).map(p => { const o = S.passes[p.id]; return `<button class="pcard ${p.id === P.id ? 'on' : ''}" data-pass="${p.id}" style="--p1:#${p.bg[0]};--p2:#${p.bg[1]}">${itemArt(p.rewards.find(r => r.item && r.item.startsWith('hat')).item)}<b>${esc(t(p.nm))}</b><span>${p.id === S.pass ? ICON.tick + esc(t('active')) : o ? `${passLevel(p.id)}/${p.n}` : ICON.coin + p.cost}</span></button>`; }).join('')}</div>
<section class="pinfo" style="--p1:#${P.bg[0]};--p2:#${P.bg[1]}"><h2>${esc(t(P.nm))}</h2><p>${esc(t('nRewards', { n: P.n }))} · ${esc(t('earnCoins', { n: P.gain }))}</p>${own ? `<div class="bar"><i style="width:${lv >= P.n ? 100 : 100 * (xp % TIER_XP) / TIER_XP}%"></i></div><p><b>${lv}/${P.n}</b>${lv < P.n ? ` · ${xp % TIER_XP}/${TIER_XP} XP` : ''}</p>` : ''}
<div class="acts">${!own ? `<button class="btn gold" id="pbuy">${esc(t('buy'))} ${ICON.coin}${P.cost}</button>` : P.id !== S.pass ? `<button class="btn white" id="puse">${esc(t('usePass'))}</button>` : `<span class="tagon">${ICON.tick}${esc(t('active'))}</span>`}${cl.length ? `<button class="btn green" id="pall">${esc(t('claimAll'))} (${cl.length})</button>` : ''}</div></section>
<div class="track">${P.rewards.map((r, i) => { const got = own && S.passes[P.id].got[i], can = own && i < lv && !got; return `<button class="rw ${r.item ? rClass(r.item) : ''} ${got ? 'got' : can ? 'can' : 'far'} ${r.coins ? 'c' : ''}" data-r="${i}" aria-label="${i + 1}${r.coins ? ' ' + esc(t('coins')) : ''} ${esc(t(got ? 'owned' : can ? 'claim' : 'locked'))}"><small>${i + 1}</small>${r.coins ? `${ICON.coin}<b>${r.coins}</b>` : itemArt(r.item)}${got ? `<i class="ok">${ICON.tick}</i>` : can ? `<u>${esc(t('claim'))}</u>` : ''}</button>`; }).join('')}</div>`;
  const row = $('.passes', b), on = $('.pcard.on', b); row.scrollLeft += on.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - on.clientWidth) / 2;
  $$('[data-pass]', b).forEach(x => x.onclick = () => { passView = x.dataset.pass; Sound.play('tap'); const s = row.scrollLeft; panelRewards(b); applyDir(); $('.passes', b).scrollLeft = s; });
  $$('[data-tier]', b).forEach(x => x.onclick = () => { const l = PASSES.filter(p => p.tier === x.dataset.tier); passView = (l.find(p => p.id === S.pass) || l.find(p => S.passes[p.id]) || l[0]).id; Sound.play('tap'); panelRewards(b); applyDir(); $('.passes', b).classList.add('slid'); });
  const again = () => { const s = row.scrollLeft; panelRewards(b); applyDir(); $('.passes', b).scrollLeft = s; badge(); };
  if ($('#pbuy')) $('#pbuy').onclick = async () => { if (S.coins < P.cost) { Sound.play('wrong'); return toast(ICON.coin, t('notEnough')); } if (!await ask(`<h2>${esc(t(P.nm))}</h2><p class="price">${coinTag(P.cost)}</p>`, [[t('cancel'), 'ghost', 0], [t('buy'), 'go', 1]])) return; if (S.coins < P.cost || S.passes[P.id]) return; S.coins -= P.cost; S.passes[P.id] = { xp: 0, got: {} }; S.st.passes++; if (passDone(S.pass)) S.pass = P.id; Sound.play('claim'); confetti(); save(); checkAch(); again(); };
  if ($('#puse')) $('#puse').onclick = () => { S.pass = P.id; Sound.play('claim'); save(); again(); };
  const take = is => { const items = []; let c = 0; for (const i of is) { const r = P.rewards[i]; S.passes[P.id].got[i] = 1; if (r.coins) c += r.coins; else { S.owned[r.item] = Date.now(); items.push(r.item); } } if (c) addCoins(c); save(); return { items, c }; };
  if ($('#pall')) $('#pall').onclick = async () => { const g = take(cl); Sound.play('claim'); confetti(); again(); checkAch(); await ask(`<h2>${esc(t('newReward'))}</h2><div class="haul">${g.c ? `<span>${ICON.coin}<b>${g.c}</b></span>` : ''}${g.items.slice(0, 24).map(i => `<span class="${rClass(i)}">${itemArt(i)}</span>`).join('')}</div>`, [[t('cont'), 'go', 1]]); };
  $$('[data-r]', b).forEach(x => x.onclick = async () => {
    const i = +x.dataset.r, r = P.rewards[i], can = x.classList.contains('can'); if (can) { take([i]); Sound.play(r.coins ? 'coin' : 'claim'); confetti(); again(); checkAch(); } else Sound.play('tap'); if (r.coins) return;
    const mine = owns(r.item), k = cut(r.item).k, y = await ask(`${can ? `<h2>${esc(t('newReward'))}</h2>` : ''}<div class="try">${tryOn(r.item)}</div>${itemLine(r.item)}`, mine ? [[t('cont'), 'ghost', 0], [t('wear'), 'go', 1]] : [[t('cont'), 'go', 0]]); if (y) { S.av[k] = r.item; S.st.char++; save(); checkAch(); Sound.play('pop'); }
  });
}
const tryOn = id => { const av = { ...S.av, [cut(id).k]: id }; return (av.scene ? `<svg class="bg" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice">${drawScene(av.scene)}</svg>` : '') + avatar(av, { cls: 'idle' }) + (cut(id).k === 'title' ? itemArt(id) : ''); };
const itemLine = id => `<p class="iline"><b dir="auto">${esc(itemName(id))}</b>${rTag(id)}</p>`;

const left = ms => { const m = Math.max(0, Math.floor(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60); const u = (n, unit) => new Intl.NumberFormat(uiLang(), { style: 'unit', unit, unitDisplay: 'narrow' }).format(n); return d ? u(d, 'day') + ' ' + u(h, 'hour') : h ? u(h, 'hour') + ' ' + u(m % 60, 'minute') : u(m, 'minute'); };
function panelShop(b) {
  const stock = shopStock(), tag = c => `<span class="rtag r-${c}">${esc(t(RNAME[c]))}</span>`;
  b.innerHTML = headRow('shop') + stock.map((s, n) => `<section class="stock ${s.k}"><div class="ptitle"><h2>${esc(t(s.k))}</h2><small data-end="${s.end}">${esc(t('newIn', { t: left(s.end - Date.now()) }))}</small></div>${s.items.every(it => owns(it.id)) ? `<div class="sold"><b>${esc(t('soldOut'))}</b><button class="btn gold" data-fresh="${n}">${esc(t('refresh'))} ${ICON.coin}${REFRESH}</button></div>` : ''}<div class="goods">${s.items.map((it, i) => { const r = owns(it.id) ? rarity(it.id) : costRarity(it.cost); return `<button class="good r-${r} ${owns(it.id) ? 'got' : ''}" data-id="${it.id}" data-cost="${it.cost}" style="--i:${i}">${itemArt(it.id)}<b class="gn" dir="auto">${cut(it.id).k === 'title' ? esc(t('title')) : esc(itemName(it.id))}</b>${tag(r)}<span>${owns(it.id) ? ICON.tick + esc(t('owned')) : ICON.coin + it.cost}</span></button>`; }).join('')}</div></section>`).join('');
  $$('.good', b).forEach(x => x.onclick = async () => {
    const id = x.dataset.id, c = +x.dataset.cost, k = cut(id).k, mine = owns(id), r = mine ? rarity(id) : costRarity(c); Sound.play('tap');
    const y = await ask(`<div class="try">${tryOn(id)}</div><p class="iline"><b dir="auto">${esc(itemName(id))}</b>${tag(r)}</p>${mine ? '' : `<p class="price">${coinTag(c)}</p>`}`, [[t('cancel'), 'ghost', 0], [t(mine ? 'wear' : 'buy'), 'go', 1]]); if (!y) return;
    if (!mine) { if (S.coins < c) { Sound.play('wrong'); return toast(ICON.coin, t('notEnough')); } if (owns(id)) return; S.coins -= c; S.owned[id] = Date.now(); S.rare[itemKey(id)] = r; S.st.buy++; Sound.play('coin'); confetti(); } else Sound.play('pop');
    S.av[k] = id; S.st.char++; save(); badge(); checkAch(); open('shop');
  });
  // Everything in a section is owned: new items right away, for a few coins.
  $$('[data-fresh]', b).forEach(x => x.onclick = () => { const s = stock[x.dataset.fresh], f = S.fresh[s.k]; if (S.coins < REFRESH) { Sound.play('wrong'); return toast(ICON.coin, t('notEnough')); } S.coins -= REFRESH; S.fresh[s.k] = [s.seed, (f && f[0] === s.seed ? f[1] : 0) + 1]; Sound.play('claim'); save(); badge(); open('shop'); });
}
setInterval(() => { if (tabNow === 'shop' && S) { if ($$('[data-end]').some(e => +e.dataset.end <= Date.now()) && !$('#modal.open')) open('shop'); else $$('[data-end]').forEach(e => e.textContent = t('newIn', { t: left(e.dataset.end - Date.now()) })); } }, 30000);

const HELP = [['map', 'map', 'h1'], ['gPerfect', 'levels', 'h2'], ['gHint', 'bonus', 'h3'], ['boat', 'chalTitle', 'h4'], ['rewards', 'rewards', 'h5'], ['shop', 'shop', 'h6'], ['profile', 'profile', 'h7'], ['shirt', 'edit', 'h8'], ['trophy', 'board', 'h9'], ['settings', 'settings', 'h10']];
function panelSettings(b) {
  const bolt = S.set.dark ? 'boltDark' : 'rain', rain = DATA[S.lang].w[84], sw = (k, l) => `<label class="srow"><span>${esc(k === 'rain' ? rain[0].toLocaleUpperCase() + rain.slice(1) : t(l))}</span><input type="checkbox" role="switch" data-set="${k}" ${S.set[k] ? 'checked' : ''}><i></i></label>`;
  b.innerHTML = `${headRow('settings')}<div class="card-s"><label class="srow"><span>${esc(t('appLang'))}</span><select class="field" id="slang">${langOptions(S.lang)}</select></label>${sw('dark', 'dark')}${sw(bolt, 'lightning')}${sw('anim', 'anim')}${sw('sound', 'sound')}${sw('skip', 'skip')}</div>
<details class="card-s help"><summary>${esc(t('help'))}<small></small></summary>${HELP.map(([i, h, k]) => `<div class="hp">${ICON[i]}<div><b>${esc(t(h))}</b><p>${esc(t(k))}</p></div></div>`).join('')}</details>
<details class="card-s"><summary>${esc(t('changelog'))}<small>${VERSION}</small></summary>${CHANGES.map(c => `<div class="ver"><b>Jargon ${c.v}</b> <small>${new Date(c.d + 'T12:00').toLocaleDateString(uiLang(), { dateStyle: 'medium' })}</small><ul>${c.items.map(i => `<li>${esc(t(i))}</li>`).join('')}</ul></div>`).join('')}</details>
<div class="card-s acct"><p><b dir="ltr">${esc(fullName(S))}</b></p>${S.code ? `<p>${esc(t('yourCode'))}: <code dir="ltr">${esc(S.code)}</code></p><p class="note">${esc(t('codeNote'))}</p>` : S.uid ? '' : `<p class="note">${esc(t('localNote'))}</p>`}<button class="btn ghost wide" id="sout">${esc(t('signOut'))}</button><button class="btn red wide" id="sdel">${esc(t('del'))}</button></div>`;
  $$('[data-set]', b).forEach(x => x.onchange = () => { S.set[x.dataset.set] = x.checked; save(); applySettings(); Sound.play(x.checked ? 'pop' : 'off'); if (!x.checked && x.dataset.set === 'sound') Voice.stop(); if (x.dataset.set === 'dark') setTimeout(() => open('settings'), 260); });
  $('#slang').onchange = async e => { try { await loadLang(e.target.value); } catch { e.target.value = S.lang; return toast(ICON.cross, t('netErr')); } S.lang = e.target.value; guestLang = S.lang; save(); World.texts(); World.langButton(); nav(); open('settings'); };
  $('#sout').onclick = async () => {
    if (!await ask(`<h2>${esc(t('signOut'))}</h2>${S.code ? `<p>${esc(t('codeNote'))}</p><p class="code" dir="ltr">${esc(fullName(S))}<br><code>${esc(S.code)}</code></p>` : ''}`, [[t('cancel'), 'ghost', 0], [t('signOut'), 'go', 1]])) return;
    if (S.uid) { try { await Cloud.push(); } catch { return toast(ICON.cross, t('netErr')); } store.del(acctKey(fullName(S))); Cloud.forget(); } bye();
  };
  $('#sdel').onclick = async () => {
    const ph = t('delPhrase'), same = v => [ph, DATA.en.ui.delPhrase].some(x => x.toLowerCase() === v.trim().toLowerCase().replace(/\s+/g, ' '));
    const y = await ask(`<h2>${esc(t('del'))}</h2><p>${esc(t('delMsg', { x: ph }))}</p><input class="field" id="delin" dir="auto" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${esc(ph)}">`, [[t('cancel'), 'ghost', 0], [t('sure'), 'red', 1]], m => { const b1 = $('[data-b="1"]', m); b1.disabled = true; $('#delin').oninput = e => b1.disabled = !same(e.target.value); $('#delin').focus(); });
    if (!y) return; const me = fullName(S); if (S.uid) { try { await Cloud.remove(me, S.code); } catch { return toast(ICON.cross, t('netErr')); } } clearTimeout(saveTimer); store.del(acctKey(me)); bye();
  };
}
function bye() { clearTimeout(saveTimer); store.del('jargon:cur'); guestLang = S.lang; S = null; passView = null; $('.ghostpanel')?.remove(); $('#panel').classList.remove('open'); $('#map').classList.remove('low'); document.body.classList.remove('panel-open'); tabNow = document.body.dataset.tab = 'map'; langView = userView = null; board.lang = 'all'; World.challenge(); Sound.play('down'); applySettings(); World.mode = 'world'; World.cont = null; $('#pins').innerHTML = ''; World.clouds('hide'); World.langButton(); signup(); }

/* ---------- Signs on the map ---------- */
$('#backBtn').innerHTML = woodSign(76, 58) + ICON.back; $('#langBtn').innerHTML = woodSign(230, 58) + '<span class="cl-text"></span>';
$('#boardBtn').innerHTML = woodSign(210, 58) + ICON.trophy + '<span class="cl-text"></span>'; $('#boardBtn').onclick = () => { if (World.busy) return; Sound.play('whoosh'); open('board'); };
$('#backBtn').onclick = () => { if (tabNow === 'user' || tabNow === 'board') { Sound.play('whoosh'); return open(tabNow === 'user' ? 'board' : 'map'); } World.toWorld(); };
$('#langBtn').onclick = () => pickLanguage();
// Languages A to Z: all 20, or only the ones widely spoken on the continent that was tapped.
async function pickLanguage(cont) {
  if (World.busy || $('#modal.open')) return; let c = null; const now = S.learn && S.learn.lang, list = Object.keys(LANGS).filter(k => !cont || PINS[k][cont]).sort((a, b) => langName(a).localeCompare(langName(b), uiLang()));
  Sound.play('tap'); await ask(`${cont ? `<b class="where">${esc(t(cont))}</b>` : ''}<h2>${esc(t('pickLang'))}</h2><div class="langs">${list.map(k => `<button data-l="${k}" class="${k === now ? 'on' : ''}"><b>${esc(langName(k))}</b><small lang="${k}" dir="auto">${esc(k === S.lang ? t('speakThis') : LANGS[k].own)}</small></button>`).join('')}</div>`, [[t('cancel'), 'ghost', 0]], m => $$('[data-l]', m).forEach(x => x.onclick = () => { c = x.dataset.l; $('[data-b]', m).click(); }));
  if (c) World.choose(c, cont);
}
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.closest('#modal .acts, #sky .pdone .btn, .phead')) Sound.play('tap'); }, true);
$('#ptop').innerHTML = cloudBank('panel', 240); $('#pseam').innerHTML = `<div class="up">${cloudBank('up', 420)}</div>${cloudBank('seam', 420)}`;
boot();
if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => { });
