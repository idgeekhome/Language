// Screens around the map: sign-up, character editor, profile, rewards, shop and settings.
'use strict';
const VERSION = '1.1', CHANGES = [{ v: '1.1', d: '2026-12-26', items: ['c4', 'c7', 'c5', 'c6'] }, { v: '1.0', d: '2026-12-26', items: ['c1', 'c2', 'c3'] }];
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
  face: ic('<circle cx="12" cy="12" r="10" fill="#ffd08a"/><circle cx="8.500" cy="10.500" r="1.600"/><circle cx="15.500" cy="10.500" r="1.600"/><path d="M8 15Q12 18.500 16 15" fill="none" stroke="#1c1c28" stroke-width="2" stroke-linecap="round"/>'),
};
/* ---------- Small shared pieces ---------- */
const coinTag = n => `<span class="coins">${ICON.coin}<b>${n}</b></span>`;
function badge() { $$('.mycoins').forEach(e => e.innerHTML = coinTag(S.coins)); const n = S ? passClaims() : 0, b = $('#nav [data-tab=rewards]'); if (b) b.classList.toggle('dot', n > 0); }
const passClaims = () => Object.keys(S.passes).reduce((n, id) => n + claimable(id).length, 0);
const claimable = id => { const l = passLevel(id), o = []; for (let i = 0; i < l; i++) if (!S.passes[id].got[i]) o.push(i); return o; };
let toasts = Promise.resolve();
function toast(icon, text) { toasts = toasts.then(async () => { const d = document.createElement('div'); d.className = 'toast'; d.dir = 'auto'; d.setAttribute('role', 'status'); d.innerHTML = icon + `<span>${esc(text)}</span>`; $('#toasts').append(d); Sound.play('claim'); await new Promise(r => setTimeout(r, 1900)); d.classList.add('bye'); setTimeout(() => d.remove(), 350); }); }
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
const SLOTS = ['hair', 'face', 'skin', 'shirt', 'pants', 'shoes', 'extra'];
function editor(root, av, start = 'hair') {
  let tab = start; const icon = { shirt: 'shirt:tee:plain:ff5a1f:ffffff', pants: 'pants:long:plain:2f5fa8:ffffff', shoes: 'shoes:sneaker:plain:2b3147:ffffff', extra: 'extra:scarf:plain:2fb457:ffffff' };
  root.innerHTML = `<div class="ed"><div class="edview"></div><div class="edtabs">${SLOTS.map(k => `<button type="button" data-slot="${k}" aria-label="${esc(t(k))}">${icon[k] ? itemArt(icon[k]) : k === 'face' ? ICON.face : k === 'skin' ? '<i class="sw" style="background:linear-gradient(90deg,#ffdfc4 33%,#c07f4f 33% 66%,#643a22 66%)"></i>' : '<svg class="item" viewBox="38 22 124 70">' + hair(2, HAIRS[1]).front + '</svg>'}<span>${esc(t(k))}</span></button>`).join('')}</div><div class="edopts"></div><div class="wheelpop" hidden></div></div>`;
  const view = () => { const v = $('.edview', root), sc = av.scene ? `<svg class="bg" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice">${drawScene(av.scene)}</svg>` : ''; v.innerHTML = sc + avatar(av, { cls: 'idle' }); look(); };
  const colorOf = k => k === 'hair' ? hairHex(av.hairC) : cut(av[k]).a;
  const opts = () => {
    $$('.edtabs button', root).forEach(b => b.classList.toggle('on', b.dataset.slot === tab)); const o = $('.edopts', root), b = (v, on, inner, k = tab) => `<button type="button" class="${on ? 'on' : ''}" data-k="${k}" data-v="${esc(v)}">${inner}</button>`; let h = '';
    const head = x => avatar({ ...av, hat: '', glasses: '', extra: '', ...x }, { view: 'head' }), won = (...ks) => S ? Object.keys(S.owned).filter(i => ks.includes(i.split(':')[0])).reverse() : [];
    const none = `<svg class="item" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="#9aa6bb" stroke-width="2.500"/><path d="M6.500 17.500 17.500 6.500" stroke="#9aa6bb" stroke-width="2.500"/></svg>`;
    if (tab === 'skin') h = SKINS.map((c, i) => b(i, av.skin === i, `<i class="sw" style="background:#${c}"></i>`)).join('');
    else if (tab === 'hair') h = START_HAIR.map(i => b(i, av.hair === i, head({ hair: i }))).join('');
    else if (tab === 'face') h = START_FACES.map(i => b(i, av.face === i, head({ face: i }))).join('') + '<hr>' + b('', !av.hat && !av.glasses, none, 'worn') + [...STARTER.face, ...won('hat', 'glasses')].map(i => b(i, av.hat === i || av.glasses === i, itemArt(i), 'worn')).join('');
    else if (tab === 'extra') { const e = won('extra'), sc = won('scene'); h = (e.length ? b('', !av.extra, none) + e.map(i => b(i, av.extra === i, itemArt(i))).join('') : `<p class="empty" data-ui>${ICON.rewards}${esc(t('earnIt'))}</p>`) + (sc.length ? '<hr>' + [...STARTER.scene, ...sc].map(i => b(i, av.scene === i, itemArt(i), 'scene')).join('') : ''); }
    else { const seen = new Set(), c = cut(av[tab]).a; h = [...STARTER[tab], ...won(tab)].filter(i => !seen.has(itemKey(i)) && seen.add(itemKey(i))).map(i => { const on = itemKey(av[tab]) === itemKey(i); return b(i, on, itemArt(on ? av[tab] : i)); }).join(''); }
    o.innerHTML = h;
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
const BARRED = '.edtabs,.edopts,.passes,.langs,.haul,#pbody,.popup,#modal .box,#lbody,.results', bars = new Map();
function placeBars() {
  for (const [el, b] of bars) if (!el.isConnected || !b.isConnected) { b.remove(); bars.delete(el); }
  for (const el of $$(BARRED)) {
    const over = el.scrollHeight - el.clientHeight, wide = el.matches('.edtabs,.passes'), max = wide ? el.scrollWidth - el.clientWidth : over; let b = bars.get(el);
    if (max < 4 || !el.clientHeight || !el.offsetParent && getComputedStyle(el).position !== 'fixed') { if (b) b.hidden = true; continue; }
    if (!b) {
      b = document.createElement('div'); b.className = 'sbar' + (wide ? ' wide' : ''); b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<i></i>'; el.after(b); if (getComputedStyle(b.parentNode).position === 'static') b.parentNode.style.position = 'relative'; bars.set(el, b); el.addEventListener('scroll', placeBars, { passive: true });
      let from = null; b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); b.setPointerCapture(e.pointerId); from = [e.clientX, e.clientY, el.scrollLeft, el.scrollTop]; const r = b.firstChild.getBoundingClientRect(); if (wide ? e.clientX < r.left || e.clientX > r.right : e.clientY < r.top || e.clientY > r.bottom) { const s = b.getBoundingClientRect(); wide ? el.scrollLeft += e.clientX - (r.left + r.width / 2) : el.scrollTop += (e.clientY - (r.top + r.height / 2)) / s.height * el.scrollHeight; from[2] = el.scrollLeft; from[3] = el.scrollTop; } };
      b.onpointermove = e => { if (!from) return; const s = b.getBoundingClientRect(); wide ? el.scrollLeft = from[2] + (e.clientX - from[0]) / s.width * el.scrollWidth : el.scrollTop = from[3] + (e.clientY - from[1]) / s.height * el.scrollHeight; }; b.onpointerup = b.onpointercancel = () => { from = null; }; b.onclick = e => e.stopPropagation();
    }
    b.hidden = false; const th = b.firstChild.style, rtl = getComputedStyle(el).direction === 'rtl', x = el.offsetLeft, y = el.offsetTop, W = el.offsetWidth, H = el.offsetHeight;
    if (wide) { b.style.cssText = `left:${x + 16}px;top:${y + H - 9}px;width:${W - 32}px`; th.width = Math.max(12, 100 * el.clientWidth / el.scrollWidth) + '%'; const p = Math.abs(el.scrollLeft) / max, room = 100 - parseFloat(th.width); th.left = (rtl ? 1 - p : p) * room + '%'; }
    else { const pad = Math.min(26, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 4), foot = $('.pdone', el)?.offsetHeight || 0; b.style.cssText = `left:${rtl ? x + 2 : x + W - 11}px;top:${y + pad}px;height:${H - pad * 2 - foot}px`; th.height = Math.max(12, 100 * el.clientHeight / el.scrollHeight) + '%'; th.top = el.scrollTop / max * (100 - parseFloat(th.height)) + '%'; }
  }
}
setInterval(placeBars, 300); addEventListener('resize', placeBars);

/* ---------- First screen ---------- */
const guest = { name: '', av: null };
function signup() {
  document.body.dataset.view = ''; $('#nav').classList.remove('up'); const sky = $('#sky'); sky.hidden = false; sky.classList.remove('gone'); guest.av ||= DEFAULT_AV();
  const known = localNames();
  sky.innerHTML = `<div class="skybank">${cloudBank('sky', 420)}</div><div class="skybank b2">${cloudBank('sky2', 420)}</div><form class="popup" data-ui novalidate><img src="icons/icon-192.png" alt="" width="64" height="64"><h1>${esc(t('create'))}</h1>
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
  await loadLang(S.lang).catch(() => { }); applySettings(); World.texts(); nav(); badge(); World.mode = 'world'; World.cont = null; World.clouds('hide'); World.jump({ ...World.frame(), y: World.frame().y + (rise ? 260 : 0) });
  if (rise) { Sound.play('whoosh'); $('#sky').classList.add('gone'); World.fly(World.frame(), 1700); await wait(500); }
  World.clouds('ring'); await wait(rise ? 1150 : 200); $('#sky').hidden = true; $('#sky').innerHTML = ''; document.body.dataset.view = 'world'; $('#nav').classList.add('up'); Sound.play('pop'); checkAch();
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
const PANELS = { profile: panelProfile, rewards: panelRewards, shop: panelShop, settings: panelSettings };
function open(k) {
  const same = k === tabNow; tabNow = k; $$('#nav [data-tab]').forEach(b => { const on = b.dataset.tab === k; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  const p = $('#panel'); document.body.classList.toggle('panel-open', k !== 'map'); if (k === 'map') { p.classList.remove('open'); return; }
  const b = $('#pbody'), y = same ? b.scrollTop : 0; PANELS[k](b); applyDir(); b.scrollTop = y; if (!same) { p.classList.remove('open'); void p.offsetWidth; } p.classList.add('open');
}
const headRow = k => `<header class="phead"><h1>${esc(t(k))}</h1><span class="mycoins">${coinTag(S.coins)}</span></header>`;

let achTab = 'pathways';
function panelProfile(b) {
  const words = val.words(), got = Object.keys(S.ach).length, live = S.streak.day >= dayNo() - 1 ? S.streak.n : 0;
  b.innerHTML = `${headRow('profile')}<div class="hero">${S.av.scene ? `<svg class="bg" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice">${drawScene(S.av.scene)}</svg>` : ''}${avatar(S.av, { cls: 'idle' })}</div><div class="who-am"><h2 dir="ltr">${esc(S.name)} <small>#${esc(S.tag)}</small></h2><button class="btn go" id="pedit">${esc(t('edit'))}</button></div>
<div class="stats"><div><b>${S.xp.toLocaleString()}</b>XP</div><div><b>${S.st.levels}</b>${esc(t('levels'))}</div><div><b>${words}</b>${esc(t('words'))}</div><div><b>${live}</b>${esc(t('streak'))}</div></div>
${Object.keys(S.prog).filter(c => S.prog[c].n).length ? `<div class="mylangs">${Object.entries(S.prog).filter(([, p]) => p.n).sort((x, y) => y[1].n - x[1].n).map(([c, p]) => `<div><span>${esc(langName(c))}</span><div class="bar"><i style="width:${Math.min(100, Object.keys(p.w).length / 96 * 100)}%"></i></div><b>${Object.keys(p.w).length}/96</b></div>`).join('')}</div>` : ''}
<div class="ptitle"><h2>${esc(t('achievements'))}</h2><b>${got}/100</b></div><div class="tabs" role="tablist">${['pathways', 'challenges', 'other'].map(g => `<button role="tab" data-ach="${g}" aria-selected="${g === achTab}">${esc(t(g))}</button>`).join('')}</div><div class="achs"></div>`;
  const list = () => { $('.achs', b).innerHTML = ACH.filter(a => a.g === achTab).map(a => { const v = Math.min(a.get(), a.n), d = !!S.ach[a.id]; return `<div class="ach ${d ? 'done' : ''}"><span class="medal">${d ? ICON.trophy : ICON.lock}</span><div><b>${esc(a.text())}</b><div class="bar"><i style="width:${d ? 100 : 100 * v / a.n}%"></i></div></div><em>${d ? '' : `${v.toLocaleString()}/${a.n.toLocaleString()}`}</em></div>`; }).join(''); $$('[data-ach]', b).forEach(x => x.setAttribute('aria-selected', x.dataset.ach === achTab)); };
  list(); $$('[data-ach]', b).forEach(x => x.onclick = () => { achTab = x.dataset.ach; Sound.play('tap'); list(); }); $('#pedit').onclick = () => edit();
}
async function edit(slot) {
  const av = { ...S.av }, y = await ask('<div id="mded"></div>', [[t('cancel'), 'ghost', 0], [t('save'), 'go', 1]], m => { $('.box', m).classList.add('big'); editor($('#mded'), av, slot); });
  if (y) { S.av = av; S.st.char++; Sound.play('claim'); save(); checkAch(); if (tabNow !== 'map') open(tabNow); }
}

let passView = null;
function panelRewards(b) {
  passView ||= S.pass; const P = PASS[passView], own = !!S.passes[P.id], lv = passLevel(P.id), xp = own ? S.passes[P.id].xp : 0, cl = own ? claimable(P.id) : [];
  b.innerHTML = `${headRow('rewards')}<div class="passes">${PASSES.map(p => { const o = S.passes[p.id]; return `<button class="pcard ${p.id === P.id ? 'on' : ''}" data-pass="${p.id}" style="--p1:#${p.bg[0]};--p2:#${p.bg[1]}"><em>${esc(t(p.tier))}</em>${itemArt(p.rewards.find(r => r.item && r.item.startsWith('hat')).item)}<b>${esc(t(p.nm))}</b><span>${p.id === S.pass ? ICON.tick + esc(t('active')) : o ? `${passLevel(p.id)}/${p.n}` : ICON.coin + p.cost}</span></button>`; }).join('')}</div>
<section class="pinfo" style="--p1:#${P.bg[0]};--p2:#${P.bg[1]}"><h2>${esc(t(P.nm))}</h2><p>${esc(t('nRewards', { n: P.n }))} · ${esc(t('earnCoins', { n: P.gain }))}</p>${own ? `<div class="bar"><i style="width:${lv >= P.n ? 100 : 100 * (xp % TIER_XP) / TIER_XP}%"></i></div><p><b>${lv}/${P.n}</b>${lv < P.n ? ` · ${xp % TIER_XP}/${TIER_XP} XP` : ''}</p>` : ''}
<div class="acts">${!own ? `<button class="btn gold" id="pbuy">${esc(t('buy'))} ${ICON.coin}${P.cost}</button>` : P.id !== S.pass ? `<button class="btn white" id="puse">${esc(t('usePass'))}</button>` : `<span class="tagon">${ICON.tick}${esc(t('active'))}</span>`}${cl.length ? `<button class="btn green" id="pall">${esc(t('claimAll'))} (${cl.length})</button>` : ''}</div></section>
<div class="track">${P.rewards.map((r, i) => { const got = own && S.passes[P.id].got[i], can = own && i < lv && !got; return `<button class="rw ${got ? 'got' : can ? 'can' : 'far'} ${r.coins ? 'c' : ''}" data-r="${i}" aria-label="${i + 1}${r.coins ? ' ' + esc(t('coins')) : ''} ${esc(t(got ? 'owned' : can ? 'claim' : 'locked'))}"><small>${i + 1}</small>${r.coins ? `${ICON.coin}<b>${r.coins}</b>` : itemArt(r.item)}${got ? `<i class="ok">${ICON.tick}</i>` : can ? `<u>${esc(t('claim'))}</u>` : ''}</button>`; }).join('')}</div>`;
  const row = $('.passes', b), on = $('.pcard.on', b); row.scrollLeft += on.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - on.clientWidth) / 2;
  $$('[data-pass]', b).forEach(x => x.onclick = () => { passView = x.dataset.pass; Sound.play('tap'); const s = row.scrollLeft; panelRewards(b); applyDir(); $('.passes', b).scrollLeft = s; });
  const again = () => { const s = row.scrollLeft; panelRewards(b); applyDir(); $('.passes', b).scrollLeft = s; badge(); };
  if ($('#pbuy')) $('#pbuy').onclick = async () => { if (S.coins < P.cost) { Sound.play('wrong'); return toast(ICON.coin, t('notEnough')); } if (!await ask(`<h2>${esc(t(P.nm))}</h2><p class="price">${coinTag(P.cost)}</p>`, [[t('cancel'), 'ghost', 0], [t('buy'), 'go', 1]])) return; if (S.coins < P.cost || S.passes[P.id]) return; S.coins -= P.cost; S.passes[P.id] = { xp: 0, got: {} }; S.st.passes++; if (passDone(S.pass)) S.pass = P.id; Sound.play('claim'); confetti(); save(); checkAch(); again(); };
  if ($('#puse')) $('#puse').onclick = () => { S.pass = P.id; Sound.play('claim'); save(); again(); };
  const take = is => { const items = []; let c = 0; for (const i of is) { const r = P.rewards[i]; S.passes[P.id].got[i] = 1; if (r.coins) c += r.coins; else { S.owned[r.item] = Date.now(); items.push(r.item); } } if (c) addCoins(c); save(); return { items, c }; };
  if ($('#pall')) $('#pall').onclick = async () => { const g = take(cl); Sound.play('claim'); confetti(); again(); checkAch(); await ask(`<h2>${esc(t('newReward'))}</h2><div class="haul">${g.c ? `<span>${ICON.coin}<b>${g.c}</b></span>` : ''}${g.items.slice(0, 24).map(i => `<span>${itemArt(i)}</span>`).join('')}</div>`, [[t('cont'), 'go', 1]]); };
  $$('[data-r]', b).forEach(x => x.onclick = async () => {
    const i = +x.dataset.r, r = P.rewards[i], can = x.classList.contains('can'); if (can) { take([i]); Sound.play(r.coins ? 'coin' : 'claim'); confetti(); again(); checkAch(); } else Sound.play('tap'); if (r.coins) return;
    const mine = owns(r.item), k = cut(r.item).k, y = await ask(`${can ? `<h2>${esc(t('newReward'))}</h2>` : ''}<div class="try">${tryOn(r.item)}</div>`, mine ? [[t('cont'), 'ghost', 0], [t('wear'), 'go', 1]] : [[t('cont'), 'go', 0]]); if (y) { S.av[k] = r.item; S.st.char++; save(); checkAch(); Sound.play('pop'); }
  });
}
const tryOn = id => { const av = { ...S.av, [cut(id).k]: id }; return (av.scene ? `<svg class="bg" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice">${drawScene(av.scene)}</svg>` : '') + avatar(av, { cls: 'idle' }); };

const left = ms => { const m = Math.max(0, Math.floor(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60); const u = (n, unit) => new Intl.NumberFormat(uiLang(), { style: 'unit', unit, unitDisplay: 'narrow' }).format(n); return d ? u(d, 'day') + ' ' + u(h, 'hour') : h ? u(h, 'hour') + ' ' + u(m % 60, 'minute') : u(m, 'minute'); };
function panelShop(b) {
  b.innerHTML = headRow('shop') + shopStock().map(s => `<section class="stock ${s.k}"><div class="ptitle"><h2>${esc(t(s.k))}</h2><small data-end="${s.end}">${esc(t('newIn', { t: left(s.end - Date.now()) }))}</small></div><div class="goods">${s.items.map((it, i) => `<button class="good ${owns(it.id) ? 'got' : ''}" data-id="${it.id}" data-cost="${it.cost}" style="--i:${i}">${itemArt(it.id)}<span>${owns(it.id) ? ICON.tick + esc(t('owned')) : ICON.coin + it.cost}</span></button>`).join('')}</div></section>`).join('');
  $$('.good', b).forEach(x => x.onclick = async () => {
    const id = x.dataset.id, c = +x.dataset.cost, k = cut(id).k, mine = owns(id); Sound.play('tap');
    const y = await ask(`<div class="try">${tryOn(id)}</div>${mine ? '' : `<p class="price">${coinTag(c)}</p>`}`, [[t('cancel'), 'ghost', 0], [t(mine ? 'wear' : 'buy'), 'go', 1]]); if (!y) return;
    if (!mine) { if (S.coins < c) { Sound.play('wrong'); return toast(ICON.coin, t('notEnough')); } if (owns(id)) return; S.coins -= c; S.owned[id] = Date.now(); S.st.buy++; Sound.play('coin'); confetti(); } else Sound.play('pop');
    S.av[k] = id; S.st.char++; save(); badge(); checkAch(); open('shop');
  });
}
setInterval(() => { if (tabNow === 'shop' && S) { if ($$('[data-end]').some(e => +e.dataset.end <= Date.now()) && !$('#modal.open')) open('shop'); else $$('[data-end]').forEach(e => e.textContent = t('newIn', { t: left(e.dataset.end - Date.now()) })); } }, 30000);

function panelSettings(b) {
  const bolt = S.set.dark ? 'boltDark' : 'rain', rain = DATA[S.lang].w[84], sw = (k, l) => `<label class="srow"><span>${esc(k === 'rain' ? rain[0].toLocaleUpperCase() + rain.slice(1) : t(l))}</span><input type="checkbox" role="switch" data-set="${k}" ${S.set[k] ? 'checked' : ''}><i></i></label>`;
  b.innerHTML = `${headRow('settings')}<div class="card-s"><label class="srow"><span>${esc(t('appLang'))}</span><select class="field" id="slang">${langOptions(S.lang)}</select></label>${sw('dark', 'dark')}${sw(bolt, 'lightning')}${sw('anim', 'anim')}${sw('sound', 'sound')}</div>
<details class="card-s"><summary>${esc(t('changelog'))}<small>${VERSION}</small></summary>${CHANGES.map(c => `<div class="ver"><b>Jargon ${c.v}</b> <small>${new Date(c.d + 'T12:00').toLocaleDateString(uiLang(), { dateStyle: 'medium' })}</small><ul>${c.items.map(i => `<li>${esc(t(i))}</li>`).join('')}</ul></div>`).join('')}</details>
<div class="card-s acct"><p><b dir="ltr">${esc(fullName(S))}</b></p>${S.code ? `<p>${esc(t('yourCode'))}: <code dir="ltr">${esc(S.code)}</code></p><p class="note">${esc(t('codeNote'))}</p>` : S.uid ? '' : `<p class="note">${esc(t('localNote'))}</p>`}<button class="btn ghost wide" id="sout">${esc(t('signOut'))}</button><button class="btn red wide" id="sdel">${esc(t('del'))}</button></div>`;
  $$('[data-set]', b).forEach(x => x.onchange = () => { S.set[x.dataset.set] = x.checked; save(); applySettings(); Sound.play(x.checked ? 'pop' : 'off'); if (!x.checked && x.dataset.set === 'sound') Voice.stop(); if (x.dataset.set === 'dark') setTimeout(() => open('settings'), 260); });
  $('#slang').onchange = async e => { try { await loadLang(e.target.value); } catch { e.target.value = S.lang; return toast(ICON.cross, t('netErr')); } S.lang = e.target.value; guestLang = S.lang; if (S.learn && S.learn.lang === S.lang) S.learn = null; save(); World.texts(); World.langButton(); nav(); open('settings'); };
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
function bye() { clearTimeout(saveTimer); store.del('jargon:cur'); guestLang = S.lang; S = null; passView = null; $('#panel').classList.remove('open'); document.body.classList.remove('panel-open'); tabNow = 'map'; Sound.play('down'); applySettings(); World.mode = 'world'; World.cont = null; $('#pins').innerHTML = ''; World.clouds('hide'); World.langButton(); signup(); }

/* ---------- Cloud buttons on the map ---------- */
$('#backBtn').innerHTML = woodSign(76, 58) + ICON.back; $('#langBtn').innerHTML = woodSign(230, 58) + '<span class="cl-text"></span>';
$('#backBtn').onclick = () => World.toWorld();
$('#langBtn').onclick = () => pickLanguage();
// Languages A to Z: all 20, or only the ones widely spoken on the continent that was tapped.
async function pickLanguage(cont) {
  if (World.busy || $('#modal.open')) return; let c = null; const now = S.learn && S.learn.lang, list = Object.keys(LANGS).filter(k => !cont || PINS[k][cont]).sort((a, b) => langName(a).localeCompare(langName(b), uiLang()));
  Sound.play('tap'); await ask(`${cont ? `<b class="where">${esc(t(cont))}</b>` : ''}<h2>${esc(t('pickLang'))}</h2><div class="langs">${list.map(k => `<button data-l="${k}" class="${k === now ? 'on' : ''}" ${k === S.lang ? 'disabled' : ''}><b>${esc(langName(k))}</b><small lang="${k}" dir="auto">${esc(k === S.lang ? t('speakThis') : LANGS[k].own)}</small></button>`).join('')}</div>`, [[t('cancel'), 'ghost', 0]], m => $$('[data-l]', m).forEach(x => x.onclick = () => { c = x.dataset.l; $('[data-b]', m).click(); }));
  if (c) World.choose(c, cont);
}
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.closest('#modal .acts, #sky .pdone .btn, .phead')) Sound.play('tap'); }, true);
$('#ptop').innerHTML = cloudBank('panel', 240);
boot();
if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => { });
