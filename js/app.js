// Screens around the map: sign-up, character editor, profile, rewards, shop and settings.
'use strict';
const VERSION = '1.7', CHANGES = [{ v: '1.7', d: '2026-12-28', items: ['c84', 'c82', 'c83', 'c80', 'c81', 'cLook', 'cFood', 'c77', 'c76', 'c75', 'c74', 'c73', 'c72', 'c70', 'c71', 'c67', 'c68', 'c69', 'c62', 'c64', 'c65', 'c63', 'c66', 'cMsg', 'c58', 'c59', 'c60', 'c61', 'c56', 'c57', 'c52', 'c53', 'c54', 'c55', 'c47', 'c48', 'c49', 'c50', 'c51', 'c44', 'c45', 'c46', 'c41', 'c42', 'c43', 'c40', 'c39', 'c33', 'c34', 'c35', 'c36', 'c37', 'c38'] }, { v: '1.6', d: '2026-12-26', items: ['c29', 'c30', 'c31', 'c32', 'c23', 'c24', 'c25', 'c26', 'c27', 'c28'] }, { v: '1.5', d: '2026-12-26', items: ['c22'] }, { v: '1.4', d: '2026-12-26', items: ['c21'] }, { v: '1.3', d: '2026-12-26', items: ['c14', 'c15', 'c16', 'c17', 'c18', 'c19', 'c20'] }, { v: '1.2', d: '2026-12-26', items: ['c8', 'c9', 'c10', 'c11', 'c12', 'c13'] }, { v: '1.1', d: '2026-12-26', items: ['c4', 'c7', 'c5', 'c6'] }, { v: '1.0', d: '2026-12-26', items: ['c1', 'c2', 'c3'] }];
const ic = (d, x = '') => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" ${x}>${d}</svg>`;
const ICON = {
  spot: ic('<path d="M12 1.500A7.500 7.500 0 0 1 19.500 9C19.500 14 12 22.500 12 22.500S4.500 14 4.500 9A7.500 7.500 0 0 1 12 1.500Z" fill="#ff5a3c"/><circle cx="12" cy="9" r="3" fill="#fff"/>'),
  friends: ic('<circle cx="16.500" cy="8" r="3.600" fill="#ff9a3c"/><path d="M10.500 20Q10.500 12.800 16.500 12.800T22.500 20Z" fill="#ff9a3c"/><circle cx="8.500" cy="8.500" r="4.200" fill="#46b4f2" stroke="#fff" stroke-width="1.200"/><path d="M1.200 21.400Q1.200 13.600 8.500 13.600T15.800 21.400Z" fill="#46b4f2" stroke="#fff" stroke-width="1.200"/>'),
  chat: ic('<path d="M12 3C6.500 3 2 6.600 2 11.200c0 2.600 1.500 4.900 3.800 6.400L5 21.500l4.600-2.300c.8.100 1.600.200 2.400.200 5.500 0 10-3.600 10-8.200S17.500 3 12 3Z" fill="#35b84b"/><g fill="#fff"><circle cx="7.500" cy="11.200" r="1.500"/><circle cx="12" cy="11.200" r="1.500"/><circle cx="16.500" cy="11.200" r="1.500"/></g>'),
  turn: ic('<path d="M4 11.500C4 8.500 7.600 6.500 12 6.500s8 2 8 5-3.600 5-8 5c-.8 0-1.600-.1-2.400-.2" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/><path d="M12.200 11.500 6.600 16.200 12.200 21Z" fill="currentColor"/>'),
  more: ic('<g fill="currentColor"><circle cx="12" cy="5" r="2.200"/><circle cx="12" cy="12" r="2.200"/><circle cx="12" cy="19" r="2.200"/></g>'),
  star2: ic('<circle cx="12" cy="4.500" r="3.500" fill="#ffc592"/><path d="M12 9V16M12 10 5 4M12 10 19 13M12 16 7 22M12 16 18 21" fill="none" stroke="#7a4fe0" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>'),
  phone: ic('<rect x="6" y="2" width="12" height="20" rx="3" fill="#46b4f2"/><rect x="7.800" y="4.500" width="8.400" height="13" rx="1" fill="#fff"/><circle cx="12" cy="19.700" r="1.100" fill="#fff"/>'),
  quiz: ic('<rect x="3.500" y="3" width="17" height="19" rx="2.500" fill="#46b4f2"/><rect x="5.800" y="5.500" width="12.400" height="14.200" rx="1" fill="#fff"/><rect x="8" y="1" width="8" height="4.600" rx="1.600" fill="#ffc928"/><path d="M9.300 10.200Q9.300 7.600 12 7.600T14.700 10Q14.700 11.500 12.900 12.300 12 12.800 12 14" fill="none" stroke="#7a4fe0" stroke-width="2.200" stroke-linecap="round"/><circle cx="12" cy="17.200" r="1.400" fill="#7a4fe0"/>'),
  map: ic('<circle cx="12" cy="12" r="10" fill="#35c9e6"/><path d="M5 5.500Q9 3 11 5T9 9 7 12 4 11 2.500 9 5 5.500ZM13 8Q17 5 20.500 7.500 22.500 12 20 16 16 18 15 14T13 8ZM8 15Q12 15 11 18T8 21Q6 18 8 15Z" fill="#3fbf4d"/>'),
  profile: ic('<circle cx="12" cy="8" r="5.500" fill="#ffc592"/><path d="M6.500 8Q6 2 12 2T17.500 8Q15 4.500 12 5T6.500 8Z" fill="#7a4522"/><path d="M2.500 22Q3 14.500 12 14.500T21.500 22Z" fill="#ff5a1f"/>'),
  rewards: ic('<g transform="rotate(-24 12 12)"><path d="M2.500 5H21.500Q23 5 23 6.500V9.500A2.500 2.500 0 0 0 23 14.500V17.500Q23 19 21.500 19H2.500Q1 19 1 17.500V14.500A2.500 2.500 0 0 0 1 9.500V6.500Q1 5 2.500 5Z" fill="#ff8a3c"/><path d="M2.500 5H16V19H2.500Q1 19 1 17.500V14.500A2.500 2.500 0 0 0 1 9.500V6.500Q1 5 2.500 5Z" fill="#e6334a"/><path d="M16 6.500V17.500" stroke="#fff" stroke-width="1.500" stroke-dasharray="1.800 1.800"/><path d="M9.300 7.600 10.700 10.500 13.900 10.900 11.600 13.100 12.100 16.300 9.300 14.800 6.500 16.300 7 13.100 4.700 10.900 7.900 10.500Z" fill="#ffd23f"/></g>'),
  gift: ic('<rect x="3" y="10" width="18" height="12" rx="2" fill="#e6334a"/><rect x="2" y="6.500" width="20" height="5" rx="1.500" fill="#ff5b6e"/><path d="M10 6.500H14V22H10Z" fill="#ffd23f"/><path d="M12 6.500Q4 6 6 2.500T12 6.500 18 2.500 12 6.500Z" fill="none" stroke="#ffd23f" stroke-width="2.200"/>'),
  shop: ic('<path d="M3 9H21V20Q21 22 19 22H5Q3 22 3 20Z" fill="#ffe3b0"/><path d="M2 3H22L23 9Q21 12 18.500 9.500 15.500 12 12 9.500 8.500 12 5.500 9.500 3 12 1 9Z" fill="#7a4fe0"/><path d="M7 3H12V9.500Q8.500 12 5.500 9.500ZM17 3H22L23 9Q21 12 18.500 9.500Z" fill="#b99cff"/><rect x="13" y="14" width="5" height="8" rx="1" fill="#a86a2f"/><rect x="5.500" y="14" width="5" height="4" rx="1" fill="#6cc8ee"/>'),
  settings: ic('<path d="M10 1H14L14.700 4 17.300 5.100 20 3.500 22.500 6.500 20.700 9 21.200 11.500 23 13 21.500 16.500 18.600 16.500 17 18.500 17.500 21.500 14 23 12 20.700 10 23 6.500 21.500 7 18.500 5.400 16.500 2.500 16.500 1 13 2.800 11.500 3.300 9 1.500 6.500 4 3.500 6.700 5.100 9.300 4Z" fill="#8492ab"/><circle cx="12" cy="12" r="4" fill="#fff"/>'),
  admin: ic('<path d="M12 1 21.500 4.500V11.500Q21.500 19 12 23 2.500 19 2.500 11.500V4.500Z" fill="#7a4fe0"/><path d="M12 1 21.500 4.500V11.500Q21.500 19 12 23Z" fill="#5a34b8"/><path d="M12 6 13.800 9.900 18 10.400 14.900 13.200 15.700 17.400 12 15.300 8.300 17.400 9.100 13.200 6 10.400 10.200 9.900Z" fill="#ffd23f"/>'),
  play: ic('<path d="M6 3.500 20.500 12 6 20.500Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'),
  creator: ic('<rect x="2" y="12.500" width="9.500" height="9.500" rx="2" fill="#46b4f2"/><rect x="12.500" y="12.500" width="9.500" height="9.500" rx="2" fill="#ff8a3c"/><rect x="2" y="2" width="9.500" height="9.500" rx="2" fill="#35b84b"/><path d="M17.250 2V11M12.750 6.500H21.750" stroke="#7a4fe0" stroke-width="3.400" stroke-linecap="round"/>'),
  back: ic('<path d="M14.500 5 7.500 12 14.500 19" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'),
  coin: ic('<circle cx="12" cy="12" r="10.500" fill="#e09a00"/><circle cx="12" cy="11" r="9.500" fill="#ffc928"/><path d="M8 7H16V11Q16 14 12.500 14L9 17V14Q8 14 8 12.500Z" fill="#e09a00"/>'),
  sound: ic('<path d="M3 9H7L13 4V20L7 15H3Z" fill="currentColor"/><path d="M16 8Q19 12 16 16M18.500 5Q24 12 18.500 19" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/>'),
  staff: ic('<path d="M12 .5 15 2.700 18.800 2.600 19.900 6.200 23 8.400 21.800 12 23 15.600 19.900 17.800 18.800 21.400 15 21.300 12 23.500 9 21.300 5.200 21.400 4.100 17.800 1 15.600 2.200 12 1 8.400 4.100 6.200 5.200 2.600 9 2.700Z" fill="#ffc928" stroke="#b87400" stroke-width=".8" stroke-linejoin="round"/><circle cx="12" cy="12" r="7.900" fill="#6a3be0"/><path d="M12 4.100A7.900 7.900 0 0 1 12 19.900Z" fill="#4f27b5"/><path d="M6.900 9 9.600 11 12 7.200 14.400 11 17.100 9 16.200 15.600H7.800Z" fill="#fff" stroke="#fff" stroke-width=".8" stroke-linejoin="round"/>'),
  tick: ic('<path d="M5 13 10 18 20 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'), cross: ic('<path d="M6 6 18 18M18 6 6 18" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'),
  trophy: ic('<path d="M6 2H18V9Q18 15 12 15T6 9Z" fill="#ffc928"/><path d="M6 4H2Q2 10 7 10.500M18 4H22Q22 10 17 10.500" fill="none" stroke="#e09a00" stroke-width="2"/><path d="M10.500 14H13.500V18H10.500Z" fill="#e09a00"/><rect x="7" y="18" width="10" height="4" rx="1.500" fill="#a86a2f"/>'),
  lock: ic('<rect x="4" y="10" width="16" height="12" rx="3" fill="currentColor"/><path d="M8 10V7Q8 3 12 3T16 7V10" fill="none" stroke="currentColor" stroke-width="2.800"/>'),
  gTime: ic('<circle cx="12" cy="13" r="9" fill="#fff" stroke="#1c9cea" stroke-width="3"/><path d="M12 8V13L15 15M9 1.500H15" stroke="#1c9cea" stroke-width="2.600" fill="none" stroke-linecap="round"/>'), gPerfect: ic('<circle cx="12" cy="12" r="10" fill="#ff4b5f"/><circle cx="12" cy="12" r="6.500" fill="#fff"/><circle cx="12" cy="12" r="3.300" fill="#ff4b5f"/>'),
  gCombo: ic('<path d="M12 1C14 7 20 9 19.500 15 19 20 15.500 23 12 23S4.500 20 4.500 14.500C4.500 11 7 10 8 6 11 8 12 5 12 1Z" fill="#ff8a1f"/><path d="M12 11C13 14 16 15 15.500 18 15 20.500 13.500 21.500 12 21.500S8.500 20.500 8.500 17.500 11 14 12 11Z" fill="#ffd23f"/>'), gHint: ic('<path d="M12 1.500A7.500 7.500 0 0 1 16 15.500V18H8V15.500A7.500 7.500 0 0 1 12 1.500Z" fill="#ffd23f"/><rect x="8.500" y="19" width="7" height="3.500" rx="1.500" fill="#8492ab"/>'),
  warn: ic('<path d="M12 1.500 23.500 22H.500Z" fill="#ffc928" stroke="#b81c38" stroke-width="1.500" stroke-linejoin="round"/><path d="M12 8V14.500" stroke="#b81c38" stroke-width="2.800" stroke-linecap="round"/><circle cx="12" cy="18.500" r="1.700" fill="#b81c38"/>'),
  boat: ic('<path d="M11 1V14H3Q5 5 11 1Z" fill="#fff" stroke="#8492ab"/><path d="M13 3Q20 8 21 14H13Z" fill="#ff8a3c"/><path d="M1 16H23Q21 22 17 22H7Q3 22 1 16Z" fill="#e6394a"/>'), plane: ic('<path d="M10 2H13L17 10H21Q23.500 10 23.500 12T21 14H17L13 22H10L12 14H6L4 17H1.500L3 12 1.500 7H4L6 10H12Z" fill="#ff8a3c" stroke="#b85a14"/>'),
  pencil: ic('<path d="M3 21 4.500 15.500 16 4 20 8 8.500 19.500Z" fill="#ffc928" stroke="#8a5a34" stroke-width="1.500"/><path d="M16 4 18 2 22 6 20 8Z" fill="#ff7f9c" stroke="#8a5a34" stroke-width="1.500"/>'), eye: ic('<path d="M1 12Q12-1 23 12 12 25 1 12Z" fill="#fff" stroke="currentColor" stroke-width="2.200"/><circle cx="12" cy="12" r="4" fill="currentColor"/>'), shut: ic('<path d="M2 10Q12 20 22 10M5 14 3 17M12 16V20M19 14 21 17" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>'),
  flame: ic('<path d="M12 1C14 7 20 9 19.500 15 19 20 15.500 23 12 23S4.500 20 4.500 14.500C4.500 11 7 10 8 6 11 8 12 5 12 1Z" fill="#e8252f"/><path d="M12 10C13.500 14 16.500 15 16 18 15.500 21 13.500 22 12 22S8 21 8 17.500 11 14 12 10Z" fill="#ffb21f"/>'), gold: ic('<path d="M12 1C7 1 3.500 4.800 3.500 9.500 3.500 15 12 23 12 23S20.500 15 20.500 9.500C20.500 4.800 17 1 12 1Z" fill="#ffc928" stroke="#a86c00" stroke-width="1.500"/><circle cx="12" cy="9.500" r="4.500" fill="#fff6c2"/>'),
  shirt: '<svg class="item" viewBox="34 118 132 106">' + '<path d="M72 150Q60 158 56 170M128 150Q140 158 144 170" stroke="#ff5a1f" stroke-width="22" stroke-linecap="round"/><path d="M66 152Q66 135 84 134H116Q134 135 134 152L136 210Q100 220 64 210Z" fill="#ff5a1f"/></svg>',
  face: ic('<circle cx="12" cy="12" r="10" fill="#ffd08a"/><circle cx="8.500" cy="10.500" r="1.600"/><circle cx="15.500" cy="10.500" r="1.600"/><path d="M8 15Q12 18.500 16 15" fill="none" stroke="#1c1c28" stroke-width="2" stroke-linecap="round"/>'),
};
/* ---------- Small shared pieces ---------- */
const coinTag = n => `<span class="coins">${ICON.coin}<b>${n}</b></span>`;
function badge() { if (!S) return; $$('.mycoins').forEach(e => e.innerHTML = coinTag(S.coins)); const n = S ? passClaims() : 0, b = $('#nav [data-tab=rewards]'); if (b) b.classList.toggle('dot', n > 0); const a = $('#nav [data-tab=admin]') || $('#nav [data-tab=more]'); if (a) a.classList.toggle('dot', isAdmin && Rescue.open.length > 0); }
const passClaims = () => Object.keys(S.passes).reduce((n, id) => n + claimable(id).length, 0);
const claimable = id => { if (Live.off(id)) return []; const l = passLevel(id), o = []; for (let i = 0; i < l; i++) if (!S.passes[id].got[i]) o.push(i); return o; };
// A password box with a button that shows what was typed.
const pwField = (id, label, auto) => `<label for="${id}">${esc(t(label))}</label><div class="pw"><input id="${id}" class="field" type="password" dir="ltr" maxlength="128" autocomplete="${auto}" autocapitalize="off" spellcheck="false"><button type="button" class="peek" data-peek="${id}" aria-pressed="false" aria-label="${esc(t('pwShow'))}">${ICON.shut}</button></div>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-peek]'); if (!b) return; const i = $('#' + b.dataset.peek), on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.innerHTML = on ? ICON.eye : ICON.shut; b.setAttribute('aria-pressed', on); i.focus({ preventScroll: true }); });
const errLine = '<p class="err" role="alert"></p>';
// Errors about a name or a secret word are shown right under that box, and the box turns red, so it is clear which one to change.
const errFor = id => `<p class="err" data-for="${id}" role="alert"></p>`, ERR_BOX = { uShort: '#uname,#rname', uBad: '#uname,#rname', swNone: '#sword', swBad: '#sword' };
const noErr = f => { $$('.err', f).forEach(e => { e.textContent = ''; }); $$('[aria-invalid]', f).forEach(i => i.removeAttribute('aria-invalid')); };
function showErr(f, bad) {
  noErr(f); const i = ERR_BOX[bad] && $(ERR_BOX[bad], f), err = i && $(`.err[data-for="${i.id}"]`, f) || $('.err:not([data-for])', f) || $('.err', f); err.textContent = t(bad);
  if (i) { i.setAttribute('aria-invalid', 'true'); i.focus({ preventScroll: true }); i.scrollIntoView({ block: 'center' }); } else err.scrollIntoView({ block: 'nearest' }); Sound.play('wrong');
}
const nameField = (id, v) => `<label for="${id}">${esc(t('username'))}</label><input id="${id}" class="field" dir="auto" maxlength="${NAME_MAX}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(v)}">${errFor(id)}`;
let toasts = Promise.resolve();
let waiting = 0; // when many things are won at once, only the first few are announced
function toast(icon, text, ms = 1900) { if (waiting > 4) return; waiting++; toasts = toasts.then(async () => { const d = document.createElement('div'); d.className = 'toast'; d.dir = 'auto'; d.setAttribute('role', 'status'); d.innerHTML = icon + `<span>${esc(text)}</span>`; $('#toasts').append(d); Sound.play('claim'); await new Promise(r => setTimeout(r, ms)); waiting--; d.classList.add('bye'); setTimeout(() => d.remove(), 350); }); }
// With act, the last button runs it first: the box stays open and shows the error when act returns one.
let acting = false;
function ask(html, btns, setup, act) {
  return new Promise(ok => {
    const m = $('#modal'), was = document.activeElement; m.innerHTML = `<div class="box" role="dialog" aria-modal="true" data-ui>${html}<div class="acts">${btns.map(([l, c], i) => `<button class="btn ${c}" data-b="${i}">${esc(l)}</button>`).join('')}</div></div>`; applyDir(); m.classList.add('open'); Sound.play('pop');
    const end = v => { m.classList.remove('open'); m.onclick = m.onpointerdown = m.onkeydown = null; removeEventListener('keydown', key); was?.focus?.({ preventScroll: true }); ok(v); }, key = e => { if (e.key === 'Escape' && !acting) end(btns.length > 1 ? 0 : btns[0][2]); };
    let beside = false; addEventListener('keydown', key); m.onpointerdown = e => { beside = e.target === m; }; m.onclick = async e => {
      if (e.target === m) { if (beside && !acting) { Sound.play('off'); end(btns.length > 1 ? 0 : btns[0][2]); } return; } // a click next to the box closes it
      const b = e.target.closest('[data-b]'); if (!b || acting) return; const v = btns[b.dataset.b][2]; if (!v || !act) return end(v);
      acting = true; b.disabled = true; b.textContent = t('checking'); noErr(m); let bad; try { bad = await act(); } catch (x) { bad = authErr(x); } acting = false; b.disabled = false; b.textContent = btns[b.dataset.b][0];
      if (bad) showErr(m, bad); else end(v);
    };
    m.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing && e.target.matches('input')) { e.preventDefault(); $$('[data-b]', m).pop().click(); } }; setup && setup(m); if (!setup) $('.btn', m)?.focus({ preventScroll: true });
  });
}
function confetti() { if (!animOn()) return; const c = $('#confetti'); c.innerHTML = Array.from({ length: 70 }, () => `<i style="left:${rnd(100)}%;background:${pick(['#ff5a1f', '#ffc928', '#2fb457', '#1c9cea', '#7a4fe0', '#f06bb0'])};--x:${rnd(200) - 100}px;--r:${rnd(900)}deg;animation-delay:${rnd(500)}ms;animation-duration:${1700 + rnd(1300)}ms"></i>`).join(''); setTimeout(() => c.innerHTML = '', 3600); }
function applySettings() {
  const s = S ? S.set : { dark: false, anim: animOn() }, dark = Start.night(s);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'; document.body.classList.toggle('still', !s.anim); $('meta[name=theme-color]').content = Start.playing ? dark ? '#5a1c06' : '#ff6a12' : dark ? '#1470b8' : '#3ad3d0';
}
// With the automatic dark mode on, the look changes at 6 o'clock while the app is open, and when it is opened again.
function dayTime() { if (!S || !S.set.auto || (document.documentElement.dataset.theme === 'dark') === Start.night(S.set)) return; applySettings(); Paint.dirty = true; if (tabNow === 'settings' && !$('#modal.open')) { const y = $('#pbody').scrollTop; open('settings'); Place.at(y); } }
setInterval(dayTime, 15000); document.addEventListener('visibilitychange', () => document.hidden || dayTime());
const langOptions = sel => APP_LANGS.map(c => [c, LANGS[c].own]).sort((a, b) => langName(a[0]).localeCompare(langName(b[0]), uiLang())).map(([c, o]) => `<option value="${c}" ${c === sel ? 'selected' : ''}>${esc(o)}${langName(c) !== o ? ' · ' + esc(langName(c)) : ''}</option>`).join('');

/* ---------- Character editor (used for sign-up and from the profile) ---------- */
const EDIT_TABS = ['face', 'clothes', 'extra', 'titles'];
// The sections of each tab: [heading, slot].
const SECTIONS = { face: [['hair', 'hair'], ['face', 'face'], ['skin', 'skin'], ['faceAcc', 'worn']], clothes: [['shirt', 'shirt'], ['pants', 'pants'], ['shoes', 'shoes']], extra: [['pets', 'extra'], ['backs', 'back'], ['necks', 'neck'], ['emotes', 'emote'], ['idles', 'idle']], titles: [['titles', 'title'], ['scene', 'scene']] };
// An item that comes in several colors has one tile, with a row of the unlocked colors below the strip. The strip with hats and glasses can have two such rows.
const DYED = { worn: ['glasses', 'hat'] }, dyeSlots = k => ['skin', 'hair', 'face', 'title', 'emote', 'idle'].includes(k) ? [] : DYED[k] || [k];
const swatch = id => { const { p, a, b } = cut(id), T = themeOf(cut(id).s) || PASS[propOf(cut(id).s)?.pass]; return `<i class="sw dye" style="background:${p === 'gold' ? 'linear-gradient(135deg,#fff6c2,#f2b90f 45%,#a86c00)' : T ? `linear-gradient(135deg,#${T.bg[0]} 50%,#${T.bg[1]} 50%)` : `linear-gradient(135deg,#${a} 62%,#${b} 62%)`}"></i>`; };
// A character that can be turned around: with the round arrow.
const model = (av, cls = 'idle') => avatar(av, { cls, rig: 1 }) + `<button type="button" class="turner" title="${esc(t('turnMe'))}" aria-label="${esc(t('turnMe'))}">${ICON.turn}</button>`;
const rClass = id => 'r-' + rarity(id);
// The colors for hair, in the order they are shown. A color of one's own from an earlier version stays at the end of the row.
const HAIR_ROW = [12, 0, 1, 2, 13, 14, 5, 15, 3, 4, 7, 6, 16, 9, 17, 11, 18, 8, 19, 10];
function hairRow(now) {
  const c = hairHex(now), i = HAIRS.indexOf(c);
  return `<div class="strip dyes" data-s="hairC">${[...HAIR_ROW, ...(i < 0 ? [c] : [])].map(v => `<button type="button" class="r-basic ${(i < 0 ? c : i) === v ? 'on' : ''}" data-k="hairC" data-v="${v}" aria-label="${esc(t('hair'))}, ${esc(t('color'))} #${hairHex(v)}"><i class="sw dye" style="background:#${hairHex(v)}"></i></button>`).join('')}</div>`;
}
// Changes `el` inside the scrolling `box` without moving the page: when `el` gets shorter, just enough empty room stays below it.
function steady(box, el, change) {
  const y = box ? box.scrollTop : 0; change(); if (!box) return; el.style.minHeight = '';
  const gap = Math.ceil(y - (box.scrollHeight - box.clientHeight)); if (gap > 0) el.style.minHeight = el.offsetHeight + gap + 'px'; if (box.scrollTop !== y) box.scrollTop = y;
}
// Above the idle animations: how many are on, and whether they wait for a quiet minute or never stop.
const alwaysRow = () => `<label class="srow"><span>${esc(t('idAlways'))}<small>${esc(t('idAlwaysT'))}</small></span><input type="checkbox" role="switch" data-always ${S.set.idle ? 'checked' : ''}><i></i></label>`;
const idleHead = (av, all) => `<p class="note idnote">${esc(t('idPick', { n: Idles.MAX }))} <b dir="ltr">${Idles.of(av).length}/${Idles.MAX}</b></p>${S && !all ? `<div class="card-s idall">${alwaysRow()}</div>` : ''}`;
// all: the list of everything there is, for characters that don't belong to a player (js/npcs.js). They have no titles or scenes.
// as: runs something as another player, for admins who change their character (js/players.js).
function editor(root, av, start = 'face', all = null, as = null) {
  const mine = S && !all && !as, run = f => as ? as(f) : f(), bar = !!(S || all), tabs = EDIT_TABS.filter(k => !all || k !== 'titles'); Find.q.editor = ''; Find.by.editor = all ? 'def' : S && S.set.sort || 'new';
  let shown = {}, tab = start; const order = l => Find.by.editor === 'def' ? [...l] : sorted(l, Find.by.editor); const icon = { face: ICON.face, clothes: ICON.shirt, extra: itemArt('extra:cat:plain:ff8a3c:ffffff'), titles: ICON.trophy };
  root.innerHTML = `<div class="ed"><div class="edview"></div><div class="edtabs">${tabs.map(k => `<button type="button" data-slot="${k}">${icon[k]}<span>${esc(t(k))}</span></button>`).join('')}</div>${bar ? Find.bar('editor', [all ? 'def' : 'new', 'az', 'za', 'high', 'low']) : ''}<div class="edopts"></div></div>`;
  let dance = ''; // a picked victory emote or idle animation keeps going until another button is pressed
  const view = () => { const v = $('.edview', root), sc = av.scene ? `<svg class="bg" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice">${drawScene(av.scene)}</svg>` : ''; const old = $('.rig', v), was = old && Rig.state(old); v.innerHTML = sc + model(av, dance || 'idle') + (av.title ? itemArt(av.title) : ''); if (was) Rig.follow($('.rig', v), was); look(); };
  const opts = () => steady(root.closest('.popup,.box'), $('.edopts', root), fill), fill = () => {
    const q = Find.text('editor'), fit = l => q ? l.filter(i => Find.hit(i, q)) : l; // a search goes through all tabs
    $$('.edtabs button', root).forEach(b => b.classList.toggle('on', !q && b.dataset.slot === tab)); const o = $('.edopts', root), was = Object.fromEntries($$('.strip', o).map(x => [x.dataset.s, x.scrollLeft]));
    const b = (k, v, on, inner, cls = 'r-basic') => `<button type="button" class="${cls} ${on ? 'on' : ''}" data-k="${k}" data-v="${esc(v)}">${inner}</button>`, item = (k, i, on, art = i) => `<button type="button" class="${rClass(i)} ${on ? 'on' : ''}" data-k="${k}" data-v="${esc(i)}" title="${esc(itemName(i))} · ${esc(t(RNAME[rarity(i)]))}">${itemArt(art)}</button>`;
    const head = x => avatar({ ...av, hat: '', glasses: '', extra: '', back: '', neck: '', hair: 0, ...x }, { view: 'head' }), won = (...ks) => all ? all.filter(i => ks.includes(slotOf(i)) && !FREE_IDS.has(i)) : S ? Object.keys(S.owned).filter(i => ks.includes(slotOf(i))) : [];
    const none = `<svg class="item" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="#9aa6bb" stroke-width="2.500"/><path d="M6.500 17.500 17.500 6.500" stroke="#9aa6bb" stroke-width="2.500"/></svg>`;
    // Of everything there is, a row shows a part at first: what is on, then the next ones.
    const cutOff = (k, l, on, n) => { if (!all) return l; const top = l.filter(on), rest = l.filter(i => !on(i)), m = shown[k] ||= n; left[k] = Math.max(0, rest.length - m); return [...top, ...rest.slice(0, m)]; }, left = {};
    const list = (k, h) => {
      const looks = !q || Find.word(q, t(h)); if (!looks && (k === 'skin' || k === 'hair')) return '';
      if (k === 'skin') return SKINS.map((c, i) => b(k, i, av.skin === i, `<i class="sw" style="background:#${c}"></i>`)).join('');
      if (k === 'hair') return START_HAIR.map(i => b(k, i, av.hair === i, head({ hair: i }))).join('');
      if (k === 'face') return (!looks ? [] : all ? [...Array(FACES).keys()] : START_FACES).map(i => b(k, i, !av.look && av.face === i, head({ face: i, look: '' }))).join('') + order(fit(won('look'))).map(i => item('look', i, av.look === i)).join('');
      if (k === 'emote') return cutOff(k, order(fit([...STARTER.emote, ...won('emote')])), i => av.emote === i, 12).map(i => `<button type="button" class="${rClass(i)} ${av.emote === i ? 'on' : ''}" data-k="emote" data-v="${esc(i)}" title="${esc(itemName(i))} · ${esc(t(RNAME[rarity(i)]))}">${itemArt(i, { ...av, extra: '', back: '' })}<small>${esc(itemName(i))}</small></button>`).join('');
      if (k === 'idle') { const on = Idles.picked(av); return cutOff(k, order(fit([...STARTER.idle, ...won('idle')])).filter(i => av.extra || cut(i).s !== 'pet'), i => on.includes(cut(i).s), 12).map(i => { const yes = on.includes(cut(i).s); return `<button type="button" class="${rClass(i)} ${yes ? 'on' : ''}" aria-pressed="${yes}" data-k="idle" data-v="${esc(i)}" title="${esc(itemName(i))} · ${esc(t(RNAME[rarity(i)]))}">${itemArt(i, { ...av, extra: '', back: '' })}<small>${esc(itemName(i))}</small></button>`; }).join(''); }
      const slots = DYED[k] || [k], mine = won(...slots), start = STARTER[k === 'worn' ? 'face' : k] || []; if (!mine.length && !start.length) return q ? '' : `<p class="empty">${ICON.rewards}${esc(t('earnIt'))}</p>`;
      const free = slots.every(s => !av[s]), seen = new Set(), on = i => slots.find(s => av[s] && tileKey(av[s]) === tileKey(i)); // the tile shows the color that is worn, or else the newest one
      return (q || k === 'title' || TINT.has(k) || k === 'scene' ? '' : b(k, '', free, none)) + cutOff(k, order(fit([...start, ...mine])).filter(i => !seen.has(tileKey(i)) && seen.add(tileKey(i))), on, 30).map(i => item(k, i, on(i), on(i) ? av[on(i)] : i)).join('');
    };
    o.innerHTML = (q ? tabs.flatMap(k => SECTIONS[k]) : SECTIONS[tab]).map(([h, k]) => [h, k, list(k, h)]).filter(([, , l]) => l).map(([h, k, l]) => `<h4 data-ui>${esc(t(h))}</h4>${k === 'idle' && !q ? idleHead(av, all) : ''}<div class="strip ${k}" data-s="${k}">${l}${left[k] ? `<button type="button" class="r-basic edmore" data-more="${k}"><b>+${left[k]}</b><small>${esc(t('more'))}</small></button>` : ''}</div>${k === 'hair' ? hairRow(av.hairC) : ''}${dyeSlots(k).map(s => { const l = av[s] ? all ? Npcs.colors(av[s]) : [...new Set([...colorsOf(av[s]), av[s]])] : []; return l.length > 1 || TINT.has(s) ? `<div class="strip dyes" data-s="${s}C">${l.map(i => `<button type="button" class="r-basic ${av[s] === i ? 'on' : ''}" data-k="${s}" data-dye="1" data-v="${esc(i)}" aria-label="${esc(t('color'))} #${cut(i).a}">${swatch(i)}</button>`).join('')}</div>` : ''; }).join('')}`).join('') || Find.none();
    $$('.strip', o).forEach(x => { if (was[x.dataset.s] != null) x.scrollLeft = was[x.dataset.s]; else { const on = $('.on', x); if (on) x.scrollLeft += View.rect(on).left - View.rect(x).left - (x.clientWidth - on.clientWidth) / 2; } }); applyDir(); placeBars();
    const quiet = $('[data-always]', o); if (quiet) quiet.onchange = () => { S.set.idle = quiet.checked; save(); Sound.play(quiet.checked ? 'pop' : 'off'); };
  };
  if (bar) Find.wire(root, 'editor', k => { if (k === 'by' && mine) { S.set.sort = Find.by.editor; save(); } shown = {}; $$('.strip', root).forEach(x => x.removeAttribute('data-s')); run(opts); });
  root.onclick = e => run(() => {
    const s = e.target.closest('[data-slot]'), v = e.target.closest('[data-v]'), m = e.target.closest('[data-more]'); if (m) { shown[m.dataset.more] += m.dataset.more === 'emote' || m.dataset.more === 'idle' ? 12 : 40; Sound.play('tap'); opts(); return; } if (s) { if (dance) { dance = ''; view(); } Find.reset(root, 'editor'); tab = s.dataset.slot; Sound.play('tap'); opts(); return; } if (!v) return;
    const k = v.dataset.k, x = v.dataset.v; Sound.play('pop');
    dance = ''; const put = (s, x) => { av[s] = x; opts(); };
    if (v.dataset.dye) put(k, x);
    else if (k === 'worn') { const s = x.split(':')[0]; if (!x) { av.hat = ''; put('glasses', ''); } else put(s, av[s] && tileKey(av[s]) === tileKey(x) ? '' : x); } // tap again to take it off
    else if (k === 'look' || k === 'face') { if (k === 'face') av.face = +x; put('look', k === 'look' ? x : ''); }
    else if (k === 'emote') { put(k, x); dance = emoteCls(av); view(); return; }
    else if (k === 'idle') { // tap again to take it off
      const n = cut(x).s, l = Idles.picked(av).filter(i => av.extra || i !== 'pet'); if (!l.includes(n) && l.length >= Idles.MAX) { Sound.play('off'); toast(ICON.cross, t('idFull', { n: Idles.MAX })); return; }
      const off = l.includes(n); av.idles = off ? l.filter(i => i !== n) : [...l, n]; dance = off ? '' : showCls(x, av); opts(); view(); return;
    }
    else if (['skin', 'hair', 'hairC'].includes(k)) put(k, x.length < 6 ? +x : x);
    else put(k, av[k] && x && tileKey(av[k]) === tileKey(x) ? av[k] : x);
    view(); $('.edview .av', root)?.classList.add('jump');
  });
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

// A pet that is tapped gets petted by its character, and then shows a heart for a moment.
document.addEventListener('click', e => petPal(e.target.closest?.('.mypet')));
function petPal(p, quiet) {
  const svg = p && p.ownerSVGElement, el = svg && (svg.closest('.m3') || svg); if (!el || el.petting || $('.love', el)) return; const r = p.getBBox(); el.petting = true; if (!quiet) Sound.play('tap');
  if (!Rig.pat(el, r) && animOn()) { svg.classList.add('pats'); setTimeout(() => svg.classList.remove('pats'), 1500); }
  setTimeout(() => { el.petting = false; if (el.isConnected) heart(el, r, quiet); }, animOn() ? 1150 : 0);
}
// Tapping someone in a profile makes them stumble: backwards seen from the front, forwards seen from behind.
document.addEventListener('click', e => { const el = e.target.closest?.('.hero .rig, .pinfo .model .rig, .try .rig'); if (el && e.target.closest('[data-j]') && !e.target.closest('.mypet')) Rig.stumble(el); });
function heart(svg, r, quiet) {
  if (svg.matches('.m3')) { const top = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); top.setAttribute('viewBox', '0 -30 200 320'); top.setAttribute('class', 'hearts'); svg.append(top); setTimeout(() => top.remove(), 3000); svg = top; } // above the hand that pets
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('transform', `translate(${r.x + r.width / 2} ${r.y - 13})`); g.innerHTML = `<path class="love" d="${EMBLEM.heart}" transform="scale(1.500)" fill="#ff3d6e" stroke="#fff" stroke-width="1.800" stroke-linejoin="round" paint-order="stroke"/>`.replace(' transform="scale(1.500)"', ''); g.setAttribute('transform', g.getAttribute('transform') + ' scale(1.5)');
  svg.append(g); svg.style.overflow = 'visible'; if (!quiet) Sound.play('pop'); setTimeout(() => g.remove(), 3000);
}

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
const guest = { name: '', email: '', pw: '', word: '', av: null };
const mailField = (id, v = '') => `<label for="${id}">${esc(t('email'))}</label><input id="${id}" class="field" type="email" dir="ltr" maxlength="254" autocomplete="username" autocapitalize="off" spellcheck="false" value="${esc(v)}">`;
// Without the password only an admin can help, see js/rescue.js, so every place that sets one says so.
const safeNote = () => `<p class="okay">${esc(t('pwSafe'))}</p>`;
const langField = () => `<label for="ulang">${esc(t('yourLang'))}</label><select id="ulang" class="field">${langOptions(guestLang)}</select>`;
// A page in the clouds: what is on it, its main button, what that does (it can give back the key of an error), and links under it.
function page(html, btn, run, links = []) {
  document.body.dataset.view = ''; $('#nav').classList.remove('up'); const sky = $('#sky'); sky.hidden = false; sky.classList.remove('gone');
  sky.innerHTML = `<div class="skybank">${cloudBank('sky', 420)}</div><div class="skybank b2">${cloudBank('sky2', 420)}</div><div class="seam">${cloudBank('seam', 420)}</div><form class="popup" data-ui novalidate><img src="icons/icon-192.png" alt="" width="64" height="64">${html}<div class="pdone">${btn ? `<button class="btn go wide" id="udone">${esc(t(btn))}</button>` : ''}${links.map(([k], i) => `<button type="button" class="link" data-link="${i}">${esc(t(k))}</button>`).join('')}</div></form>`;
  applyDir(); const f = $('.popup', sky); $$('[data-link]', f).forEach(b => b.onclick = () => { if (!acting) { Sound.play('tap'); links[b.dataset.link][1](); } });
  f.oninput = () => noErr(f);
  f.onsubmit = async e => {
    e.preventDefault(); if (acting || !btn) return; const b = $('#udone'); acting = true; b.disabled = true; b.textContent = t('checking'); let bad; try { bad = await run(); } catch (x) { bad = authErr(x); } acting = false; if (!bad || !b.isConnected) return;
    b.disabled = false; b.textContent = t(btn); showErr(f, bad);
  };
  if ($('#ulang')) $('#ulang').onchange = async e => { const v = e.target.value; try { await loadLang(v); guestLang = v; World.texts(); signup(); } catch { showErr(f, 'netErr'); } };
}
// Where someone without an account starts: email and password first, then the name and the character.
function signup() {
  if (!Cloud.on || Cloud.email) return creator();
  page(`<h1>${esc(t('create'))}</h1>${mailField('mail', guest.email)}${pwField('pass', 'password', 'new-password')}${errLine}${safeNote()}${langField()}`, 'cont', async () => {
    const email = cleanMail(guest.email), bad = mailProblem(email) || pwProblem(guest.pw); if (bad) return bad;
    await Cloud.create(email, cleanPw(guest.pw)); guest.pw = ''; creator();
  }, [['signin', signin], ['guestGo', askGuest]]);
  $('#pass').value = guest.pw; $('#mail').oninput = e => guest.email = e.target.value; $('#pass').oninput = e => guest.pw = e.target.value;
}
function creator() {
  guest.av ||= DEFAULT_AV();
  page(`<h1>${esc(t(Cloud.on ? 'chNew' : 'create'))}</h1>${nameField('uname', guest.name)}${Cloud.on ? Rescue.field() : ''}${errLine}${langField()}<div id="ued"></div>`, 'done', async () => {
    const name = cleanName(guest.name), bad = nameProblem(name) || Cloud.on && Rescue.problem(guest.word); if (bad) return bad; let tag = freeTag(name), word = 0;
    if (Cloud.on) { const far = await Cloud.pull(); if (far) return void await adopt(far); tag = await Cloud.claim(name, tag); word = await Rescue.keep(guest.word).then(() => 1, () => 0); } // if the word could not be saved, the player is asked again later
    S = newPlayer(name, tag, guestLang, guest.av); if (Cloud.on) S.uid = Cloud.tok.uid; if (word) S.word = 1; guest.name = guest.email = guest.word = ''; guest.av = null; store.set('jargon:cur', fullName(S)); S.tut = 1; save(); enter(true).then(() => Tour.start());
  }, Cloud.on ? [['signOut', () => { Cloud.forget(); signup(); }]] : [...(localNames().length ? [['have', signin]] : []), ['guestGo', askGuest]]);
  editor($('#ued'), guest.av); $('#uname').oninput = e => guest.name = e.target.value; if (Cloud.on) { $('#sword').value = guest.word; $('#sword').oninput = e => guest.word = e.target.value; }
}
// Opens the save of the account that just signed in. What this device has not sent yet is kept.
async function adopt(far) {
  const here = store.get(acctKey(fullName(far))), p = here && here.pid === far.pid && here.up > far.up ? here : { ...far, synced: far.up };
  S = upgrade({ ...p, uid: Cloud.tok.uid }); store.set(acctKey(fullName(S)), S); store.set('jargon:cur', fullName(S)); await loadLang(S.lang).catch(() => { }); enter(true);
}
// Opens the account that just signed in on this device.
async function into() {
  await Live.who().catch(() => { }); if (Live.banned) return banPage();
  let far; try { far = await Cloud.pull(); } catch (e) { Cloud.forget(); throw e; } far ? await adopt(far) : creator(); // no save yet: the character was never made
}
function signin() {
  const known = localNames();
  page(`<h1>${esc(t('signin'))}</h1>${known.map(n => `<button type="button" class="who" data-who="${esc(n)}">${avatar(store.get(acctKey(n)).av, { view: 'head' })}<b dir="ltr">${esc(n)}</b></button>`).join('')}${Cloud.on ? mailField('mail', guest.email) + pwField('pass', 'password', 'current-password') + errLine : ''}`, Cloud.on && 'signin', async () => {
    const email = cleanMail($('#mail').value), bad = mailProblem(email); if (bad) return bad; await Cloud.signIn(email, cleanPw($('#pass').value)); return into();
  }, [['emNew', signup], ...(Cloud.on ? [['forgot', () => Rescue.forgot()]] : [])]);
  if (Cloud.on) $('#mail').oninput = e => guest.email = e.target.value;
  $$('[data-who]').forEach(b => b.onclick = () => { if (acting) return; const n = b.dataset.who; S = upgrade(store.get(acctKey(n))); store.set('jargon:cur', n); enter(true).then(syncNow); });
}
// Gives an account that only lives on this device an email and password, and moves its save online.
async function makePassword() {
  const y = await ask(`<h2>${esc(t('pwMake'))}</h2><p><b dir="ltr">${esc(fullName(S))}</b><br>${esc(t('localNote'))}</p>${mailField('nmail')}${pwField('npass', 'password', 'new-password')}${safeNote()}${errLine}`, [[t('cancel'), 'ghost', 0], [t('save'), 'go', 1]], () => $('#nmail').focus(), async () => {
    const email = cleanMail($('#nmail').value), pw = $('#npass').value, bad = mailProblem(email) || pwProblem(pw); if (bad) return bad;
    if (Cloud.email !== email) await Cloud.create(email, cleanPw(pw)); // already made when an earlier try stopped halfway
    const old = acctKey(fullName(S)); S.tag = await Cloud.claim(S.name, S.tag); S.uid = Cloud.tok.uid;
    if (acctKey(fullName(S)) !== old) store.del(old); store.set('jargon:cur', fullName(S)); save(); await Cloud.push().catch(() => { });
  });
  if (y) remake();
}
// A player from before accounts who just got one goes through the same steps as a new one: name, character and tutorial. What they had is filled in, and nothing is lost.
function remake() {
  const av = { ...S.av }, ask4 = !S.word; let name = S.name; if (tabNow !== 'map') open('map');
  page(`<h1>${esc(t('chNew'))}</h1>${nameField('uname', name)}${ask4 ? Rescue.field() : ''}${errLine}<div id="ued"></div>`, 'done', async () => {
    const want = cleanName(name), old = acctKey(fullName(S)), word = ask4 && $('#sword').value, bad = want !== S.name && nameProblem(want) || ask4 && Rescue.problem(word); if (bad) return bad; if (want !== S.name) { await Cloud.rename(want); if (acctKey(fullName(S)) !== old) store.del(old); store.set('jargon:cur', fullName(S)); }
    if (ask4) await Rescue.keep(word).then(() => { S.word = 1; }, () => { }); S.av = av; S.made = S.tut = 1; save(); enter(true).then(() => Tour.start());
  });
  editor($('#ued'), av); $('#uname').oninput = e => name = e.target.value;
}
async function changePassword() {
  const y = await ask(`<h2>${esc(t('pwChange'))}</h2>${pwField('opass', 'pwOld', 'current-password')}${pwField('npass', 'pwNew', 'new-password')}${safeNote()}${errLine}`, [[t('cancel'), 'ghost', 0], [t('save'), 'go', 1]], () => $('#opass').focus(), async () => {
    const pw = $('#npass').value; return pwProblem(pw) || void await Cloud.password(cleanPw($('#opass').value), cleanPw(pw));
  });
  if (y) toast(ICON.tick, t('pwChange'));
}
// Asked when the password was changed on another device.
async function signInAgain() {
  const y = await ask(`<h2>${esc(t('signin'))}</h2>${mailField('amail', Cloud.email)}${pwField('apass', 'password', 'current-password')}${errLine}`, [[t('cancel'), 'ghost', 0], [t('signin'), 'go', 1]], () => $('#apass').focus(), async () => { await Cloud.again(cleanMail($('#amail').value), cleanPw($('#apass').value)); });
  if (y) syncNow();
}
async function enter(rise) {
  Live.role(); Admin.reset(); Social.reset(); Device.fit(); await loadLang(S.lang).catch(() => { }); applySettings(); World.texts(); nav(); badge(); World.mode = 'world'; World.cont = null; World.clouds('hide'); World.jump(World.frame());
  if (rise) { // the sky, the clouds under it and the map below them move up together
    const m = $('#map'), sky = $('#sky'); m.classList.add('low', 'now'); void m.offsetWidth; Sound.play('whoosh'); m.classList.remove('now', 'low'); sky.classList.add('gone'); await wait(1650);
  }
  $('#sky').hidden = true; $('#sky').innerHTML = ''; document.body.dataset.view = 'world'; $('#nav').classList.add('up'); Sound.play('pop'); checkAch(); World.challenge(); World.arrive();
}
async function boot() {
  Live.start(); View.measure(); applySettings(); await loadLang('en'); await loadLang(guestLang).catch(() => { guestLang = 'en'; }); World.build(); World.langButton();
  try { localStorage.removeItem('tilde-v1'); } catch { }
  const cur = store.get('jargon:cur');
  if (Cloud.email && Live.banned) { World.clouds('hide'); banPage(); return Start.done(); }
  S = cur ? upgrade(store.get(acctKey(cur))) : null; if (!S) {
    Live.sync();
    World.clouds('hide');
    if (Cloud.on && Cloud.email) { try { const far = await Cloud.pull(); if (far) { await adopt(far); return Start.done(); } } catch (e) { if (signedOut(e)) Cloud.forget(); } } // signed in, but the character was not finished here
    if (Rescue.mine) { signin(); Start.shown.then(() => Rescue.status()); } else signup(); return Start.done();
  }
  $('#sky').hidden = true; await enter(false); await resume(); Start.done(); syncNow(); setTimeout(() => Social.poll(), 1500); if (S.tut) Start.shown.then(() => Tour.start()); // closed before the tutorial was over
}
// Goes back to where the player was when the app was last closed: the part of the map, and the screen on top of it.
async function resume() {
  const { cont, tab } = Device.get(), l = S.learn && S.learn.lang;
  if (cont && l && PINS[l]?.[cont]) { await loadLang(l).catch(() => { }); World.resume(cont); }
  if (tab !== 'map' && ['profile', 'rewards', 'shop', 'settings', 'friends', 'board', ...(isAdmin ? ['admin', 'creator'] : [])].includes(tab)) open(tab);
}
let againAsked = false;
async function syncNow() {
  if (!S || S.guest || !Cloud.on || Lesson.on || acting) return;
  if (!Tour.on && !$('#modal.open') && $('#sky').hidden) { const me = S; if (await Live.sync() || S !== me || Lesson.on) return; }
  const free = () => !Lesson.on && !Tour.on && !$('#modal.open');
  if (!S.uid) { // an account made before cloud saves were switched on: offer an email and password, at most once a day
    if (free() && !(Date.now() - S.pwAsk < 864e5)) { S.pwAsk = Date.now(); save(); makePassword(); } return;
  }
  try {
    if (await Cloud.sync() && !Lesson.on) { upgrade(S); await loadLang(S.lang); applySettings(); World.texts(); nav(); badge(); if (tabNow !== 'map') open(tabNow); }
    Remind.sync().catch(() => { });
    if (S && S.uid && S.pwAsk && !S.made && free() && !acting && $('#sky').hidden) remake(); // got their account without these steps
    if (S && S.uid) { await Rescue.news().catch(() => { }); await Rescue.guard().catch(() => { }); if (S && S.uid && !S.word && !S.wordAsk && !S.tut && !Players.main && free() && !acting && $('#sky').hidden) Rescue.offer(); }
  } catch (e) { if (S && signedOut(e) && !againAsked && free()) { againAsked = true; signInAgain(); } }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (S && S.uid && Cloud.on && S.up !== S.synced) Cloud.push(true).catch(() => { }); } else syncNow(); });
addEventListener('online', syncNow);

/* ---------- Bottom buttons and panels ---------- */
let tabNow = 'map';
const TABNAME = PAGENAME; // the passes tab is still called rewards inside the code and in what devices remember
function nav() {
  $('#nav').innerHTML = Mode.tabs().map(k => `<button data-tab="${k}" class="${Mode.on(k) ? 'on' : ''}" aria-label="${esc(t(TABNAME[k] || k))}" ${Mode.on(k) ? 'aria-current="page"' : ''}>${ICON[k]}<span>${esc(t(TABNAME[k] || k))}</span></button>`).join(''); applyDir(); Admin.bar();
}
$('#nav').onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; const k = b.dataset.tab; if (k === 'more') return void Mode.more(); if (k === tabNow) { if (k === 'map' && World.mode === 'cont') World.toWorld(); if (k === 'rewards' && Mode.go && Mode.shelf) Mode.up(true); return; } Sound.play(k === 'map' ? 'down' : 'whoosh'); open(k); };
const PANELS = { quiz: panelQuiz, profile: panelProfile, rewards: panelRewards, shop: panelShop, settings: panelSettings, board: panelBoard, user: panelUser, friends: panelFriends, chat: panelChat, admin: b => panelAdmin(b), aduser: b => panelPlayer(b), creator: b => panelCreator(b) };
// Where a panel is scrolled to. Only the player's own scrolling changes it: when a tap makes the page shorter, room stays below so that nothing jumps.
const Place = {
  y: 0,
  at(y) { this.y = Math.max(0, y); this.fit(); },
  fit() {
    // Measured without scrollHeight, which also counts rows that are still popping in.
    const b = $('#pbody'), had = parseFloat(b.style.getPropertyValue('--hold')) || 0, end = Math.max(0, ...[...b.children].map(e => e.offsetTop + e.offsetHeight)) + parseFloat(getComputedStyle(b).paddingBottom) - had, gap = this.y > 0 ? Math.max(0, Math.ceil(this.y + b.clientHeight - end)) : 0;
    if (gap !== had) b.style.setProperty('--hold', gap + 'px'); if (Math.abs(b.scrollTop - this.y) > 1) b.scrollTop = this.y;
  },
  start() {
    const b = $('#pbody'); b.addEventListener('scroll', () => { this.y = Math.max(0, b.scrollTop); }, { passive: true });
    new MutationObserver(() => { if (this.y > 0) this.fit(); }).observe(b, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] });
  },
};
Place.start();
// Panels are sheets that rise from below. The map stays where it is behind them.
function open(k) {
  const same = k === tabNow; if (!same) k === 'map' ? World.mode === 'world' && World.arrive() : World.leave(); if (!same) Find.clear(); tabNow = k; Device.set({ tab: { user: 'board', chat: 'friends', aduser: 'admin' }[k] || k }); document.body.dataset.tab = k; $$('#nav [data-tab]').forEach(b => { const on = Mode.on(b.dataset.tab); b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  const p = $('#panel'), b = $('#pbody'); document.body.classList.toggle('panel-open', k !== 'map'); if (k === 'map') { p.classList.remove('open'); Mode.bar(); return World.challenge(); }
  if (!same && k === 'rewards') { passTab = 'owned'; passView = passNow(); Mode.shelf = Mode.pass = null; }
  const rows = same ? ['.mlangs', '.tiers', '.passes'].map(q => [q, $(q, b)?.scrollLeft]) : [], shown = same ? $$('details', b).map(d => d.open) : [], y = same ? Place.y : 0; if (!same) Place.at(0);
  PANELS[k](b); Mode.split(k, b); Mode.bar(); applyDir(); for (const [q, x] of rows) if (x != null && $(q, b)) $(q, b).scrollLeft = x; $$('details', b).forEach((d, i) => { if (shown[i]) d.open = true; }); Place.at(y); p.classList.toggle('sky', k !== 'settings'); if (!same) { p.classList.remove('open'); void p.offsetWidth; } p.classList.add('open');
}
const RNAME = { basic: 'rBasic', common: 'rCommon', uncommon: 'rUncommon', cool: 'rCool', awesome: 'rAwesome', limited: 'rLimited' };
const rTag = id => `<span class="rtag ${rClass(id)}">${esc(t(RNAME[rarity(id)]))}</span>`;
// On the long pages where coins are spent, the coins stay in sight while the page scrolls.
const headRow = k => { const coins = c => `<span class="mycoins ${c}">${coinTag(S.coins)}</span>`, keep = k === 'shop' || k === 'rewards'; return `${keep ? coins('follow') : ''}<header class="phead"><h1>${esc(t(TABNAME[k] || k))}</h1>${keep ? '' : coins('')}</header>`; };

let achTab = 'pathways', langView = null, userView = null, wordsOpen = false;
const sceneBg = av => av.scene ? `<svg class="bg" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice">${drawScene(av.scene)}</svg>` : '';
const statRow = (xp, levels, words, streak) => `<div class="stats"><div><b>${xp.toLocaleString()}</b>XP</div><div><b>${levels.toLocaleString()}</b>${esc(t('levels'))}</div><div><b>${words.toLocaleString()}</b>${esc(t('words'))}</div><div><b>${streak}</b>${esc(t('streak'))}</div></div>`;
const langTabs = (list, on) => `<div class="mlangs" role="tablist">${list.map(l => `<button role="tab" data-ml="${l}" aria-selected="${l === on}">${esc(langName(l))}</button>`).join('')}</div>`;
// What an achievement takes is only told to players who have earned it, in any language.
const knows = a => !!S.ach[a.id] || Object.values(S.prog).some(p => p.ach?.[a.id]);
// The achievement list. `has` tells if one is earned; `count` gives the progress, which only the player's own profile has.
function achBlock(b, lang, has, count) {
  const list = () => {
    $('.achs', b).innerHTML = `<p class="sub">${esc(t('achSecret'))}</p>` + ACH.filter(a => a.g === achTab).map(a => { const d = has(a), open = knows(a), v = count ? Math.min(count(a), a.n) : 0; return `<div class="ach ${d ? 'done' : ''}"><span class="medal">${d ? ICON.trophy : ICON.lock}</span><div><b>${esc(nick(a))}</b>${open ? `<small>${esc(a.text())}</small>` : ''}${count && open ? `<div class="bar"><i style="width:${d ? 100 : 100 * v / a.n}%"></i></div>` : ''}</div>${a.prize ? `<span class="prize" title="${esc(t('prize'))}">${ICON.coin}<b>${a.prize.coins}</b></span>` : ''}<em>${d || !count || !open ? '' : `${v.toLocaleString()}/${a.n.toLocaleString()}`}</em></div>`; }).join('');
    $$('[data-ach]', b).forEach(x => x.setAttribute('aria-selected', x.dataset.ach === achTab)); $('.achof', b).textContent = achTab === 'other' || !lang ? '' : langName(lang);
  };
  $('.achwrap', b).innerHTML = `<div class="ptitle"><h2>${esc(t('achievements'))} <small class="achof"></small></h2><b>${ACH.filter(has).length}/${ACH.length}</b></div><div class="tabs" role="tablist">${['pathways', 'challenges', 'other'].map(g => `<button role="tab" data-ach="${g}">${esc(t(g))}</button>`).join('')}</div><div class="achs"></div>`;
  list(); $$('[data-ach]', b).forEach(x => x.onclick = () => { achTab = x.dataset.ach; Sound.play('tap'); list(); });
}
function panelProfile(b) {
  if (!$('.wordbox', b)) wordsOpen = false;
  const live = S.streak.day >= dayNo() - 1 ? S.streak.n : 0, mine = Object.keys(S.prog).filter(l => S.prog[l].n).sort((x, y) => S.prog[y].n - S.prog[x].n);
  if (!mine.includes(langView)) langView = S.learn && mine.includes(S.learn.lang) ? S.learn.lang : mine[0] || null;
  b.innerHTML = `${headRow('profile').replace('<span class="mycoins ">', `<button class="btn" id="pfriends">${ICON.friends}${esc(t('friends'))}<i class="count" hidden></i></button><span class="mycoins ">`)}<div class="hero">${sceneBg(S.av)}${model(S.av)}</div><div class="who-am"><div><h2 dir="ltr">${staffMark(S.uid)}${esc(S.name)} <small>#${esc(S.tag)}</small>${S.guest || Players.main ? '' : `<button class="mini" id="pname" aria-label="${esc(t('rename'))}" title="${esc(t('rename'))}">${ICON.pencil}</button>`}</h2>${itemArt(S.av.title || STARTER.title[0])}</div><button class="btn go" id="pedit">${esc(t('edit'))}</button></div>${S.guest ? `<p class="note guestnote">${ICON.warn}<span>${esc(t('guestOn'))}</span></p>` : ''}
${statRow(S.xp, S.st.levels, val.words(), live)}
<div class="ptitle"><h2>${esc(t('learned'))}</h2></div>${mine.length ? `<p class="sub">${esc(t('learning'))}</p>${langTabs(mine, langView)}<div class="card-s wordbox"></div>` : `<div class="card-s"><p class="empty">${ICON.map}${esc(t('noWords'))}</p></div>`}<div class="achwrap"></div>`;
  const words = async () => {
    const l = langView, box = $('.wordbox', b); if (!l || !box) return; if (!DATA[l]) { box.innerHTML = ''; try { await loadLang(l); } catch { return; } if (langView !== l || !box.isConnected) return; }
    const p = progOf(l), T = DATA[l], N = DATA[S.lang], there = w => T.w[w] && N.w[w], know = Object.keys(p.w).map(Number).filter(there), all = Math.max(know.length, Levels.ids('w').filter(there).length), bad = Object.keys(p.x).map(Number).filter(there).sort((x, y) => p.x[y] - p.x[x]), full = know.filter(w => mastered(p, w)), chip = (w, c = '') => `<span class="wchip ${c}">${tx(T.w[w], l)}${l === S.lang ? '' : `<small dir="auto">${esc(N.w[w])}</small>`}</span>`;
    const part = (h, n, body) => `<h3>${esc(t(h))} <small>${n}</small></h3>${body}`;
    box.innerHTML = `<button class="lbar" aria-expanded="${wordsOpen}"><b>${esc(t('words'))}</b><div class="bar"><i style="width:${100 * know.length / all}%"></i></div><b dir="ltr">${know.length}/${all}</b><i class="arr"></i></button><div class="wlist" ${wordsOpen ? '' : 'hidden'}>${bad.length ? part('struggled', bad.length, `<div class="wchips">${bad.map(w => chip(w, 'bad')).join('')}</div>`) : ''}${full.length ? part('mastered', full.length, `<div class="wchips">${full.map(w => chip(w, 'full')).join('')}</div>`) : ''}${part('learnedN', know.length - full.length, `<div class="wchips">${know.filter(w => !full.includes(w)).map(w => chip(w)).join('')}</div>`)}</div>`;
    $('.lbar', box).onclick = e => { wordsOpen = !wordsOpen; Sound.play(wordsOpen ? 'pop' : 'off'); e.currentTarget.setAttribute('aria-expanded', wordsOpen); $('.wlist', box).hidden = !wordsOpen; };
  }, ach = () => achBlock(b, langView, a => !!achDone(a, langView), a => a.get(a.g === 'other' ? null : langView ? progOf(langView) : NO_LANG));
  words(); ach(); $$('[data-ml]', b).forEach(x => x.onclick = () => { langView = x.dataset.ml; wordsOpen = false; Sound.play('tap'); $$('[data-ml]', b).forEach(y => y.setAttribute('aria-selected', y === x)); words(); ach(); }); $('#pedit').onclick = () => edit(); if ($('#pname')) $('#pname').onclick = rename; $('#pfriends').onclick = () => { Sound.play('whoosh'); open('friends'); }; Social.dots();
}
// A new name keeps the number when that is still free, and moves the save to the new name.
async function rename() {
  if (Players.shut('name')) return;
  let want = ''; const online = S.uid && Cloud.on, old = acctKey(fullName(S)), y = await ask(`<h2>${esc(t('rename'))}</h2>${nameField('rname', S.name)}`, [[t('cancel'), 'ghost', 0], [t('save'), 'go', 1]], m => {
    const i = $('#rname'), ok = $('[data-b="1"]', m), see = () => { want = cleanName(i.value); const bad = want !== S.name && nameProblem(want); $('.err', m).textContent = bad && want ? t(bad) : ''; ok.disabled = !!bad || want === S.name; }; i.oninput = see; see(); i.focus(); i.select();
  }, online && (async () => { await Cloud.rename(want); }));
  if (!y) return;
  if (!online) { const same = want.toLowerCase() === S.name.toLowerCase(); if (!same && localNames().some(n => n.toLowerCase() === (want + '#' + S.tag).toLowerCase())) S.tag = freeTag(want); S.name = want; }
  if (acctKey(fullName(S)) !== old) store.del(old); store.set('jargon:cur', fullName(S)); save(); Sound.play('claim'); if (tabNow === 'profile') open('profile');
}

/* ---------- Leaderboards ---------- */
const board = { lang: 'all', by: 'words', who: 'all', at: 0 }, BNAME = { words: 'bWords', levels: 'bLevels', coins: 'bCoins', endless: 'bRun' }, blank = `<svg class="av" viewBox="36 -6 128 146" aria-hidden="true"><rect x="51" y="40" width="98" height="94" rx="44" fill="#9aa6bb"/><path d="M50 190Q50 138 100 138T150 190Z" fill="#9aa6bb"/></svg>`;
const unit = (k, n) => k === 'coins' ? `${ICON.coin}${n.toLocaleString()}` : k === 'endless' ? `${ICON.flame}${n.toLocaleString()}` : `${n.toLocaleString()}<small>${esc(t(k))}</small>`;
const scoreOf = u => (board.lang === 'all' ? u.all : u.langs[board.lang] || {})[board.by] || 0;
const ranked = l => l.filter(u => u && scoreOf(u) > 0).map(u => ({ u, n: scoreOf(u) })).sort((a, b) => b.n - a.n);
// The rows of the chosen leaderboard, each with its place. A player who is not among the best comes last, between the ones right above and below.
async function boardRows() {
  const place = l => l.map((x, i) => ({ ...x, at: i + 1 })), online = Cloud.on && S.uid, self = () => cleanPublic(publicSelf(S), Social.store.me);
  if (board.who === 'friends') {
    if (!Social.ready) { if (!await Social.load()) throw new Error('NET'); Social.ready = true; }
    return place(ranked([self(), ...(await Social.people(Social.friends)).filter(u => !Social.isMe(u))]));
  }
  if (!online) return place(ranked([...LocalSocial.all(), ...Bots.all]));
  const { lang, by } = board, l = (await Cloud.top(lang, by)).map(x => cleanPublic(x)).filter(Boolean), full = l.length >= Cloud.TOP, last = full ? Math.min(...l.map(scoreOf)) : 0;
  const best = place(ranked([...l, ...Bots.all.filter(u => scoreOf(u) >= last)])), me = self(), n = scoreOf(me); if (!full || !n || best.some(x => Social.isMe(x.u))) return best;
  const x = await Cloud.near(lang, by, n).catch(() => null); if (!x) return best; const has = new Set(best.map(r => r.u.id)), bots = Bots.all.filter(u => !has.has(u.id)), around = ranked([me, ...x.l.map(u => cleanPublic(u)).filter(u => u && !Social.isMe(u) && !has.has(u.id)), ...bots]);
  const i = around.findIndex(r => r.u === me), at = x.above + Bots.all.filter(u => scoreOf(u) > n).length + 1; return [...best, ...around.map((r, j) => ({ ...r, at: Math.max(best.length + 1, at + j - i) })).slice(Math.max(0, i - 3), i + 4)];
}
function panelBoard(b) {
  const langs = Object.keys(LANGS).sort((x, y) => langName(x).localeCompare(langName(y), uiLang()));
  b.innerHTML = `<header class="phead center"><h1>${esc(t('board'))}</h1></header><select class="field" id="blang" aria-label="${esc(t('pickLang'))}"><option value="all">${esc(t('allLangs'))}</option>${langs.map(l => `<option value="${l}" ${l === board.lang ? 'selected' : ''}>${esc(langName(l))}</option>`).join('')}</select>
<div class="bwho"><div role="tablist">${[['all', 'everyone'], ['friends', 'fOnly']].map(([k, n]) => `<button role="tab" data-who="${k}" aria-selected="${k === board.who}">${esc(t(n))}</button>`).join('')}</div><button id="bme">${ICON.spot}${esc(t('myPlace'))}</button></div>
<div class="bmetrics" role="tablist">${BOARDS.map(k => `<button role="tab" data-by="${k}" aria-selected="${k === board.by}">${esc(t(BNAME[k]))}</button>`).join('')}</div><div class="brows" aria-live="polite"></div>${Cloud.on ? '' : `<p class="note center">${esc(t('boardLocal'))}</p>`}`;
  const draw = async () => {
    const box = $('.brows', b), turn = ++board.at, none = (icon, k) => `<p class="empty">${icon}${esc(t(k))}</p>`; if (board.who === 'friends' && !Social.can) { box.classList.remove('wait'); box.innerHTML = none(ICON.friends, 'localNote'); return; } box.classList.add('wait'); let rows; try { rows = await boardRows(); } catch { if (turn === board.at) { box.classList.remove('wait'); box.innerHTML = `<p class="empty">${ICON.cross}${esc(t('netErr'))}</p>`; } return; } if (turn !== board.at || !box.isConnected) return; box.classList.remove('wait');
    box.innerHTML = rows.length ? rows.map(({ u, n, at }, i) => { const hid = S.hide[u.id], me = u.id === S.pid; return `${i && at > rows[i - 1].at + 1 ? '<p class="bgap" aria-hidden="true">⋮</p>' : ''}<div class="brow ${me ? 'me' : ''} ${hid ? 'hid' : ''}" style="--i:${Math.min(i, 12)}"><button class="bopen" data-u="${i}"><b class="rank n${at}">${at}</b><span class="bface">${hid ? blank : avatar(u.av, { view: 'head' })}</span><span class="bname">${hid ? `<b>${esc(t('hidden'))}</b>` : `<b dir="ltr">${staffMark(u.uid)}${esc(u.name)} <small>#${esc(u.tag)}</small></b>${itemArt(u.av.title)}`}</span><span class="bval">${hid ? '' : unit(board.by, n)}</span></button>${me ? '' : `<button class="mini" data-h="${i}" aria-label="${esc(t(hid ? 'showAgain' : 'hide'))}" title="${esc(t(hid ? 'showAgain' : 'hide'))}">${hid ? ICON.shut : ICON.eye}</button>`}</div>`; }).join('') : board.who === 'friends' && !Social.friends.length ? '' : none(ICON.trophy, 'nobody');
    if (board.who === 'friends' && !Social.friends.length) box.insertAdjacentHTML('beforeend', none(ICON.friends, 'fNone'));
    $$('[data-u]', box).forEach(x => x.onclick = () => { const u = rows[x.dataset.u].u; Social.viewed(u); viewUser(u, 'board'); }); $$('[data-h]', box).forEach(x => x.onclick = () => { hideUser(rows[x.dataset.h].u); draw(); });
  };
  // Scrolls to the player's own row and lights it up.
  $('#bme').onclick = () => {
    const row = $('.brow.me', b), box = $('#pbody'); if ($('.brows.wait', b)) return; if (!row) { Sound.play('off'); return toast(ICON.trophy, t('noPlace')); }
    const r = row.getBoundingClientRect(), v = box.getBoundingClientRect(); Sound.play('pop'); box.scrollTo({ top: box.scrollTop + (r.top + r.height / 2 - v.top - v.height / 2) / View.k, behavior: animOn() ? 'smooth' : 'auto' });
    row.classList.remove('here'); void row.offsetWidth; row.classList.add('here'); $('.bopen', row).focus({ preventScroll: true });
  };
  $$('[data-who]', b).forEach(x => x.onclick = () => { board.who = x.dataset.who; Sound.play('tap'); $$('[data-who]', b).forEach(y => y.setAttribute('aria-selected', y === x)); draw(); });
  $('#blang').onchange = e => { board.lang = e.target.value; Sound.play('tap'); draw(); }; $$('[data-by]', b).forEach(x => x.onclick = () => { board.by = x.dataset.by; Sound.play('tap'); $$('[data-by]', b).forEach(y => y.setAttribute('aria-selected', y === x)); draw(); }); draw();
}
function hideUser(u) { if (S.hide[u.id]) delete S.hide[u.id]; else S.hide[u.id] = 1; Sound.play(S.hide[u.id] ? 'off' : 'pop'); save(); }
// Someone else's profile, opened from a leaderboard. A hidden player's profile is blank until they are shown again.
function panelUser(b) {
  const u = userView, hid = S.hide[u.id], me = Social.isMe(u), btn = me ? '' : `${Social.can && u.uid ? linkBtn(u) + (Social.with(u.uid) === 'blocked' ? '' : `<button class="btn ghost" data-do="block" data-uid="${esc(u.uid)}">${esc(t('block'))}</button>`) : ''}<button class="btn ghost" id="uhide">${hid ? ICON.eye : ICON.shut}${esc(t(hid ? 'showAgain' : 'hide'))}</button>`;
  if (hid) b.innerHTML = `<header class="phead center"><h1>${esc(t('profile'))}</h1></header><div class="hero none">${blank.replace('36 -6 128 146', '0 -30 200 320')}</div><div class="who-am"><h2>${esc(t('hidden'))}</h2>${btn}</div>`;
  else {
    const mine = Object.keys(u.langs).sort((x, y) => u.langs[y].levels - u.langs[x].levels); let l = board.lang !== 'all' && u.langs[board.lang] ? board.lang : mine[0] || null;
    b.innerHTML = `<header class="phead center"><h1>${esc(t('profile'))}</h1></header><div class="hero">${sceneBg(u.av)}${model(u.av)}</div><div class="who-am"><div><h2 dir="ltr">${staffMark(u.uid)}${esc(u.name)} <small>#${esc(u.tag)}</small></h2>${itemArt(u.av.title)}</div><div class="acts"><button class="btn go" id="ucos">${esc(t('cosmetics'))}</button>${btn}</div></div>${u.bot ? `<p class="note card-s">${esc(t('botNote'))}</p>` : ''}${statRow(u.all.xp, u.all.levels, u.all.words, u.streak)}${mine.length ? `<div class="ptitle"><h2>${esc(t('learning'))}</h2></div>${langTabs(mine, l)}<div class="ustat"></div>` : ''}<div class="achwrap"></div>`;
    const draw = () => { const x = u.langs[l]; if (x) $('.ustat', b).innerHTML = `<div class="stats">${BOARDS.map(k => `<div><b>${x[k].toLocaleString()}</b>${esc(t(k === 'endless' ? 'bRun' : k))}</div>`).join('')}</div>`; achBlock(b, l, a => a.g === 'other' ? u.ach.includes(a.id) : !!x && x.ach.includes(a.id)); };
    draw(); $$('[data-ml]', b).forEach(x => x.onclick = () => { l = x.dataset.ml; Sound.play('tap'); $$('[data-ml]', b).forEach(y => y.setAttribute('aria-selected', y === x)); draw(); });
    const box = i => `<span class="${rClass(i)}" data-id="${i}" title="${esc(itemName(i))}">${itemArt(i, u.av)}</span>`, kinds = COS_KINDS;
    // Everything they wear and own, sorted by kind. What every player starts with is left out.
    $('#ucos').onclick = () => {
      Sound.play('tap'); const special = i => i && !FREE_IDS.has(i), worn = kinds.map(([k]) => u.av[k]).filter(special), own = u.own.filter(special), part = (h, l) => l.length ? `<section><h3>${esc(h)} <small>${l.length}</small></h3><div class="haul all">${l.map(box).join('')}</div></section>` : ''; Find.q.cos = ''; Find.by.cos = S.set.sort && S.set.sort !== 'new' ? S.set.sort : 'def';
      ask(`<div class="try">${sceneBg(u.av)}${model(u.av)}</div>${worn.length || own.length ? Find.bar('cos', ['def', 'az', 'za', 'high', 'low']) : ''}${part(t('wearing'), worn)}${kinds.map(([k, h]) => part(t(h), own.filter(i => slotOf(i) === k))).join('')}<div class="nohit" hidden>${Find.none()}</div>`, [[t('cont'), 'go', 1]], m => {
        const draw = () => { const q = Find.text('cos'); let n = 0; for (const s of $$('section', m)) { const c = Find.arrange($('.haul', s), Find.sort('cos'), e => !q || Find.hit(e.dataset.id, q), e => ({ name: itemName(e.dataset.id), rank: rankOf(e.dataset.id) })); s.hidden = !c; $('small', s).textContent = c; n += c; } $('.nohit', m).hidden = !q || !!n; }; if ($('.finder', m)) { Find.wire(m, 'cos', draw); draw(); }
        $('.box', m).classList.add('big'); $('.btn', m).focus({ preventScroll: true }); });
    };
  }
  Admin.onUser(b, u); if ($('#uhide')) $('#uhide').onclick = () => { hideUser(u); open('user'); };
  linkClicks(b, () => u, () => { if (tabNow === 'user' && userView === u) open('user'); });
  if (!Social.ready && Social.can) Social.load().then(ok => { Social.ready = ok; if (ok && tabNow === 'user' && userView === u) open('user'); }).catch(() => { });
}

async function edit(slot) {
  if (Players.shut('char')) return;
  const av = { ...S.av }, y = await ask('<div id="mded"></div>', [[t('cancel'), 'ghost', 0], [t('save'), 'go', 1]], m => { $('.box', m).classList.add('big'); editor($('#mded'), av, slot); });
  if (y) { S.av = av; S.st.char++; Sound.play('claim'); save(); checkAch(); if (tabNow !== 'map') open(tabNow); }
}

let passView = null, passTab = 'owned', passRow = null;
// The passes under a tab: the ones the player has with the active one first, five of a tier, or the five time limited ones for sale now.
function inTier(k) { return k === 'owned' ? Object.keys(S.passes).map(id => PASS[id]).filter(p => p && (Admin.on || !Live.off(p.id))).sort((a, b) => (b.id === passNow()) - (a.id === passNow()) || !!passDone(a.id) - !!passDone(b.id)) : k === 'limited' ? limitedNow().map(x => x.p) : PASSES.filter(p => p.tier === k && (Admin.on || !Live.off(p.id))); }
// The player dressed in everything from a time limited pass.
const passFace = p => (p.rewards.find(r => /^hat:[pt]-/.test(r.item)) || p.rewards.find(r => /^hat/.test(r.item))).item; // the picture on its card
const outfit = p => ({ ...S.av, neck: '', ...Object.fromEntries(p.rewards.filter(r => r.item && !r.item.startsWith('glasses:b-')).map(r => [slotOf(r.item), r.item])) });
// The passes that a search finds, by their name or by something in them, from all tabs. Those with the name come first.
const passHit = (p, q) => Find.word(q, passName(p)) || p.rewards.some(r => r.item && Find.hit(r.item, q));
const passSort = l => inOrder(l, Find.sort('rewards'), p => ({ name: passName(p), rank: p.cost }));
const foundPasses = q => [...new Set(['owned', 'basic', 'cool', 'awesome', 'legendary', 'limited'].flatMap(inTier))].filter(p => passHit(p, q)).sort((a, b) => Find.word(q, passName(b)) - Find.word(q, passName(a)));
function panelRewards(b) {
  if (Players.closed(b, 'rewards', 'passes')) return;
  b.innerHTML = `${headRow('rewards')}${Find.bar('rewards', ['def', 'az', 'za', 'high', 'low'])}<div class="pmain"></div>`; const m = $('.pmain', b); passes(m);
  Find.wire(b, 'rewards', () => { passRow = null; passes(m); applyDir(); badge(); Place.fit(); });
}
function passes(b) {
  if (Mode.passes(b)) return; const q = Find.text('rewards'), hits = q ? foundPasses(q) : null; if (q && !Mode.go) { if (!hits.length) { b.innerHTML = Find.none(); return; } if (!hits.some(p => p.id === passView)) passView = passSort(hits)[0].id; }
  const was = ['.tiers', '.passes'].map(q => $(q, b)?.scrollLeft), kept = passRow === passTab; passRow = passTab; // the rows stay where they are after a tap
  if (passTab !== 'owned' && !inTier(passTab).length) { passTab = 'owned'; passView = null; } if (passView && Live.off(passView) && !Admin.on) passView = null; passView ||= passNow() || inTier(passTab)[0]?.id;
  if (!passView) passView = Admin.on ? S.pass : ['basic', 'cool', 'awesome', 'legendary', 'limited'].flatMap(k => { const l = inTier(k); if (l.length && passTab === 'owned') passTab = k; return l; })[0]?.id; // every pass the player has is disabled
  if (!passView) { b.innerHTML = `<div class="card-s"><p class="empty">${ICON.rewards}${esc(t('adOffNow'))}</p></div>`; return; }
  const P = PASS[passView], own = !!S.passes[P.id], lv = passLevel(P.id), xp = own ? S.passes[P.id].xp : 0, step = stepXp(P.id), ends = Object.fromEntries(limitedNow().map(x => [x.p.id, x.end])), cl = own ? claimable(P.id) : [];
  b.innerHTML = `${q ? '' : `<div class="tiers" role="tablist">${['owned', 'basic', 'cool', 'awesome', 'legendary', 'limited'].filter(k => inTier(k).length).map(k => `<button role="tab" class="t-${k}" data-tier="${k}" aria-selected="${k === passTab}"><span>${esc(t(k === 'owned' ? 'owned' : k === 'legendary' ? 'tierLegendary' : RNAME[k]))}</span>${k === 'owned' && passClaims() ? '<i class="new"></i>' : ''}</button>`).join('')}</div>`}<div class="passes ${q ? 'found' : ''} t-${q ? P.tier : passTab}">${passSort(hits || inTier(passTab)).map(p => { const o = S.passes[p.id]; return `<button class="pcard ${p.id === P.id ? 'on' : ''}" data-pass="${p.id}" style="--p1:#${p.bg[0]};--p2:#${p.bg[1]}">${ends[p.id] ? `<em class="ends">${ICON.gTime}<span data-left="${ends[p.id]}">${esc(left(ends[p.id] - Date.now()))}</span></em>` : ''}${itemArt(passFace(p))}<b>${esc(passName(p))}</b><span>${p.id === passNow() ? ICON.tick + esc(t('active')) : o ? `${passLevel(p.id)}/${p.n}` : ICON.coin + p.cost}</span></button>`; }).join('')}</div>
${P.tier === 'limited' ? `<p class="sub limnote">${esc(t('limNote'))}</p>` : ''}<section class="pinfo ${P.tier === 'limited' ? 'show' : ''}" style="--p1:#${P.bg[0]};--p2:#${P.bg[1]}">${P.tier === 'limited' ? `<div class="model">${sceneBg(outfit(P))}${model(outfit(P))}</div><div class="mtext">` : ''}<h2>${esc(passName(P))}</h2><p>${esc(t('nRewards', { n: P.n }))} · ${esc(t('earnCoins', { n: P.gain }))}</p>${ends[P.id] ? `<p class="ends">${ICON.gTime}<span>${esc(t('leaves', { t: left(ends[P.id] - Date.now()) }))}</span></p>` : ''}${own ? `<div class="bar"><i style="width:${lv >= P.n ? 100 : 100 * (xp % step) / step}%"></i></div><p><b>${lv}/${P.n}</b>${lv < P.n ? ` · ${xp % step}/${step} XP` : ''}</p>` : ''}
<div class="acts">${!own ? P.tier === 'limited' && !ends[P.id] || Live.off(P.id) ? '' : `<button class="btn gold" id="pbuy">${esc(t('buy'))} ${ICON.coin}${P.cost}</button>` : P.id !== passNow() ? Live.off(P.id) ? '' : `<button class="btn white" id="puse">${esc(t('usePass'))}</button>` : `<span class="tagon">${ICON.tick}${esc(t('active'))}</span>`}${cl.length ? `<button class="btn green" id="pall">${esc(t('claimAll'))} (${cl.length})</button>` : ''}</div>${P.tier === 'limited' ? '</div>' : ''}</section>
<div class="track">${P.rewards.map((r, i) => { const got = own && S.passes[P.id].got[i], can = own && i < lv && !got && !Live.off(P.id); return `<button class="rw ${r.item ? rClass(r.item) : ''} ${got ? 'got' : can ? 'can' : 'far'} ${r.coins ? 'c' : ''}" data-r="${i}" aria-label="${i + 1}${r.coins ? ' ' + esc(t('coins')) : kindName(r.item) ? ' ' + esc(kindName(r.item)) : ''} ${esc(t(got ? 'owned' : can ? 'claim' : 'locked'))}"><small>${i + 1}</small>${r.coins ? `${ICON.coin}<b>${r.coins}</b>` : itemArt(r.item) + kindTag(r.item)}${got ? `<i class="ok">${ICON.tick}</i>` : can ? `<u>${esc(t('claim'))}</u>` : ''}</button>`; }).join('')}</div>`;
  const by = Find.sort('rewards'), track = $('.track', b), whole = !q || Find.word(q, passName(P)); // a pass that is found by its name shows all it has
  if (q || by !== 'def') { const of = e => P.rewards[e.dataset.r].item; if (!Find.arrange(track, by, e => whole || !!of(e) && Find.hit(of(e), q), e => of(e) ? { name: itemName(of(e)), rank: rankOf(of(e)) } : {})) track.innerHTML = Find.none(); }
  const row = $('.passes', b), on = $('.pcard.on', b); if (kept && was[1] != null) row.scrollLeft = was[1]; else if (on) row.scrollLeft += View.rect(on).left - View.rect(row).left - (row.clientWidth - on.clientWidth) / 2;
  $$('[data-pass]', b).forEach(x => x.onclick = () => { passView = x.dataset.pass; Sound.play('tap'); passes(b); applyDir(); });
  const sel = $('.tiers [aria-selected=true]', b); if (!sel) ; else if (was[0] != null) sel.parentNode.scrollLeft = was[0]; else sel.parentNode.scrollLeft += View.rect(sel).left - View.rect(sel.parentNode).left - (sel.parentNode.clientWidth - sel.offsetWidth) / 2; // the chosen tab is in view at first
  $$('[data-tier]', b).forEach(x => x.onclick = () => { passTab = x.dataset.tier; const l = inTier(passTab); passView = (l.find(p => p.id === passNow()) || l.find(p => S.passes[p.id]) || l[0]).id; Sound.play('tap'); passes(b); applyDir(); $('.passes', b).classList.add('slid'); });
  Admin.passes(b, P); const again = () => { passes(b); applyDir(); badge(); };
  if ($('#pbuy')) $('#pbuy').onclick = async () => { if (S.coins < P.cost) { Sound.play('wrong'); return toast(ICON.coin, t('notEnough')); } if (!await ask(`<h2>${esc(passName(P))}</h2><p class="price">${coinTag(P.cost)}</p>`, [[t('cancel'), 'ghost', 0], [t('buy'), 'go', 1]])) return; if (S.coins < P.cost || S.passes[P.id] || Live.off(P.id) || P.tier === 'limited' && !limitedNow().some(x => x.p === P)) return; S.coins -= P.cost; S.passes[P.id] = { xp: 0, got: {} }; S.st.passes++; if (passDone(S.pass) || Live.off(S.pass)) S.pass = P.id; Sound.play('claim'); confetti(); save(); checkAch(); again(); };
  if ($('#puse')) $('#puse').onclick = () => { S.pass = P.id; Sound.play('claim'); save(); again(); };
  const take = is => { const items = []; let c = 0; for (const i of is) { const r = P.rewards[i]; S.passes[P.id].got[i] = 1; if (r.coins) c += r.coins; else { S.owned[r.item] = Date.now(); items.push(r.item); } } if (c) addCoins(c); save(); return { items, c }; };
  if ($('#pall')) $('#pall').onclick = async () => { const g = take(cl); Sound.play('claim'); confetti(); again(); checkAch(); await ask(`<h2>${esc(t('newReward'))}</h2><div class="haul">${g.c ? `<span>${ICON.coin}<b>${g.c}</b></span>` : ''}${g.items.slice(0, 24).map(i => `<span class="${rClass(i)}">${itemArt(i)}${kindTag(i)}</span>`).join('')}</div>`, [[t('cont'), 'go', 1]]); };
  $$('[data-r]', b).forEach(x => x.onclick = async () => {
    const i = +x.dataset.r, r = P.rewards[i], can = x.classList.contains('can'); if (can) { take([i]); Sound.play(r.coins ? 'coin' : 'claim'); confetti(); again(); checkAch(); } else Sound.play('tap'); if (r.coins) return;
    const mine = owns(r.item), y = await ask(`${can ? `<h2>${esc(t('newReward'))}</h2>` : ''}<div class="try">${tryOn(r.item)}</div>${itemLine(r.item)}`, mine ? [[t('cont'), 'ghost', 0], [t('wear'), 'go', 1]] : [[t('cont'), 'go', 0]]); if (y && !Players.shut('char')) { S.av = putOn(S.av, r.item); S.st.char++; save(); checkAch(); Sound.play('pop'); }
  });
}
const tryOn = id => { const av = putOn(S.av, id); return (av.scene ? `<svg class="bg" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice">${drawScene(av.scene)}</svg>` : '') + model(av, showCls(id, av)) + (cut(id).k === 'title' ? itemArt(id) : ''); };
const dress = items => items.reduce((av, it) => putOn(av, it.id), S.av);
// The first tap on the UFO of the world map: an achievement and a whole alien outfit.
function meetAlien() {
  if (!S || S.st.ufo) return; S.st.ufo = 1; for (const id of ALIEN) S.owned[id] ||= Date.now(); save(); badge(); const me = S;
  setTimeout(async () => {
    if (S !== me) return; checkAch(); Sound.play('win'); confetti(); const av = dress(ALIEN.filter(id => !id.startsWith('glasses')).map(id => ({ id })));
    const y = await ask(`<h2>${esc(t('nUfo'))}</h2><div class="try">${sceneBg(av)}${model(av)}</div><div class="haul">${ALIEN.map(id => `<span class="${rClass(id)}">${itemArt(id)}</span>`).join('')}</div>`, [[t('cont'), 'ghost', 0], [t('wear'), 'go', 1]]);
    if (y && S === me && !Players.shut('char')) { S.av = av; S.st.char++; save(); Sound.play('pop'); checkAch(); }
  }, animOn() ? 900 : 0);
}
const itemLine = id => `<p class="iline"><b dir="auto">${esc(itemName(id))}</b>${rTag(id)}</p>${kindTag(id)}`;

const left = ms => { const m = Math.max(0, Math.floor(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60); const u = (n, unit) => new Intl.NumberFormat(uiLang(), { style: 'unit', unit, unitDisplay: 'narrow' }).format(n); return d ? u(d, 'day') + ' ' + u(h, 'hour') : h ? u(h, 'hour') + ' ' + u(m % 60, 'minute') : u(m, 'minute'); };
const giftBtn = () => S.guest || Players.main ? [] : [[t('gift'), 'gold', 'gift']];
function panelShop(b) {
  if (Players.closed(b, 'shop', 'shop')) return;
  const by = Object.fromEntries(shopStock().map(s => [s.k, s])), stock = ['goldItems', 'bundles', 'daily', 'weekly', 'monthly', 'colors'].map(k => by[k]).filter(s => Admin.on || !Live.hid(s.k)), tag = c => `<span class="rtag r-${c}">${esc(t(RNAME[c]))}</span>`;
  const good = (it, i) => { const r = owns(it.id) ? rarity(it.id) : costRarity(it.cost), gold = cut(it.id).p === 'gold'; return `<button class="good r-${r} ${gold ? 'gold' : ''} ${owns(it.id) ? 'got' : ''}" data-id="${it.id}" data-cost="${it.cost}" style="--i:${i}">${itemArt(it.id)}<b class="gn" dir="auto">${cut(it.id).k === 'title' ? esc(t('title')) : esc(itemName(it.id))}</b>${kindTag(it.id)}${tag(r)}<span>${owns(it.id) ? ICON.tick + esc(t('owned')) : ICON.coin + it.cost.toLocaleString()}</span></button>`; };
  const bundle = (x, i) => `<button class="bundle ${x.left.length ? '' : 'got'}" data-bundle="${i}" style="--i:${i}"><b class="bname" data-ui>${esc(t(x.nm))}</b><span class="bmodel">${avatar(dress(x.items), { rig: 1 })}</span><span class="bitems">${x.items.map(it => `<i class="r-${costRarity(it.cost)}">${itemArt(it.id)}</i>`).join('')}</span><span class="bprice">${x.left.length ? `<s>${ICON.coin}${x.full}</s><b>${ICON.coin}${x.cost}</b>` : ICON.tick + esc(t('owned'))}</span></button>`;
  b.innerHTML = headRow('shop') + Find.bar('shop', ['def', 'az', 'za', 'cheap', 'dear', 'high', 'low']) + stock.map(s => `<section class="stock ${s.k}"><div class="ptitle"><h2>${esc(t(s.k))}</h2>${s.end ? `<small data-end="${s.end}">${esc(t('newIn', { t: left(s.end - Date.now()) }))}</small>` : ''}</div>${s.seed && s.items.every(it => owns(it.id)) ? `<div class="sold"><b>${esc(t('soldOut'))}</b><button class="btn gold" data-fresh="${s.k}">${esc(t('refresh'))} ${ICON.coin}${REFRESH}</button></div>` : ''}${s.bundles ? `<div class="bgrid">${s.bundles.map(bundle).join('')}</div>` : `<div class="goods">${s.items.map(good).join('')}</div>`}</section>`).join('') + `<div class="nohit" hidden>${Find.none()}</div>`;
  $$('.good', b).forEach(x => x.onclick = async () => {
    const id = x.dataset.id, c = +x.dataset.cost, mine = owns(id), r = mine ? rarity(id) : costRarity(c); Sound.play('tap');
    const y = await ask(`<div class="try">${tryOn(id)}</div><p class="iline"><b dir="auto">${esc(itemName(id))}</b>${tag(r)}</p>${kindTag(id)}${mine ? '' : `<p class="price">${coinTag(c.toLocaleString())}</p>`}`, [[t('cancel'), 'ghost', 0], ...giftBtn(), [t(mine ? 'wear' : 'buy'), 'go', 1]]); if (!y) return; if (y === 'gift') return Gifts.send([{ id, cost: c }], 1);
    if (!mine) { if (S.coins < c) { Sound.play('wrong'); return toast(ICON.coin, t('notEnough')); } if (owns(id)) return; S.coins -= c; S.owned[id] = Date.now(); if (!FREE.has(itemKey(id))) S.rare[itemKey(id)] ||= r; S.st.buy++; Sound.play('coin'); confetti(); } else Sound.play('pop');
    if (!Players.shut('char')) { S.av = putOn(S.av, id); S.st.char++; } save(); badge(); checkAch(); open('shop');
  });
  $$('[data-bundle]', b).forEach(x => x.onclick = async () => {
    const o = by.bundles.bundles[x.dataset.bundle], av = dress(o.items), mine = !o.left.length; Sound.play('tap');
    const y = await ask(`<h2>${esc(t(o.nm))}</h2><div class="try">${sceneBg(av)}${model(av)}</div><div class="haul">${o.items.map(it => `<span class="r-${costRarity(it.cost)}" title="${esc(itemName(it.id))}">${itemArt(it.id)}${owns(it.id) ? `<i class="ok">${ICON.tick}</i>` : `<small>${it.cost}</small>`}</span>`).join('')}</div>${mine ? '' : `<p class="price"><s>${o.full}</s> ${coinTag(o.cost)}</p>`}`, [[t('cancel'), 'ghost', 0], ...giftBtn(), [t(mine ? 'wear' : 'buy'), 'go', 1]]); if (!y) return; if (y === 'gift') return Gifts.send(o.items, .85);
    if (!mine) { if (S.coins < o.cost) { Sound.play('wrong'); return toast(ICON.coin, t('notEnough')); } S.coins -= o.cost; for (const it of o.left) { S.owned[it.id] = Date.now(); S.rare[itemKey(it.id)] ||= costRarity(it.cost); S.st.buy++; } Sound.play('coin'); confetti(); } else Sound.play('pop');
    if (!Players.shut('char')) { S.av = av; S.st.char++; } save(); badge(); checkAch(); open('shop');
  });
  // Everything in a section is owned: new items right away, for a few coins.
  $$('[data-fresh]', b).forEach(x => x.onclick = () => { const s = by[x.dataset.fresh], f = S.fresh[s.k]; if (S.coins < REFRESH) { Sound.play('wrong'); return toast(ICON.coin, t('notEnough')); } S.coins -= REFRESH; S.fresh[s.k] = [s.seed, (f && f[0] === s.seed ? f[1] : 0) + 1]; Sound.play('claim'); save(); badge(); open('shop'); });
  Admin.shop(b, by);
  // Every section stays in its place and shows what fits. A bundle is found by its name or by a piece of it.
  const show = () => {
    const q = Find.text('shop'), how = Find.sort('shop'), set = e => by.bundles.bundles[e.dataset.bundle]; let n = 0;
    const fits = e => !q || (e.dataset.id ? Find.hit(e.dataset.id, q) : Find.word(q, t(set(e).nm)) || set(e).items.some(it => Find.hit(it.id, q))), of = e => { const { id, cost } = e.dataset; return id ? { name: itemName(id), cost: +cost, rank: RARITY.indexOf(owns(id) ? rarity(id) : costRarity(+cost)) } : { name: t(set(e).nm), cost: set(e).cost, rank: set(e).cost }; };
    for (const s of $$('.stock', b)) { const c = Find.arrange($('.goods,.bgrid', s), how, fits, of); s.hidden = !!q && !c; if ($('.sold', s)) $('.sold', s).hidden = !!q; n += c; } $('.nohit', b).hidden = !q || !!n; placeBars();
  };
  Find.wire(b, 'shop', () => { show(); Place.fit(); }); if (Find.text('shop') || Find.sort('shop') !== 'def') show();
}
setInterval(() => { if (tabNow === 'shop' && S) { if ($$('[data-end]').some(e => +e.dataset.end <= Date.now()) && !$('#modal.open')) open('shop'); else $$('[data-end]').forEach(e => e.textContent = t('newIn', { t: left(e.dataset.end - Date.now()) })); } }, 30000);

const HELP = [['map', 'map', 'h1'], ['gPerfect', 'levels', 'h2'], ['gHint', 'bonus', 'h3'], ['boat', 'chalTitle', 'h4'], ['quiz', 'quiz', 'quizT'], ['flame', 'diff', 'h11'], ['gold', 'endless', 'h12'], ['rewards', 'rewards', 'h5'], ['shop', 'shop', 'h6'], ['gTime', 'rLimited', 'h13'], ['profile', 'profile', 'h7'], ['shirt', 'edit', 'h8'], ['trophy', 'board', 'h9'], ['settings', 'settings', 'h10'], ['friends', 'friends', 'h14'], ['phone', 'size', 'h15'], ['gift', 'gift', 'h16'], ['star2', 'emotes', 'h17']];
// The screen size is kept on the device, so a phone and a computer can each have their own.
function sizeCard() {
  const d = Device.get(), now = d.size || 'default', z = Math.round(Start.scale(d) * 100), opt = (k, name, note, w, h) => `<button data-size="${k}" aria-pressed="${k === now}"><span class="szp"><i style="width:${w}px;height:${h}px"></i></span><b>${esc(name)}</b><small>${esc(note)}</small></button>`;
  return `<div class="card-s sizes"><div class="szg">${opt('default', t('dEasy'), '100%', 30, 56)}${opt('small', t('szSmall'), '80%', 20, 36)}${opt('medium', t('szMed'), '92%', 25, 50)}${opt('custom', t('szCustom'), now === 'custom' ? z + '%' : '60–160%', 40, 40)}</div>${now === 'custom' ? `<div class="szc"><button class="btn" data-z="-5" aria-label="−5%" ${z <= 60 ? 'disabled' : ''}>−</button><b dir="ltr" aria-live="polite">${z}%</b><button class="btn" data-z="5" aria-label="+5%" ${z >= 160 ? 'disabled' : ''}>+</button></div>` : ''}</div>`;
}
// Dark mode: a switch, next to it a button that leaves it to the time of day, and whose time that is.
function darkCard() {
  const s = S.set, hour = h => new Date(2026, 0, 1, h).toLocaleTimeString(uiLang(), { hour: 'numeric', minute: '2-digit' }), now = Start.clock(s), own = !!s.ownTime;
  return `<div class="srow dkrow"><span>${esc(t('dark'))}</span><button class="dkauto" aria-pressed="${!!s.auto}">${esc(t('dkAuto'))}</button><input type="checkbox" role="switch" id="sdark" aria-label="${esc(t('dark'))}" ${Start.night(s) ? 'checked' : ''}><i></i></div>${s.auto ? `<div class="dkmore"><p class="note">${esc(t('dkT', { a: hour(6), b: hour(18) }))}</p><div class="dkpick" role="radiogroup"><button role="radio" data-own="" aria-checked="${!own}">${esc(t('dkPhone'))}</button><button role="radio" data-own="1" aria-checked="${own}">${esc(t('dkOwn'))}</button></div>${own ? `<input type="time" class="field" id="dktime" aria-label="${esc(t('dkOwn'))}" value="${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}">` : ''}</div>` : ''}`;
}
function wireDark(b) {
  const again = () => { if (tabNow !== 'settings') return; const y = $('#pbody').scrollTop; open('settings'); Place.at(y); }, own = $('#dktime', b);
  const set = (o, k) => { Object.assign(S.set, o); save(); applySettings(); Sound.play(k); setTimeout(again, 'dark' in o ? 260 : 0); };
  $('#sdark', b).onchange = e => set({ dark: e.target.checked, auto: false }, e.target.checked ? 'pop' : 'off');
  $('.dkauto', b).onclick = () => S.set.auto ? set({ auto: false, dark: Start.night(S.set) }, 'off') : set({ auto: true }, 'pop');
  $$('[data-own]', b).forEach(x => x.onclick = () => set({ ownTime: !!x.dataset.own }, 'tap'));
  if (own) own.onchange = () => { const [h, m] = own.value.split(':').map(Number), d = new Date(); if (isNaN(h) || isNaN(m)) return; const gap = h * 60 + m - d.getHours() * 60 - d.getMinutes(); set({ shift: ((gap + 720) % 1440 + 1440) % 1440 - 720 }, 'pop'); };
}
function panelSettings(b) {
  const sw = (k, l) => `<label class="srow"><span>${esc(t(l))}</span><input type="checkbox" role="switch" data-set="${k}" ${S.set[k] ? 'checked' : ''}><i></i></label>`;
  const part = (k, body) => `<section class="sset" data-s="${k}"><h2 class="sh">${esc(t(k))}</h2>${body}</section>`, home = !S.guest || store.get('jargon:cur');
  b.innerHTML = headRow('settings') + part('sGen', `<div class="card-s"><label class="srow"><span>${esc(t('appLang'))}</span><select class="field" id="slang">${langOptions(S.lang)}</select></label>${Mode.go ? '' : darkCard()}${sw('skip', 'skip')}${Remind.row()}</div>`)
    + part('sMove', `<div class="card-s">${sw('sound', 'sound')}${sw('anim', 'anim')}${alwaysRow()}${sw('pan', 'tapPan')}${sw('intro', 'intro').replace('<label class="srow"', `<label class="srow ${S.set.anim ? '' : 'off'}"`).replace('<input ', S.set.anim ? '<input ' : '<input disabled ')}</div>`) + (Mode.go ? part('dark', `<div class="card-s">${darkCard()}</div>`) : '') + part('uiMode', Mode.card()) + part('size', sizeCard())
    + part('help', `<details class="card-s help"><summary>${esc(t('help'))}<small></small></summary>${HELP.map(([i, h, k]) => `<div class="hp">${ICON[i]}<div><b>${esc(t(h))}</b><p>${esc(t(k))}</p></div></div>`).join('')}</details><button class="btn go wide tutbtn" id="stut">${ICON.talk || ICON.map}${esc(t('tutAgain'))}</button>
<details class="card-s"><summary>${esc(t('changelog'))}<small>${VERSION}</small></summary>${CHANGES.map(c => `<div class="ver"><b>Jargon ${c.v}</b> <small>${new Date(c.d + 'T12:00').toLocaleDateString(uiLang(), { dateStyle: 'medium' })}</small><ul>${c.items.map(i => `<li>${esc(t(i))}</li>`).join('')}</ul></div>`).join('')}</details>`)
    + part('sAcct', Players.main ? Players.card() : S.guest ? `<div class="card-s acct"><p><b>${esc(t('guest'))}</b></p><p class="note">${esc(t('guestOn'))}</p><button class="btn go wide" id="gout">${esc(t(home ? 'guestOff' : 'emNew'))}</button>${home ? `<p class="note">${esc(t('guestBack', { x: home }))}</p>` : ''}</div>`
      : `<div class="card-s acct"><p><b dir="ltr">${esc(fullName(S))}</b></p>${S.uid ? `<p dir="ltr">${esc(Cloud.email)}</p>` : ''}<p class="note">${esc(t(S.uid ? 'pwNote' : 'localNote'))}</p>${Cloud.on ? `<button class="btn ghost wide" id="spw">${esc(t(S.uid ? 'pwChange' : 'pwMake'))}</button>` : ''}${S.uid && Cloud.on ? `<button class="btn ghost wide" id="sword1">${esc(t('sword'))}</button>` : ''}<button class="btn ghost wide" id="gin">${esc(t('guest'))}</button>${Players.button()}<button class="btn ghost wide" id="sout">${esc(t('signOut'))}</button><button class="btn red wide" id="sdel">${esc(t('del'))}</button></div>`);
  $$('.srow', b).forEach(x => x.onclick = e => { const i = $('input', x); if (!i || e.target === i || e.target.closest('button')) return; e.preventDefault(); if (!i.disabled) { i.focus({ preventScroll: true }); i.click(); } }); // a label would scroll its switch into view
  $('[data-always]', b).onchange = e => { S.set.idle = e.target.checked; save(); Sound.play(S.set.idle ? 'pop' : 'off'); };
  $$('[data-set]', b).forEach(x => x.onchange = () => { S.set[x.dataset.set] = x.checked; save(); applySettings(); Sound.play(x.checked ? 'pop' : 'off'); if (!x.checked && x.dataset.set === 'sound') Voice.stop(); if (x.dataset.set === 'anim') open('settings'); });
  $('#slang').onchange = async e => { try { await loadLang(e.target.value); } catch { e.target.value = S.lang; return toast(ICON.cross, t('netErr')); } S.lang = e.target.value; guestLang = S.lang; save(); World.texts(); World.langButton(); nav(); open('settings'); };
  Mode.wire(b); wireDark(b); Remind.wire(b);
  const resize = o => { const top = () => $('.sizes', b).getBoundingClientRect().top, was = top(); Device.set(o); Device.fit(); Sound.play('pop'); open('settings'); Place.at(b.scrollTop + (top() - was) / View.k); }; // the buttons stay under the finger
  $$('[data-size]', b).forEach(x => x.onclick = () => resize(x.dataset.size === 'custom' ? { size: 'custom', zoom: Start.scale(Device.get()) } : { size: x.dataset.size }));
  $$('[data-z]', b).forEach(x => x.onclick = () => resize({ zoom: Math.min(1.6, Math.max(.6, Math.round(Start.scale(Device.get()) * 100 + +x.dataset.z) / 100)) }));
  if ($('#spw')) $('#spw').onclick = () => S.uid ? changePassword() : makePassword(); if ($('#sword1')) $('#sword1').onclick = () => Rescue.word();
  $('#stut').onclick = () => { Sound.play('whoosh'); Tour.start(); };
  if (Players.main) { $('#gout').onclick = () => Players.home(); return; }
  if (S.guest) { $('#gout').onclick = leaveGuest; return; }
  if ($('#gmain')) $('#gmain').onclick = () => Players.play();
  $('#gin').onclick = askGuest;
  $('#sout').onclick = async () => {
    if (!await ask(`<h2>${esc(t('signOut'))}</h2>${S.uid ? `<p>${esc(t('pwNote'))}</p><p dir="ltr"><b>${esc(Cloud.email)}</b></p>` : ''}`, [[t('cancel'), 'ghost', 0], [t('signOut'), 'go', 1]])) return;
    if (S.uid) { try { await Cloud.push(); } catch (e) { return signedOut(e) ? signInAgain() : toast(ICON.cross, t('netErr')); } await Remind.drop(); store.del(acctKey(fullName(S))); Cloud.forget(); } bye();
  };
  $('#sdel').onclick = async () => {
    const me = fullName(S), online = S.uid && Cloud.on, ph = t('delPhrase'), same = v => [ph, DATA.en.ui.delPhrase].some(x => x.toLowerCase() === v.trim().toLowerCase().replace(/\s+/g, ' '));
    const y = await ask(`<h2>${esc(t('del'))}</h2><p>${esc(t('delMsg', { x: ph }))}</p><input class="field" id="delin" dir="auto" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${esc(ph)}">${online ? pwField('dpass', 'password', 'current-password') : ''}${errLine}`, [[t('cancel'), 'ghost', 0], [t('sure'), 'red', 1]], m => { const b1 = $('[data-b="1"]', m); b1.disabled = true; $('#delin').oninput = e => b1.disabled = !same(e.target.value); $('#delin').focus(); }, online && (() => Cloud.remove(cleanPw($('#dpass').value))));
    if (!y) return; clearTimeout(saveTimer); store.del(acctKey(me)); bye();
  };
}
// Guest mode: a player that is never saved. Whoever was signed in before stays signed in on the device, and comes back when it ends.
async function askGuest() {
  if (!await ask(`<h2>${esc(t('guest'))}</h2><div class="warnline">${ICON.warn}</div><p>${esc(t('guestT'))}</p>`, [[t('cancel'), 'ghost', 0], [t('guestGo'), 'go', 1]])) return;
  const was = S; if (was && was.uid && Cloud.on && was.up !== was.synced) await Cloud.push().catch(() => { }); clearTimeout(saveTimer); if (S !== was) return;
  const dev = was && Device.get(); if (was) dropPlayer(); S = newPlayer('Guest', String(rnd(10000)).padStart(4, '0'), guestLang, guest.av || DEFAULT_AV()); S.guest = 1; if (was) { S.set = { ...was.set }; S.dev = dev; } else S.tut = 1;
  if (was) { $('#sky').hidden = true; await enter(false); } else enter(true).then(() => Tour.start());
}
async function leaveGuest() {
  const cur = store.get('jargon:cur'), p = cur && store.get(acctKey(cur)); if (!p) { Sound.play('down'); return bye(); }
  dropPlayer(); S = upgrade(p); Sound.play('claim'); await enter(false); toast(ICON.tick, fullName(S)); syncNow();
}
// Closes everything that belongs to the player who is leaving.
function dropPlayer() { clearTimeout(saveTimer); guestLang = S.lang; S = null; Social.reset(); Device.fit(); passView = null; $('#panel').classList.remove('open'); document.body.classList.remove('panel-open'); tabNow = document.body.dataset.tab = 'map'; langView = userView = null; board.lang = 'all'; World.challenge(); Sound.play('down'); applySettings(); World.mode = 'world'; World.cont = null; $('#pins').innerHTML = ''; World.clouds('hide'); World.langButton(); }
function bye() { store.del('jargon:cur'); dropPlayer(); signup(); }

/* ---------- Signs on the map ---------- */
$('#backBtn').innerHTML = woodSign(76, 58) + ICON.back; $('#langBtn').innerHTML = woodSign(230, 58) + '<span class="cl-text"></span>';
$('#boardBtn').innerHTML = woodSign(210, 58) + ICON.trophy + '<span class="cl-text"></span>'; $('#boardBtn').onclick = () => { if (World.busy) return; Sound.play('whoosh'); open('board'); };
$('#backBtn').onclick = () => { const up = { user: userFrom, board: 'map', friends: 'profile', chat: 'friends', aduser: 'admin' }[tabNow]; if (tabNow === 'rewards') return Mode.up(); if (up) { Sound.play('whoosh'); return open(up); } World.toWorld(); };
$('#diffBtn').innerHTML = woodSign(170, 58) + '<span class="lvic"></span><span class="cl-text"></span>'; $('#diffBtn').onclick = () => pickLevel();
// A living room that shows how hard things are: calm, tipped over, or on fire (there, even the couch is gone). The player's own character is in it.
function levelArt(k) {
  const mad = k === 'insane', bad = k !== 'easy', fire = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="fl"><path d="M0 0C-26 -6 -30 -34 -14 -52 -12 -40 -6 -38 -4 -46 -2 -62 6 -72 14 -82 12 -64 30 -50 28 -26 27 -8 16 0 0 0Z" fill="#ff5a1f"/><path d="M2 0C-14 -4 -16 -22 -6 -34 -4 -26 2 -28 4 -44 14 -34 20 -24 18 -12 16 -4 10 0 2 0Z" fill="#ffc21f"/></g></g>`;
  const wall = mad ? '#7d2f2a' : '#ffe3bd', K = 'stroke="#2b2733" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"';
  const room = `<rect width="260" height="200" fill="${wall}"/><path d="M0 158H260V200H0Z" fill="${mad ? '#5a2a1c' : '#c98f5c'}"/><path d="M0 158H260" stroke="#0003" stroke-width="3"/><g ${K}><rect x="22" y="24" width="70" height="62" rx="4" fill="#fff"/><rect x="28" y="30" width="58" height="50" fill="${mad ? '#ffb347' : bad ? '#8fa9c9' : '#9ad8f5'}"/>${bad ? `<path d="M50 30 57 46 46 52 60 60 52 80M57 46 74 38 86 44M60 60 78 66 80 80M46 52 28 56" fill="none"/><path d="M57 46 60 60 46 52Z" fill="#2b2733"/><path d="M74 38 78 66 60 60 57 46Z" fill="#2b2733" opacity=".85"/><path d="M30 156 38 146 42 157ZM58 160 64 150 72 161Z" fill="#dff4ff"/>` : '<path d="M57 30V80M28 55H86" fill="none"/>'}<g transform="${bad ? 'rotate(14 196 40)' : ''}"><rect x="176" y="24" width="42" height="32" fill="#fff"/><path d="M180 52 192 36 200 45 206 40 214 52Z" fill="#5cb85a"/></g></g>`;
  const couch = `<g ${K} transform="${bad ? 'rotate(-13 60 168)' : ''}"><path d="M66 168V104Q66 88 84 88H176Q194 88 194 104V168Z" fill="#5b8fe0"/><path d="M80 130H180V168H80Z" fill="#7fabf0"/><path d="M130 130V168" fill="none"/><path d="M52 176V126Q52 114 66 114T80 126V176ZM180 176V126Q180 114 194 114T208 126V176Z" fill="#4a7ad0"/><path d="M60 176V184M200 176V184" fill="none" stroke-width="5"/></g>`;
  const book = `<g ${K}><path d="M130 0Q114 -8 98 -1V28Q114 21 130 29 146 21 162 28V-1Q146 -8 130 0Z" fill="#e6394a"/><path d="M130 3Q116 -4 102 2V24Q116 18 130 25 144 18 158 24V2Q144 -4 130 3Z" fill="#fff"/><path d="M130 3V25M107 8H123M107 14H123M137 8H153M137 14H153" fill="none" stroke-width="1.800"/></g>`;
  return `<span class="room ${k}"><svg viewBox="0 0 260 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${room}${mad ? fire(30, 160, 1.1) + fire(232, 162, 1.25) + fire(96, 90, .55) + fire(72, 164, .8) + fire(188, 166, .9) : couch}</svg><span class="who2">${avatar(S.av, mad ? { cls: 'idle' } : { sit: 1, cls: 'idle' })}</span><svg viewBox="0 0 260 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${mad ? fire(52, 200, 1.1) + fire(112, 204, .7) + fire(206, 202, 1.2) + fire(246, 200, .8) : `<g transform="${bad ? 'translate(-21 -2) rotate(-13 130 150)' : ''} translate(0 122)">${book}</g>`}</svg></span>`;
}
async function pickLevel() {
  if (World.busy || $('#modal.open')) return; const lang = levelLang(), was = levelNow(lang); let c = was; Sound.play('tap');
  const card = k => `<button data-level="${k}" aria-pressed="${k === c}" class="${levelOpen(k, lang) ? '' : 'shut'}">${levelArt(k)}<b>${levelOpen(k, lang) ? '' : ICON.lock}${esc(t(DIFF[k].nm))}</b><i>${DIFF[k].stars.map(s => `<em>${'★'.repeat(s)}</em>`).join('')}</i></button>`;
  const y = await ask(`<h2>${esc(t('diff'))}</h2>${lang ? `<p class="sub lvlang">${esc(langName(lang))}</p>` : ''}<div class="levels">${Object.keys(DIFF).map(card).join('')}</div><div class="ltell" aria-live="polite"></div>`, [[t('cancel'), 'ghost', 0], [t('pickIt'), 'go', 1]], m => {
    $('.box', m).classList.add('big', 'wide'); const show = () => {
      const D = DIFF[c], yes = levelOpen(c, lang); $$('[data-level]', m).forEach(x => { const on = x.dataset.level === c; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); $('[data-b="1"]', m).disabled = !yes;
      $('.ltell', m).innerHTML = `<h3>${esc(t(D.nm))}<span>XP ×${D.xp}</span><span>${ICON.coin}${D.coin} / ${esc(t('bonus'))}</span></h3><p>${esc(t(D.nm + 'T'))}</p><p class="hintline">${ICON.gHint}<span>${esc(D.hints < 99 ? t('hintsN', { n: D.hints }) : t('hintsAll'))}</span></p>${yes ? '' : `<p class="lockline">${ICON.lock}<span>${esc(t(c === 'hard' ? 'unHard' : 'unInsane'))}</span></p>`}`;
    }; const tell = $('.ltell', m), mine = c; let tall = 0; for (c of Object.keys(DIFF)) { show(); tall = Math.max(tall, tell.offsetHeight); } c = mine; show(); tell.style.minHeight = tall + 'px'; $$('[data-level]', m).forEach(x => x.onclick = () => { c = x.dataset.level; Sound.play('pop'); show(); });
  });
  if (!y || c === was || !lang) return; progOf(lang).lv = c; save(); World.diffButton(); if (World.mode === 'cont') { World.fits = null; World.dropPins(); World.jump(World.frame()); } Sound.play(c === 'easy' ? 'pop' : c === 'hard' ? 'whoosh' : 'alarm'); toast(ICON.flame, t(DIFF[c].nm));
}
$('#langBtn').onclick = () => pickLanguage();
// Languages A to Z: all of them, or only the ones widely spoken on the continent that was tapped. Then the version, like Spanish from Mexico or from Spain.
async function pickLanguage(cont) {
  if (World.busy || $('#modal.open')) return; const now = S.learn && S.learn.lang, base = l => LANGS[l]?.of || l;
  const list = MAIN_LANGS.filter(k => !cont || PINS[k][cont] || verList(k).some(v => v.code !== k && PINS[v.code][cont])).sort((a, b) => langName(a).localeCompare(langName(b), uiLang())); Sound.play('tap');
  for (;;) {
    let c = null, v = null; await ask(`${cont ? `<b class="where">${esc(t(cont))}</b>` : ''}<h2>${esc(t('pickLang'))}</h2><div class="langs">${list.map(k => `<button data-l="${k}" class="${k === base(now) ? 'on' : ''}"><b>${esc(langName(k))}</b><small lang="${k}" dir="auto">${esc(k === S.lang ? t('speakThis') : LANGS[k].own)}</small></button>`).join('')}</div>`, [[t('cancel'), 'ghost', 0]], m => $$('[data-l]', m).forEach(x => x.onclick = () => { c = x.dataset.l; $('[data-b]', m).click(); }));
    if (!c) return; const vers = verList(c), mine = base(now) === c && now !== c ? now : S.ver[c];
    const back = await ask(`<b class="where">${esc(langName(c))}</b><h2>${esc(t('pickVer'))}</h2><div class="langs vers">${vers.map((x, i) => `<button data-v="${i}" class="${(x.code === c ? x.id : x.code) === mine ? 'on' : ''}"><b>${esc(verName(c, x))}</b><small lang="${x.code}" dir="auto">${esc(i ? verTaste(x) || LANGS[x.code].own : t('verPlain'))}</small></button>`).join('')}</div>`, [[t('back'), 'ghost', 1]], m => $$('[data-v]', m).forEach(x => x.onclick = () => { v = vers[x.dataset.v]; $('[data-b]', m).click(); }));
    if (!v) { if (back) continue; return; }
    if (v.code === c) S.ver[c] = v.id; const has = Object.keys(PINS[v.code]); return World.choose(v.code, has.includes(cont) && v.conts.includes(cont) ? cont : v.conts.find(k => has.includes(k)) || has[0]);
  }
}
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.closest('#modal .acts, #sky .pdone .btn, .phead')) Sound.play('tap'); }, true);
$('#ptop').innerHTML = cloudBank('panel', 240);
boot();
if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => { });
