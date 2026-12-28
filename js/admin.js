// The Admin tab, and admin mode: changing the shop, passes, quiz and text right where they are, for all players.
'use strict';
const Admin = {
  picking: false, q: '', lang: '', who: '', many: 12, admins: null, bans: null,
  get on() { return isAdmin && !!Device.get().adm; },
  bar() { this.picking &&= this.on; document.body.classList.toggle('admode', this.on); document.body.classList.toggle('adpick', this.picking); $('#adbar').innerHTML = `<button class="btn ${this.picking ? 'go' : ''}" aria-pressed="${this.picking}" aria-label="${esc(t('adText'))}" title="${esc(t('adText'))}">${ICON.pencil}</button>`; },
  fail(e) { Sound.play('wrong'); toast(ICON.cross, t(e.message === 'full' ? 'lcFull' : e.message === 'HTTP403' ? 'adRules' : 'netErr'), 3500); },
  // Saves one change for all players and draws the screen again.
  async put(f) { let ok = false; try { await Live.edit(f); ok = true; Sound.play('claim'); toast(ICON.tick, t('adLive')); } catch (e) { this.fail(e); } if (!S || Lesson.on) return ok; if (!ok && tabNow === 'creator') return ok; World.texts(); Mode.fit(); this.bar(); if (tabNow !== 'map') open(tabNow); return ok; },
  reset() { Object.assign(this, { picking: false, q: '', lang: '', who: '', many: 12, admins: null, bans: null }); Players.reset(); Creator.reset(); this.bar(); },
  btn: (k, id, cls = '', icon = '') => `<button class="btn small ${cls}" data-adm="${id}">${icon}${esc(t(k))}</button>`,

  /* ---------- Shop ---------- */
  shop(b, by) {
    if (!this.on) return;
    for (const box of $$('.stock', b)) {
      const s = by[box.classList[1]], off = Live.hid(s.k), x = document.createElement('div'); x.className = 'adrow'; box.classList.toggle('adoff', off); x.innerHTML = (off ? `<b>${esc(t('adOffNow'))}</b>` : '<span></span>') + this.btn(off ? 'adOn' : 'adOff', 'hide', off ? 'go' : ''); $('.ptitle', box).after(x);
      $('button', x).onclick = () => { Sound.play('tap'); this.put(d => { if (off) delete d.hide[s.k]; else d.hide[s.k] = 1; }); };
      if (s.key) $$('.good', box).forEach((g, i) => { g.classList.add('adedit'); g.onclick = () => this.swapGood(s, i, by); }); if (s.bundles) $$('.bundle', box).forEach((g, i) => { g.classList.add('adedit'); g.onclick = () => this.swapBundle(s, i); });
    }
  },
  finder() { Find.q.goods = ''; Find.by.goods = 'def'; return Find.bar('goods', ['def', 'az', 'za', 'high', 'low']); },
  // Everything of a kind that could be sold, one color of each, for searching and sorting. What belongs to a pass is left out, as in the shop.
  pool: {},
  every(gold, kind) {
    if (gold) return GOLD.shapes.find(g => g[0] === kind)[1].map(s => `${kind}:${s}:gold:f7c21f:${kind === 'extra' || kind === 'glasses' ? '8a5200' : 'fff3c4'}`);
    const own = { title: () => SHOP_TITLES.map(titleId), look: () => SHOP_LOOKS.map(lookId), emote: () => Object.keys(SHOP_EMOTES).map(emoteId), idle: () => IDLE_NAMES.map(idleId).filter(i => !FREE_IDS.has(i)) }[kind]; if (own) return own();
    return this.pool[kind] ||= (() => {
      const T = [SHOP_ONLY, ...PASSES], uniq = l => [...new Set(l)], em = uniq(T.flatMap(p => p.em)), shapes = kind === 'scene' ? ['-'] : ALL[kind] || uniq(T.flatMap(p => p[{ hat: 'hats', glasses: 'glasses', extra: 'extras' }[kind]])), pats = kind === 'glasses' ? ['plain'] : kind === 'extra' ? em : kind === 'scene' ? [...PATS.slice(1), ...em] : [...PATS, ...em], r = seeded('pool-' + kind), g = a => a[Math.floor(r() * a.length)];
      return uniq(pats.flatMap(p => shapes.map(s => { let a, b; do { a = g(SHOP_ONLY.pal); b = g(SHOP_ONLY.pal); } while (Math.abs(lum(a) - lum(b)) < 36); return plainer(`${kind}:${s}:${p}:${a}:${b}`); })).filter((i, n, l) => !used.has(itemKey(i)) && l.findIndex(x => tileKey(x) === tileKey(i)) === n));
    })();
  },
  // Things that fit in a place of the shop: gold things for gold, and otherwise anything the shop or a pass could have. A search looks through all kinds.
  goods(gold, kind, turn, skip) {
    const q = Find.text('goods'), by = Find.sort('goods'); if (q || by !== 'def') { const l = sorted((q ? gold ? GOLD.shapes.map(g => g[0]) : ['hat', 'glasses', 'look', 'shirt', 'pants', 'shoes', 'extra', 'emote', 'idle', 'title', 'scene'] : [kind]).flatMap(k => this.every(gold, k)).filter(i => !skip.has(i) && (!q || Find.hit(i, q))), by === 'def' ? 'new' : by), at = turn * 12 % Math.max(1, Math.ceil(l.length / 12) * 12); return l.slice(at, at + 12); }
    const n = 12, page = l => { const at = turn * n % Math.max(1, l.length); return [...l.slice(at), ...l.slice(0, at)].slice(0, n); }, keep = new Set(used), r = seeded(`admin-${Date.now()}-${turn}`), themes = [...PASSES, SHOP_ONLY, SHOP_ONLY, SHOP_ONLY]; let l;
    if (gold) l = GOLD.shapes.find(g => g[0] === kind)[1].map(s => `${kind}:${s}:gold:f7c21f:${kind === 'extra' || kind === 'glasses' ? '8a5200' : 'fff3c4'}`);
    else if (kind === 'title') l = SHOP_TITLES.map(titleId); else if (kind === 'look') l = SHOP_LOOKS.map(lookId); else if (kind === 'emote') l = Object.keys(SHOP_EMOTES).map(emoteId); else if (kind === 'idle') l = IDLE_NAMES.map(idleId).filter(i => !FREE_IDS.has(i));
    if (l) return page(l.filter(i => !skip.has(i))); l = Array.from({ length: n }, () => makeItem(themes[Math.floor(r() * themes.length)], r, kind)); used.clear(); keep.forEach(x => used.add(x)); return l;
  },
  async swapGood(s, i, by) {
    const now = s.items[i], gold = s.k === 'goldItems', skip = new Set(Object.values(by).flatMap(x => x.items.map(y => y.id))), kinds = gold ? GOLD.shapes.map(g => g[0]) : ['shirt', 'pants', 'shoes', 'hat', 'glasses', 'extra', 'scene', 'title', 'look', 'emote', 'idle'], label = k => t({ title: 'titles', look: 'face', emote: 'emotes', idle: 'idles', glasses: 'faceAcc' }[k] || k);
    let kind = cut(now.id).k, id = now.id, turn = 0, cost = now.cost; Sound.play('tap');
    const y = await ask(`<div class="adbox"><h2>${esc(t('adSwap'))}</h2><p class="note">${esc(t('adUntil', { t: whenText(s.end) }))}</p><div class="try"></div><p class="iline"></p><label class="adprice">${esc(t('adPrice'))} ${ICON.coin}<input class="field" type="number" inputmode="numeric" min="1" max="99999" value="${cost}"></label><select class="field" aria-label="${esc(t('adSwap'))}">${kinds.map(k => `<option value="${k}" ${k === kind ? 'selected' : ''}>${esc(label(k))}</option>`).join('')}</select>${this.finder()}<div class="goods"></div><button type="button" class="btn small wide" data-more>${esc(t('adMore'))}</button></div>`,
      [[t('cancel'), 'ghost', 0], ...(now.was ? [[t('adReset'), 'ghost', 'reset']] : []), [t('save'), 'go', 1]], m => {
        $('.box', m).classList.add('big'); const price = $('.adprice input', m), ok = $$('[data-b]', m).pop();
        const show = () => { $('.try', m).innerHTML = tryOn(id); $('.iline', m).innerHTML = `<b dir="auto">${esc(itemName(id))}</b>`; $$('.good', m).forEach(x => x.classList.toggle('on', x.dataset.id === id)); }, fill = () => { const g = $('.goods', m); g.style.minHeight = g.offsetHeight + 'px'; g.innerHTML = this.goods(gold, kind, turn, skip).map(x => `<button type="button" class="good r-basic" data-id="${x}" title="${esc(itemName(x))}">${itemArt(x)}</button>`).join('') || Find.none(); show(); };
        price.oninput = () => { cost = Math.floor(+price.value); ok.disabled = !(cost > 0 && cost < 1e5); }; Find.wire(m, 'goods', () => { turn = 0; fill(); }); $('.adbox>select', m).onchange = e => { kind = e.target.value; turn = 0; Find.reset(m, 'goods'); Sound.play('tap'); fill(); }; $('[data-more]', m).onclick = () => { turn++; Sound.play('tap'); fill(); };
        $('.goods', m).onclick = e => { const x = e.target.closest('[data-id]'); if (!x) return; id = x.dataset.id; if (cut(id).k === 'emote') { cost = SHOP_EMOTES[cut(id).s] || cost; price.value = cost; price.oninput(); } else if (cut(id).k === 'idle') { cost = idleCost(id) || cost; price.value = cost; price.oninput(); } Sound.play('pop'); show(); }; fill();
      });
    if (!y) return; const key = s.key + ':' + i; this.put(d => { if (y === 'reset') delete d.shop[key]; else d.shop[key] = { id, cost, end: s.end }; });
  },
  async swapBundle(s, i) {
    const have = s.bundles.map(x => x.nm.slice(3)), key = s.key + ':' + i; let nm = have[i]; Sound.play('tap');
    const y = await ask(`<div class="adbox"><h2>${esc(t('adSwap'))}</h2><p class="note">${esc(t('adUntil', { t: whenText(s.end) }))}</p><div class="langs">${Object.keys(BUNDLES).map(k => `<button data-v="${k}" class="${k === nm ? 'on' : ''}" ${have.includes(k) && k !== nm ? 'disabled' : ''}><b>${esc(t('bu_' + k))}</b></button>`).join('')}</div></div>`, [[t('cancel'), 'ghost', 0], ...(Live.d.shop[key] ? [[t('adReset'), 'ghost', 'reset']] : []), [t('save'), 'go', 1]], m => $$('[data-v]', m).forEach(x => x.onclick = () => { nm = x.dataset.v; Sound.play('pop'); $$('[data-v]', m).forEach(q => q.classList.toggle('on', q === x)); }));
    if (y) this.put(d => { if (y === 'reset') delete d.shop[key]; else d.shop[key] = { nm, end: s.end }; });
  },

  /* ---------- Passes ---------- */
  passes(b, P) {
    if (!this.on) return; $$('.pcard', b).forEach(x => x.classList.toggle('adoff', Live.off(x.dataset.pass)));
    const off = Live.off(P.id), at = P.tier === 'limited' && limitedNow().find(x => x.p === P), x = document.createElement('div'); x.className = 'adrow adpass';
    x.innerHTML = `${off ? `<b>${esc(t('adOffNow'))}</b>` : ''}${this.btn(off ? 'adOn' : 'adOff', 'off', off ? 'go' : '')}${P.id === 'learner' ? '' : this.btn('adPrice', 'price', '', ICON.coin)}${at ? this.btn('adSwap', 'swap') : ''}${at?.was ? this.btn('adReset', 'reset') : ''}<p>${esc(t('adKeep'))}</p>`; $('.pinfo', b).after(x);
    x.onclick = async e => {
      const k = e.target.closest('[data-adm]')?.dataset.adm; if (!k) return; Sound.play('tap');
      if (k === 'off') this.put(d => { if (off) delete d.off[P.id]; else d.off[P.id] = 1; });
      if (k === 'reset') { passView = at.was.id; this.put(d => delete d.lim[at.key]); }
      if (k === 'price') { let v = P.cost; const y = await ask(`<div class="adbox"><h2>${esc(passName(P))}</h2><label class="adprice">${esc(t('adPrice'))} ${ICON.coin}<input class="field" type="number" inputmode="numeric" min="1" max="99999" value="${v}"></label></div>`, [[t('cancel'), 'ghost', 0], ...(P.cost !== P.cost0 ? [[t('adReset'), 'ghost', 'reset']] : []), [t('save'), 'go', 1]], m => { const i = $('input', m); i.focus(); i.oninput = () => { v = Math.floor(+i.value); $$('[data-b]', m).pop().disabled = !(v > 0 && v < 1e5); }; }); if (y) this.put(d => { if (y === 'reset' || v === P.cost0) delete d.price[P.id]; else d.price[P.id] = v; }); }
      if (k === 'swap') {
        const sale = limitedNow().map(x => x.p); let to = null; const y = await ask(`<div class="adbox"><h2>${esc(t('adSwap'))}</h2><p class="note">${esc(t('adUntil', { t: whenText(at.end) }))}</p><div class="adcards">${LIMITED_PASSES.filter(p => !sale.includes(p)).map(p => `<button class="pcard ${Live.off(p.id) ? 'adoff' : ''}" data-v="${p.id}" style="--p1:#${p.bg[0]};--p2:#${p.bg[1]}">${itemArt(passFace(p))}<b>${esc(passName(p))}</b></button>`).join('')}</div></div>`, [[t('cancel'), 'ghost', 0], [t('adSwap'), 'go', 1]], m => { $('.box', m).classList.add('big'); const ok = $$('[data-b]', m).pop(); ok.disabled = true; $$('[data-v]', m).forEach(x => x.onclick = () => { to = x.dataset.v; ok.disabled = false; Sound.play('pop'); $$('[data-v]', m).forEach(q => q.classList.toggle('on', q === x)); }); });
        if (y && to) { passView = to; this.put(d => { d.lim[at.key] = { id: to, end: at.end }; delete d.off[to]; }); }
      }
    };
  },

  /* ---------- Quiz ---------- */
  quizCard: () => `<form class="card-s adform adquiz"><label for="adq">${esc(t('adQuiz'))}</label><div><input id="adq" class="field" dir="ltr" inputmode="text" autocomplete="off" value="${Live.quiz.join(', ')}"><button class="btn go">${esc(t('save'))}</button></div><p class="note">${esc(t('adQuizT'))}</p>${errLine}</form>`,
  quizWire(b) {
    const f = $('.adquiz', b); if (f) f.onsubmit = e => { e.preventDefault(); const l = $('#adq').value.split(/[\s,;،、]+/).filter(Boolean).map(Number); if (!l.length || l.length > QUIZ_MAX || l.some(n => !Number.isInteger(n) || n < 1 || n > QUIZ_TOP)) { $('.err', f).textContent = t('adQuizT'); return Sound.play('wrong'); } $('#adq').blur(); this.put(d => { d.quiz = l; }); };
  },
  quiz(b) { if (!this.on) return; b.insertAdjacentHTML('beforeend', this.quizCard()); this.quizWire(b); },

  /* ---------- Text ---------- */
  texts(lang) { const D = DATA[lang]; return TEXTS.flatMap(a => Object.entries(D?.[a] || {}).filter(([, s]) => typeof s === 'string').map(([k, s]) => [a + '.' + k, s])); },
  // The texts that something on the screen could come from: the same words, or a text whose empty places are filled in.
  source(s) {
    const flat = x => x.replace(/\s+/g, ' ').trim().toLowerCase(), want = flat(s), all = this.texts(uiLang()); if (!want) return []; const same = all.filter(([, x]) => flat(x) === want); if (same.length) return same;
    return all.filter(([, x]) => /\{\w\}/.test(x) && x.replace(/\{\w\}/g, '').replace(/[\s\p{P}]/gu, '').length > 1 && new RegExp('^' + flat(x).split(/\{\w\}/).map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.+') + '$', 'u').test(want));
  },
  async editText(lang, key) {
    const [a, k] = key.split('.'), now = DATA[lang][a][k], was = Live.was[lang]?.[key], need = holes(was ?? now), sign = need.split(',').join(' '); let v = now; Sound.play('tap');
    const y = await ask(`<div class="adbox"><h2>${esc(t('adText'))}</h2><p class="note">${esc(LANGS[lang].own)}${was ? ` · ${esc(was)}` : ''}</p><textarea class="field" rows="4" maxlength="800" dir="auto" aria-label="${esc(t('adText'))}">${esc(now)}</textarea>${errLine}</div>`, [[t('cancel'), 'ghost', 0], ...(was ? [[t('adReset'), 'ghost', 'reset']] : []), [t('save'), 'go', 1]], m => { const i = $('textarea', m), ok = $$('[data-b]', m).pop(); i.focus(); i.oninput = () => { v = i.value.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim(); const bad = holes(v) !== need; $('.err', m).textContent = bad && need ? t('adHold', { x: sign }) : ''; ok.disabled = !v || bad; }; });
    if (y) this.put(d => { const l = d.text[lang] ||= {}; if (y === 'reset' || v === (was ?? now)) delete l[key]; else l[key] = v; });
  },
  async tapped(e) {
    let found = [], el = e.target; const cand = []; for (let i = 0, x = el; x && x !== document.body && i < 4; i++, x = x.parentElement) { cand.push(x.textContent, x.getAttribute('aria-label') || ''); for (const n of x.childNodes) if (n.nodeType === 3) cand.push(n.data); if (x.matches('button,label')) { $$('*', x).forEach(c => { for (const n of c.childNodes) if (n.nodeType === 3) cand.push(n.data); }); break; } }
    for (const s of cand) if (s.length < 900 && (found = this.source(s)).length) break; if (!found.length) { Sound.play('wrong'); return toast(ICON.pencil, t('adNone')); }
    if (found.length === 1) return this.editText(uiLang(), found[0][0]); let key = null; await ask(`<div class="adbox"><h2>${esc(t('adText'))}</h2><div class="langs one">${found.slice(0, 20).map(([k, s]) => `<button data-v="${k}"><b dir="auto">${esc(s)}</b><small dir="ltr">${k}</small></button>`).join('')}</div></div>`, [[t('cancel'), 'ghost', 0]], m => $$('[data-v]', m).forEach(x => x.onclick = () => { key = x.dataset.v; $('[data-b]', m).click(); })); if (key) this.editText(uiLang(), key);
  },

  /* ---------- Admins and bans ---------- */
  async load() { const l = async k => ((await Cloud.call('GET', null, false, `/${k}?pageSize=300`))?.documents || []).map(x => ({ uid: x.name.split('/').pop(), ...undoc(x) })), [a, b] = await Promise.all([l('admins'), l('bans')]); this.admins = a; this.bans = b; await Live.staff(() => a.map(x => x.uid)).catch(() => { }); },
  always: uid => (window.JARGON_ADMINS || []).includes(uid),
  isOne(uid) { return this.always(uid) || !!this.admins?.some(a => a.uid === uid); },
  ban(uid) { return this.bans?.find(b => b.uid === uid && (b.until === 0 || b.until > Date.now())); },
  acts(uid) { const one = this.isOne(uid), ban = this.ban(uid); return (Players.may(uid) ? this.btn('edGo', 'edit', 'go', ICON.pencil) : '') + (uid === MAIN.uid ? Players.main ? '' : `<button class="btn small" data-adm="play">${esc(t('mainGo', { x: MAIN.name }))}</button>` : this.always(uid) ? `<small class="note">${esc(t('adOwner'))}</small>` : one ? this.btn('adDrop', 'drop', 'ghost') : ban ? this.btn('adBan', 'ban', 'ghost', ICON.gTime) + this.btn('adUnban', 'free', 'go') : this.btn('adAdd', 'add') + this.btn('adBan', 'ban', 'red')); },
  row(u, note = '') { return `<div class="brow adplayer" data-uid="${esc(u.uid)}" data-name="${esc(u.name + '#' + u.tag)}"><span class="bopen">${u.av ? faceName(u) : `<span class="bface">${blank}</span><span class="bname"><b dir="ltr">${staffMark(u.uid)}${esc(u.name)} <small>#${esc(u.tag)}</small></b></span>`}</span><span class="fbtns">${note ? `<small class="note">${esc(note)}</small>` : ''}${this.acts(u.uid)}</span></div>`; },
  async act(k, uid, name, again) {
    if (k === 'edit') return Players.show(uid); if (k === 'play') return Players.play(); Sound.play('tap'); let until = 0;
    if (k === 'add' && !await ask(`<h2>${esc(t('adAdd'))}</h2><p dir="ltr"><b>${esc(name)}</b></p><p>${esc(t('adAddQ'))}</p>`, [[t('cancel'), 'ghost', 0], [t('adAdd'), 'go', 1]])) return;
    if (k === 'drop' && !await ask(`<h2>${esc(t('adDrop'))}</h2><p dir="ltr"><b>${esc(name)}</b></p>`, [[t('cancel'), 'ghost', 0], [t('adDrop'), 'red', 1]])) return;
    if (k === 'ban' && (until = await this.howLong(name)) == null) return;
    try {
      const s = OnlineSocial, by = Cloud.tok?.uid || S.uid, at = Date.now(); if (k === 'add') await s.put('/admins/' + uid, { name, by, at }); if (k === 'drop') { await Live.staff(l => l.filter(x => x !== uid)); await s.del('/admins/' + uid); } if (k === 'free') await s.del('/bans/' + uid);
      if (k === 'ban') { await s.put('/bans/' + uid, { name, by, at, until }); await s.del('/board/' + uid).catch(() => { }); Social.who.delete(uid); }
      Sound.play('claim'); if (k === 'drop' && uid === by) { await Live.sync(); return; } await this.load();
    } catch (e) { this.fail(e); } again();
  },
  // How long a ban lasts. Gives the moment it ends, 0 for never, or null when the admin changed their mind.
  async howLong(name) {
    const H = 36e5, D = 864e5, u = (n, unit) => new Intl.NumberFormat(uiLang(), { style: 'unit', unit, unitDisplay: 'long' }).format(n), opts = [[u(1, 'hour'), H], [u(1, 'day'), D], [u(3, 'day'), 3 * D], [u(7, 'day'), 7 * D], [u(30, 'day'), 30 * D], [t('adEver'), 0], [t('szCustom'), -1]]; let v = null, day = null;
    const local = ms => new Date(ms - new Date(ms).getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
    const y = await ask(`<div class="adbox"><h2>${esc(t('adBan'))}</h2><p dir="ltr"><b>${esc(name)}</b></p><p>${esc(t('adLong'))}</p><div class="langs">${opts.map(([n, ms]) => `<button data-v="${ms}"><b>${esc(n)}</b></button>`).join('')}</div><input class="field" type="datetime-local" min="${local(Date.now())}" value="${local(Date.now() + 14 * D)}" aria-label="${esc(t('adLong'))}" hidden></div>`, [[t('cancel'), 'ghost', 0], [t('adBan'), 'red', 1]], m => {
      const ok = $$('[data-b]', m).pop(), i = $('input', m), see = () => { day = new Date(i.value).getTime(); ok.disabled = v == null || v === -1 && !(day > Date.now()); }; ok.disabled = true; i.oninput = see; $$('[data-v]', m).forEach(x => x.onclick = () => { v = +x.dataset.v; i.hidden = v !== -1; Sound.play('pop'); $$('[data-v]', m).forEach(q => q.classList.toggle('on', q === x)); see(); });
    }); return !y ? null : v === 0 ? 0 : v === -1 ? day : Date.now() + v;
  },
  // The buttons on another player's profile.
  async onUser(b, u) {
    if (!isAdmin || !u.uid || Social.isMe(u)) return; const box = document.createElement('div'); box.className = 'adrow'; $('.who-am', b).after(box);
    const draw = () => { box.innerHTML = `${ICON.admin}${this.acts(u.uid)}`; $('.who-am .staff', b)?.remove(); if (!S.hide[u.id]) $('.who-am h2', b).insertAdjacentHTML('afterbegin', staffMark(u.uid)); }; if (!this.admins) try { await this.load(); } catch { return box.remove(); } draw();
    box.onclick = e => { const k = e.target.closest('[data-adm]')?.dataset.adm; if (k) this.act(k, u.uid, u.name + '#' + u.tag, draw); };
  },
};

function panelAdmin(b) {
  Admin.lang ||= S.lang; const L = Admin.lang, part = (k, body) => `<section class="sset"><h2 class="sh">${esc(t(k))}</h2>${body}</section>`, tabs = [['shop', 'shop'], ['rewards', 'passes'], ['quiz', 'quiz']];
  b.innerHTML = `<header class="phead"><h1>${esc(t('admin'))}</h1></header>${part('adMode', `<div class="card-s"><label class="srow"><span>${esc(t('adMode'))}</span><input type="checkbox" role="switch" id="adon" ${Admin.on ? 'checked' : ''}><i></i></label><p class="note">${esc(t('adModeT'))}</p><div class="adgo">${tabs.map(([k, n]) => `<button class="btn small" data-go="${k}" ${Admin.on ? '' : 'disabled'}>${ICON[k]}${esc(t(n))}</button>`).join('')}</div></div>`)}
${part('adAsk', '<div class="adresets"></div>')}${part('edPlayers', `<form class="ffind adfind"><div><input id="adwho" class="field" dir="auto" maxlength="32" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="${esc(t('fFind'))}" placeholder="Name#1234" value="${esc(Admin.who)}"><button class="btn go">${esc(t('fFind'))}</button></div></form><div class="adhit" aria-live="polite"></div>`)}${part('adChats', '<div class="adchats"></div>')}${part('adAdmins', '<div class="adlist a"></div>')}${part('adBans', '<div class="adlist b"></div>')}
${part('adText', `<div class="card-s adform"><p class="note">${esc(t('adTextT'))}</p><select class="field" id="adlang" aria-label="${esc(t('appLang'))}">${langOptions(L)}</select><input class="field" id="adq2" type="search" dir="auto" autocomplete="off" aria-label="${esc(t('fFind'))}" placeholder="${esc(t('fFind'))}" value="${esc(Admin.q)}"><div class="langs one adtexts"></div></div>`)}${part('quiz', Admin.quizCard())}${part('rmd', `<div class="rmdadmin">${Remind.card()}</div>`)}`;
  Admin.quizWire(b); Remind.adminWire(b); const live = () => tabNow === 'admin' && b.contains(lists[0]), lists = $$('.adlist', b), again = () => { if (live()) draw(); };
  $('.srow', b).onclick = e => { const i = $('#adon'); if (e.target === i) return; e.preventDefault(); i.focus({ preventScroll: true }); i.click(); };
  $('#adon').onchange = e => { Device.set({ adm: e.target.checked ? 1 : 0 }); Sound.play(e.target.checked ? 'pop' : 'off'); Admin.bar(); $$('[data-go]', b).forEach(x => x.disabled = !e.target.checked); }; $$('[data-go]', b).forEach(x => x.onclick = () => { Sound.play('whoosh'); open(x.dataset.go); });
  const wire = box => $$('.adplayer', box).forEach(x => x.onclick = async e => { const y = e.target.closest('[data-adm]'); if (!y) return; await Admin.act(y.dataset.adm, x.dataset.uid, x.dataset.name, again); });
  const split = (uid, full) => { const [name, tag] = cutName(full); return { uid, name, tag }; };
  async function draw() {
    if (!Admin.admins) { try { await Admin.load(); } catch (e) { if (live()) lists[0].innerHTML = `<p class="note card-s">${esc(t(e.message === 'HTTP403' ? 'adRules' : 'netErr'))}</p>`; return; } if (!live()) return; }
    const bans = Admin.bans.filter(x => Admin.ban(x.uid)).sort((x, y) => y.at - x.at), all = [...(window.JARGON_ADMINS || []).map(uid => ({ uid })), ...Admin.admins.filter(x => !Admin.always(x.uid))], people = await Social.people([...all, ...bans].map(x => x.uid)).catch(() => []), of = x => people.find(u => u.uid === x.uid) || split(x.uid, x.name || (x.uid === S.uid ? fullName(S) : '')); if (!live()) return;
    lists[0].innerHTML = all.map(x => Admin.row(of(x))).join(''); lists[1].innerHTML = bans.map(x => Admin.row(of(x), x.until ? t('adUntil', { t: whenText(x.until) }) : t('adEver'))).join('') || `<p class="note card-s">${esc(t('adNoBan'))}</p>`;
    lists.forEach(wire); applyDir(); find(); Chat.adminList($('.adchats', b), live); Rescue.adminList($('.adresets', b), live);
  }
  // All players, or the ones whose name has what was typed. The names come first and the faces a moment later.
  let turn = 0; const hits = $('.adhit', b);
  async function find() {
    const me = ++turn, on = () => live() && me === turn; if (!Players.all) { hits.innerHTML = `<p class="note card-s">${esc(t('checking'))}</p>`; try { await Players.load(); } catch (e) { if (on()) hits.innerHTML = `<p class="note card-s">${esc(t(e.message === 'HTTP403' ? 'adRules' : 'netErr'))}</p>`; return; } if (!on()) return; }
    const q = Admin.who.normalize('NFC').replace(/\s/g, '').toLowerCase(), l = [Players.all.find(u => u.uid === MAIN.uid) || { ...MAIN, av: DEFAULT_AV() }, ...Players.all.filter(u => u.uid !== MAIN.uid)].filter(u => (u.name + '#' + u.tag).normalize('NFC').replace(/\s/g, '').toLowerCase().includes(q)), some = l.slice(0, Admin.many), show = faces => { hits.innerHTML = (some.map(u => Admin.row({ ...faces.find(x => x.uid === u.uid), ...u })).join('') || `<p class="note card-s">${esc(t('adNone'))}</p>`) + (l.length > some.length ? `<button class="btn wide" data-all>${esc(t('more'))} (${l.length - some.length})</button>` : ''); wire(hits); if ($('[data-all]', hits)) $('[data-all]', hits).onclick = () => { Admin.many += 24; Sound.play('tap'); find(); }; applyDir(); };
    show(some.map(u => Social.who.get(u.uid)?.u).filter(Boolean)); const faces = await Social.people(some.map(u => u.uid)).catch(() => []); if (on() && faces.length) show(faces);
  }
  draw();
  let wait = 0; const look = () => { Admin.who = $('#adwho').value.trim(); Admin.many = 12; if (Admin.admins) find(); };
  $('.adfind', b).onsubmit = e => { e.preventDefault(); clearTimeout(wait); $('#adwho').blur(); look(); }; $('#adwho').oninput = () => { clearTimeout(wait); wait = setTimeout(() => { if (live()) look(); }, 250); };
  const texts = () => { const q = Admin.q.trim().toLowerCase(), mine = Live.d.text[Admin.lang] || {}, l = Admin.texts(Admin.lang).filter(([k, s]) => q ? s.toLowerCase().includes(q) : mine[k]).slice(0, 40), box = $('.adtexts', b); if (!box) return; box.innerHTML = l.map(([k, s]) => `<button data-v="${k}" class="${mine[k] ? 'on' : ''}"><b dir="auto">${esc(s)}</b></button>`).join('') || (q ? `<p class="note">${esc(t('adNone'))}</p>` : ''); $$('[data-v]', box).forEach(x => x.onclick = () => Admin.editText(Admin.lang, x.dataset.v)); };
  $('#adq2').oninput = e => { Admin.q = e.target.value; texts(); }; $('#adlang').onchange = async e => { try { await loadLang(e.target.value); Admin.lang = e.target.value; texts(); } catch { e.target.value = Admin.lang; toast(ICON.cross, t('netErr')); } }; texts();
}

// While "Edit text" is on, a tap picks a text instead of doing what it normally does.
{
  const bar = document.createElement('div'); bar.id = 'adbar'; bar.dataset.ui = ''; document.body.append(bar);
  const mine = e => Admin.picking && Admin.on && e.target.closest && !e.target.closest('#adbar') && !$('#modal.open .adbox');
  for (const k of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend']) addEventListener(k, e => { if (mine(e)) e.stopImmediatePropagation(); }, { capture: true, passive: true });
  addEventListener('click', e => { if (!mine(e)) return; e.preventDefault(); e.stopImmediatePropagation(); Admin.tapped(e); }, true);
  bar.onclick = e => { if (!e.target.closest('button')) return; Admin.picking = !Admin.picking; Sound.play(Admin.picking ? 'pop' : 'off'); Admin.bar(); if (Admin.picking) toast(ICON.pencil, t('adTextT'), 2600); };
}
