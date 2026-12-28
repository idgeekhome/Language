// The Level creator tab, for admins: every segment a level can have, in every language and at every difficulty. Segments can be tried, changed, switched off and added.
// What is saved here is part of config/live and goes live for all players, see js/levels.js.
'use strict';
const Creator = {
  lang: '', ver: '', at: '3', kind: 'choose', q: '', many: 20, note: '', draft: null, back: [], level: null, people: false,
  KINDS: ['new', 'pic', 'choose', 'back', 'listen', 'match', 'spell', 'hang', 'build', 'blank', 'talk', 'convo'],
  NAME: { new: 'newWords', pic: 'lcPic', choose: 'lcChoose', back: 'lcBack', listen: 'listen', match: 'match', spell: 'spell', hang: 'hang', build: 'build', blank: 'blank', talk: 'reply', convo: 'lcConvo' },
  // The numbers of a kind that differ by stars: [what, its name, lowest, highest, added to what is shown].
  NUMS: { pic: [['many', 'lcMany', 1, 7, 1]], choose: [['many', 'lcMany', 1, 7, 1]], back: [['many', 'lcMany', 1, 7, 1]], listen: [['many', 'lcMany', 1, 7, 1]], build: [['extra', 'lcExtra', 0, 12, 0]], spell: [['letters', 'lcLetters', 0, 10, 0]], talk: [['replies', 'lcMany', 2, 8, 0], ['lines', 'lcLines', 1, 4, 0]] },
  reset() { Object.assign(this, { lang: '', ver: '', at: '3', kind: 'choose', q: '', many: 20, draft: null, back: [], level: null, people: false }); },
  kinds() { return this.KINDS.filter(k => k !== 'convo' || Levels.convos().length); },
  // The language whose words are shown. Cantonese is a version of Chinese, but it has a file of its own.
  code() { return verList(this.lang).find(v => v.id === this.ver)?.code || this.lang; },
  // Under which name the texts of the chosen language are saved: the first version of a language is the plain language.
  key() { const c = this.code(); return c !== this.lang || !this.ver || verList(this.lang)[0]?.id === this.ver ? c : `${c}/${this.ver}`; },
  text(key) { const [l, v] = key.split('/'); return !DATA[l] ? null : v ? versionText(l, v) : DATA[l]; },
  keyName(key) { const [l, v] = key.split('/'), x = v && verList(l).find(q => q.id === v); return langName(l) + (x ? ' · ' + verName(l, x) : ''); },
  // Lesson can tell which words can be spelled or drawn, but only for the language that is being played, so it gets this one for a moment.
  view() { const c = this.code(), T = this.text(this.key()); return Object.assign(Object.create(Lesson), { lang: c, T, N: DATA[S.lang], own: c === S.lang, stars: this.stars }); },
  get bonus() { return Levels.CHAL.includes(this.at) ? this.at : ''; },
  get stars() { return this.bonus ? 4 : +this.at; },
  starText(type, i) { const c = Levels.chal(type, i), s = Levels.star(type, i); return s < 7 ? s + '★' : this.chalName(c); },
  chalName(c) { return (DATA[S.lang].w[{ sea: 75, air: 74, port: 120, hotel: 82 }[c]] || c).replace(/^./u, x => x.toLocaleUpperCase()); },
  async put(f) { const D = this.draft; if (D) D.saving = true; try { return await Admin.put(d => f(d.seg ||= Levels.empty())); } finally { if (D) delete D.saving; } },

  /* ---------- Looking at everything ---------- */
  // What the chosen kind asks about at the chosen level: [type, id]. Types are w (word), p (sentence), c (short conversation) and v (slang conversation).
  rows() {
    const at = this.bonus || +this.at, L = this.view(), k = this.kind, out = [];
    if (k === 'talk') return this.bonus ? [] : Levels.talks().filter(([, c]) => at > 3 || !c.hard).map(([id]) => ['c', id]).sort((a, b) => this.tags(...b).fresh - this.tags(...a).fresh);
    if (k === 'convo') return Levels.convos().filter(c => !this.bonus || c.chal.includes(this.bonus)).map(c => ['v', c.id]).sort((a, b) => this.tags(...b).fresh - this.tags(...a).fresh);
    if (k === 'new' || Levels.WORD.includes(k)) for (const i of Levels.all('w', at)) if (!['pic', 'spell', 'hang'].includes(k) || !L.T.w[i] || (k === 'pic' ? PICS[i] !== '-' : k === 'spell' ? L.spells(i) : L.hangs(i))) out.push(['w', i]);
    if (Levels.LINE.includes(k) && (at > 1 || !['choose', 'back', 'listen'].includes(k))) for (const i of Levels.all('p', at)) if (!L.T.p[i] || L.tokens(i).length >= ({ build: 2, blank: 3 }[k] || 1)) out.push(['p', i]);
    return out.sort((a, b) => (b[1] >= Levels.NEW) - (a[1] >= Levels.NEW)); // added ones first
  },
  // Whether something was added or changed by an admin, or is switched off for this kind.
  tags(type, id) {
    const s = Live.d.seg, key = type + id, has = k => Object.values(s.text).some(x => Object.keys(x).some(k)); let fresh, changed, off;
    if (type === 'c') { fresh = +id.slice(1) >= Levels.NEW; changed = !!s.talks[id]?.say; off = !!s.talks[id]?.off; } else if (type === 'v') { fresh = !Levels.files().convos.some(c => c.id === id); changed = !!s.convos[id]?.at || has(k => k.startsWith(`cv.${id}.`)); off = !!s.convos[id]?.off; }
    else { fresh = id >= Levels.NEW; changed = !!s.items[key] || has(k => k === key); off = this.kind === 'new' ? !!s.items[key]?.off : !Levels.asks(this.kind, type, id); }
    return { fresh, changed, off };
  },
  line(T, code, i) { const s = T.p[i]; return s ? tx(LANGS[code].join === '' ? s.replace(/ /g, '') : s, code) : `<i class="lcmiss">${esc(t('lcMiss'))}</i>`; },
  row([type, id]) {
    const c = this.code(), T = this.text(this.key()), N = DATA[S.lang], g = this.tags(type, id), miss = `<i class="lcmiss">${esc(t('lcMiss'))}</i>`; let pic = '', main = '', stars = '';
    if (type === 'w') { pic = `<span class="pic">${PICS[id] === '-' ? '💬' : picHtml(id)}</span>`; main = `<b>${T.w[id] ? tx(T.w[id], c) : miss}</b>${T.r?.[id] ? `<small>${esc(T.r[id])}</small>` : ''}${c === S.lang ? '' : `<small>${N.w[id] ? tx(N.w[id], S.lang) : miss}</small>`}`; stars = this.starText('w', id); }
    if (type === 'p') { pic = '<span class="pic">💬</span>'; main = `<b>${this.line(T, c, id)}</b>${T.pr?.[id] ? `<small>${esc(T.pr[id])}</small>` : ''}${c === S.lang ? '' : `<small>${this.line(N, S.lang, id)}</small>`}`; stars = this.starText('p', id); }
    if (type === 'c') { const x = Levels.talks().find(q => q[0] === id)[1]; pic = this.place(x.at); stars = x.hard ? '4★' : '3★'; main = x.say.map(l => `<p><b>${this.line(T, c, l[0])}</b><span>${this.line(T, c, l[1])}</span></p>`).join(''); }
    if (type === 'v') { const x = Levels.convos().find(q => q.id === id); pic = this.place(x.at); stars = '4★'; main = Array.from({ length: x.turns }, (_, i) => `<p><b>${T.cv?.[`${id}.${i}.ask`] ? tx(T.cv[`${id}.${i}.ask`], c) : miss}</b><span>${T.cv?.[`${id}.${i}.good`] ? tx(this.plain(T.cv[`${id}.${i}.good`], c), c) : miss}</span></p>`).join(''); }
    return `<div class="lcrow ${g.off ? 'adoff' : ''}" data-row="${type}:${id}">${pic}<div class="lcmain">${main}<span class="lctags"><em>${esc(stars)}</em>${g.fresh ? `<em class="new">${esc(t('lcNew'))}</em>` : g.changed ? `<em class="mod">${esc(t('lcMod'))}</em>` : ''}${g.off ? `<em class="off">${esc(t('adOffNow'))}</em>` : ''}</span></div><div class="lcbtns"><button class="btn small" data-do="try">${ICON.play}<span>${esc(t('lcTry'))}</span></button><button class="btn small" data-do="edit">${ICON.pencil}<span>${esc(t('edGo'))}</span></button></div></div>`;
  },
  plain: (s, code) => LANGS[code].join === '' ? s.replace(/ /g, '') : s,
  place: k => `<svg class="lcplace" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${PLACES[k] || ''}</svg>`,
  prop: k => k ? `<svg class="lcprop" viewBox="-62 -118 124 184" aria-hidden="true">${PROPS[k]}</svg>` : '<span class="lcprop none">–</span>',
  found() {
    const q = this.q.normalize('NFC').trim().toLowerCase(), l = this.rows(); if (!q) return l; const T = this.text(this.key()), N = DATA[S.lang], c = this.code(), hit = s => s && (s.toLowerCase().includes(q) || this.plain(s, c).toLowerCase().includes(q));
    return l.filter(([y, i]) => y === 'w' ? hit(T.w[i]) || hit(N.w[i]) : y === 'p' ? hit(T.p[i]) || hit(N.p[i]) : y === 'c' ? Levels.talks().find(x => x[0] === i)[1].say.some(x => [x[0], x[1]].some(j => hit(T.p[j]) || hit(N.p[j]))) : [T, N].some(X => Object.entries(X.cv || {}).some(([k, s]) => k.startsWith(i + '.') && hit(s))));
  },
  // How often the kind comes up at this many stars, and how hard it is made there.
  levelCard() {
    if (this.bonus || this.kind === 'new') return ''; const st = +this.at, k = this.kind, id = st + k; if (this.level?.id !== id) this.level = { id, often: Levels.often(st, k), ...Object.fromEntries((this.NUMS[k] || []).map(([w]) => [w, Levels.num(st, w, k)])) };
    const s = Live.d.seg, mine = s.mix[st]?.[k] != null || (this.NUMS[k] || []).some(([w]) => s.num[`${st}.${w}.${k}`] != null), step = (w, name, lo, hi, plus) => `<div class="lcstep"><span>${esc(t(name))}</span><button type="button" class="btn small" data-step="${w}:-1:${lo}:${hi}" aria-label="−" ${this.level[w] <= lo ? 'disabled' : ''}>−</button><b dir="ltr">${this.level[w] + plus}</b><button type="button" class="btn small" data-step="${w}:1:${lo}:${hi}" aria-label="+" ${this.level[w] >= hi ? 'disabled' : ''}>+</button></div>`;
    return `<h2 class="sh">${esc(t(this.NAME[k]))} · ${st}★</h2><div class="card-s lclevel">${step('often', 'lcOften', 0, 5, 0)}${(this.NUMS[k] || []).map(x => step(...x)).join('')}<div class="lcacts">${mine ? `<button class="btn small ghost" data-lv="reset">${esc(t('adReset'))}</button>` : ''}<button class="btn small go" data-lv="save">${esc(t('save'))}</button></div></div>`;
  },
  browse(b) {
    const vs = verList(this.lang), l = this.found(), T = MIX;
    b.innerHTML = `<header class="phead"><h1>${esc(t('creator'))}</h1></header><button class="btn wide lcnpcs" id="lcnpcs">${ICON.face}<span>${esc(t('npcTab'))}</span></button><div class="card-s lcpick"><label>${esc(t('lcLang'))}<select class="field" id="lclang">${this.langs(this.lang)}</select></label>${vs.length > 1 ? `<div class="lcchips" role="radiogroup" aria-label="${esc(t('pickVer'))}">${vs.map(v => `<button role="radio" data-ver="${v.id}" aria-checked="${v.id === this.ver}">${esc(verName(this.lang, v))}</button>`).join('')}</div>` : ''}
<div class="lcchips lv" role="radiogroup" aria-label="${esc(t('diff'))}">${[1, 2, 3, 4, 5, 6].map(n => `<button role="radio" data-at="${n}" aria-checked="${this.at === String(n)}">${n}★</button>`).join('')}${Levels.CHAL.map(c => `<button role="radio" data-at="${c}" aria-checked="${this.at === c}">${esc(this.chalName(c))}</button>`).join('')}</div>
<div class="lcchips" role="radiogroup" aria-label="${esc(t('lcSeg'))}">${this.kinds().map(k => `<button role="radio" data-kind="${k}" aria-checked="${k === this.kind}" class="${k !== 'new' && !this.bonus && !Levels.often(+this.at, k) ? 'never' : ''}">${esc(t(this.NAME[k]))}</button>`).join('')}</div></div>
<div class="lcset">${this.levelCard()}</div><div class="ptitle"><h2>${esc(t(this.NAME[this.kind]))} <small>${l.length}</small></h2><button class="btn go small" id="lcadd">+ ${esc(t('lcAdd'))}</button></div><p class="sub">${esc(t('lcLive'))}</p>
<input class="field" id="lcq" type="search" dir="auto" autocomplete="off" aria-label="${esc(t('fFind'))}" placeholder="${esc(t('fFind'))}" value="${esc(this.q)}"><div class="lclist"></div>`;
    const again = o => { Object.assign(this, o, { many: 20 }); Sound.play('tap'); open('creator'); }, pickOne = (q, f) => $$(`[data-${q}]`, b).forEach(x => x.onclick = () => again(f(x.dataset[q])));
    $('#lclang').onchange = e => again({ lang: e.target.value, ver: verList(e.target.value)[0]?.id || '' }); pickOne('ver', v => ({ ver: v })); pickOne('at', v => ({ at: v })); pickOne('kind', v => ({ kind: v }));
    $('#lcnpcs').onclick = () => { this.people = true; Sound.play('whoosh'); open('creator'); Place.at(0); }; this.levelWire(b); $('#lcadd').onclick = () => this.add(); $('#lcq').oninput = e => { this.q = e.target.value; this.many = 20; this.list(b); }; this.list(b);
    for (const r of $$('.lcchips', b)) { const on = $('[aria-checked=true]', r); if (on) r.scrollLeft += View.rect(on).left - View.rect(r).left - (r.clientWidth - on.offsetWidth) / 2; }
  },
  langs: sel => Object.keys(LANGS).filter(l => LANGS[l].of !== 'zh').map(l => [l, langName(l)]).sort((x, y) => x[1].localeCompare(y[1], uiLang())).map(([l, n]) => `<option value="${l}" ${l === sel ? 'selected' : ''}>${esc(n)}</option>`).join(''),
  levelWire(b) {
    const box = $('.lcset', b), draw = () => { box.innerHTML = this.levelCard(); wire(); applyDir(); }, wire = () => {
      $$('[data-step]', box).forEach(x => x.onclick = () => { const [w, d, lo, hi] = x.dataset.step.split(':'); this.level[w] = clamp(this.level[w] + +d, +lo, +hi); Sound.play('tile'); const at = x.dataset.step; draw(); $(`[data-step="${at}"]`, box)?.focus({ preventScroll: true }); });
      $$('[data-lv]', box).forEach(x => x.onclick = async () => {
        const st = this.at, k = this.kind, v = { ...this.level }, clear = x.dataset.lv === 'reset', file = MIX[st].filter(y => y === k).length; x.disabled = true;
        const ok = await this.put(s => { const m = s.mix[st] ||= {}; if (clear || v.often === file) delete m[k]; else m[k] = v.often; if (!Object.keys(m).length) delete s.mix[st]; for (const [w] of this.NUMS[k] || []) { const id = `${st}.${w}.${k}`; if (clear || v[w] === LEVEL[st][w]) delete s.num[id]; else s.num[id] = v[w]; } });
        if (ok) { this.level = null; if (tabNow === 'creator') open('creator'); } else x.disabled = false;
      });
    }; wire();
  },
  list(b) {
    const l = this.found(), box = $('.lclist', b); box.innerHTML = l.slice(0, this.many).map(x => this.row(x)).join('') + (l.length > this.many ? `<button class="btn wide" data-more>${esc(t('more'))} (${l.length - this.many})</button>` : '') || `<p class="note card-s">${esc(t('adNone'))}</p>`;
    box.onclick = e => { const m = e.target.closest('[data-more]'), d = e.target.closest('[data-do]'); if (m) { this.many += 40; Sound.play('tap'); return this.list(b); } if (!d) return; const [y, i] = d.closest('[data-row]').dataset.row.split(':'), id = y === 'w' || y === 'p' ? +i : i; d.dataset.do === 'try' ? this.play(y, id) : this.edit(y, id); };
  },
  // Plays one segment just like in a level. Nothing of it counts for the admin's own progress.
  async play(type, id) {
    const L = this.view(), k = this.kind, st = this.stars, near = shuffle(Levels.all('w', this.bonus || +this.at).filter(i => i !== id && L.T.w[i] && L.N.w[i])), o = { lang: this.code(), ver: this.code() === this.lang ? this.ver : '', stars: st, cont: '', chal: this.bonus }; let segs;
    if (type === 'c') { const x = Levels.talks().find(q => q[0] === id)[1], chat = {}; segs = x.say.filter(l => [l[0], l[1]].every(i => L.T.p[i] && L.N.p[i])).map(l => ({ k: 'talk', x: l, at: l[4] || x.at, chat })); }
    else if (type === 'v') segs = L.T.cv?.[id + '.0.ask'] && L.N.cv?.[id + '.0.ask'] ? [{ k, c: id }] : [];
    else if (!L.T[type][id] || !L.N[type][id]) segs = []; else segs = [k === 'new' ? { k, ws: [id] } : k === 'match' ? { k, ws: [id, ...near.slice(0, 3)] } : L.own && type === 'w' && (k === 'choose' || k === 'back') && PICS[id] !== '-' ? { k: 'pic', w: id } : { k, [type]: id }];
    if (k === 'listen' && !Voice.can(o.lang)) { Sound.play('wrong'); return toast(ICON.sound, t('lcVoice')); } if (!segs.length) { Sound.play('wrong'); return toast(ICON.pencil, t('lcNeed')); }
    if (Lesson.on || World.busy) return; Sound.play('whoosh'); await toWhite(() => Lesson.start({ ...o, test: segs }));
  },

  /* ---------- Changing and adding ---------- */
  add(type) {
    type ||= { talk: 'c', convo: 'v', build: 'p', blank: 'p' }[this.kind] || 'w'; if (!type) return;
    return this.edit(type, null);
  },
  async edit(type, id, more = {}) {
    Sound.play('tap'); if (this.draft) this.back.push(this.draft); const D = this.draft = { type, id, y: Place.y, text: {}, busy: true, ...more }; open('creator'); Place.at(0);
    await Promise.all(Object.keys(LANGS).map(l => loadLang(l).catch(() => { }))); if (this.draft !== D) return; delete D.busy; const s = Live.d.seg;
    if (type === 'w' || type === 'p') {
      const x = id == null ? {} : Levels.item(type, id), bonus = this.bonus, key = type + id; D.fresh = id == null || id >= Levels.NEW; D.no = new Set(x.no || []); D.off = !!x.off; D.pic = id == null ? '' : PICS[id] === '-' ? '' : PICS[id]; D.kd = id == null ? 'kThing' : x.kd || KINDS.findLast(k => k[0] <= id)[1];
      D.st = id == null ? bonus || String(this.at) : Levels.star(type, id) === 7 ? Levels.chal(type, id) : String(Levels.star(type, id)); if (D.only) D.no = new Set(Levels.LINE);
      D.changed = !!s.items[key] || Object.values(s.text).some(q => q[key]); for (const l of this.keys()) { const T = this.text(l); if (T) D.text[l] = id == null ? ['', ''] : [T[type][id] || '', T[type === 'w' ? 'r' : 'pr']?.[id] || '']; } D.was = structuredClone(D.text);
    }
    if (type === 'c') { const x = id && Levels.talks().find(q => q[0] === id)[1]; D.fresh = !id || +id.slice(1) >= Levels.NEW; D.changed = !!s.talks[id]?.say; D.off = !!x?.off; D.at = x?.at || 'cafe'; D.hard = !!x?.hard || !id && +this.at > 3; D.say = x ? x.say.map(l => [l[0], l[1], l[2] || '', l[3] || '', l[4] || '', l[5] || '', [...l[6] || []]]) : [[null, null, '', '', '', '', []]]; }
    if (type === 'v') {
      const x = id && Levels.convos().find(q => q.id === id); D.fresh = !id || !Levels.files().convos.some(c => c.id === id); D.changed = !!s.convos[id]?.at || Object.values(s.text).some(q => Object.keys(q).some(k => k.startsWith(`cv.${id}.`))); D.off = !!s.convos[id]?.off; D.at = x?.at || 'street'; D.them = x?.them || ''; D.turns = x?.turns || 3; D.chal = new Set(x?.chal || (this.bonus ? [this.bonus] : [])); D.show = this.key();
      for (const l of this.keys()) { const T = this.text(l); if (T) { D.text[l] = {}; if (id) for (const k in T.cv) if (k.startsWith(id + '.')) D.text[l][k.slice(id.length + 1)] = T.cv[k]; } } D.was = structuredClone(D.text);
    }
    if (tabNow === 'creator') { open('creator'); Place.at(0); }
  },
  // Every language, the chosen one and the player's own first. The chosen version comes along when it isn't the plain language.
  keys() { const now = this.key(); return [...new Set([now, now.split('/')[0], S.lang, ...Object.keys(LANGS).sort((a, b) => langName(a).localeCompare(langName(b), uiLang()))])]; },
  close() { const D = this.draft; this.draft = this.back.pop() || null; if (tabNow === 'creator') { open('creator'); Place.at(D?.y || 0); } },
  form(b) {
    const D = this.draft, title = D.id == null ? t('lcAdd') : t('edGo'), kind = t(D.type === 'w' ? 'lcWord' : D.type === 'p' ? 'lcLine' : D.type === 'c' ? 'reply' : 'lcConvo');
    b.innerHTML = `<header class="phead lchead"><button class="btn small ghost" id="lcback">${ICON.back}<span>${esc(t('back'))}</span></button><h1>${esc(title)}</h1></header>${D.busy ? `<p class="note card-s">${esc(t('checking'))}</p>` : `<h2 class="sh">${esc(kind)}</h2><form class="lcform" novalidate>${{ w: () => this.wordForm(D), p: () => this.wordForm(D), c: () => this.talkForm(D), v: () => this.convoForm(D) }[D.type]()}${errLine}<div class="lcacts end">${D.id == null ? '' : D.fresh ? `<button type="button" class="btn red" data-act="del">${esc(t('lcDel'))}</button>` : `<button type="button" class="btn ${D.off ? 'go' : ''}" data-act="off">${esc(t(D.off ? 'adOn' : 'adOff'))}</button>${D.changed ? `<button type="button" class="btn ghost" data-act="reset">${esc(t('adReset'))}</button>` : ''}`}<button class="btn go" data-act="save" ${D.tr ? 'disabled' : ''}>${esc(t('save'))}</button></div></form>`}`;
    $('#lcback').onclick = () => { Sound.play('whoosh'); this.close(); }; if (D.busy) return; const f = $('.lcform', b); $('#lctr')?.addEventListener('click', () => this.translate()); $('#lcevery')?.addEventListener('change', e => { store.set('jargon:every', e.target.checked ? 1 : 0); Sound.play('pop'); }); f.onsubmit = e => { e.preventDefault(); this.save(f); };
    $$('[data-act]:not([data-act=save])', f).forEach(x => x.onclick = () => this.act(x.dataset.act)); if (D.type === 'c') this.talkWire(D, f); else if (D.type === 'v') this.convoWire(D, f); else this.wordWire(D, f);
  },
  again() { const y = Place.y; open('creator'); Place.at(y); },
  stars6: (now, more = []) => [...[1, 2, 3, 4, 5, 6].map(n => [String(n), n + '★']), ...more].map(([v, n]) => `<option value="${v}" ${v === now ? 'selected' : ''}>${esc(n)}</option>`).join(''),
  toggles: (name, list) => `<div class="lcchips wrap">${list.map(([k, n, on, dis]) => `<button type="button" data-${name}="${k}" aria-pressed="${!!on}" ${dis ? 'disabled' : ''}>${esc(n)}</button>`).join('')}</div>`,

  /* A word or a sentence */
  wordForm(D) {
    const w = D.type === 'w', kinds = w ? Levels.WORD : Levels.LINE, chal = D.fresh || Levels.CHAL.includes(D.st) ? Levels.CHAL.map(c => [c, this.chalName(c)]) : [], names = [...new Set(KINDS.map(k => k[1]))], keys = Object.keys(D.text), first = keys.slice(0, new Set([this.key(), this.key().split('/')[0], S.lang]).size), rest = keys.slice(first.length);
    const row = l => { const c = l.split('/')[0], [s, r] = D.text[l], T = this.text(l), rom = !!T[w ? 'r' : 'pr']; return `<div class="lctext"><label for="lt-${l}">${esc(this.keyName(l))}</label><input class="field" id="lt-${l}" data-t="${l}" lang="${c}" dir="${LANGS[c].rtl ? 'rtl' : 'ltr'}" maxlength="200" autocomplete="off" value="${esc(s)}">${rom ? `<input class="field rom" data-r="${l}" dir="ltr" maxlength="200" autocomplete="off" aria-label="${esc(this.keyName(l))}, ${esc(t('lcRom'))}" placeholder="${esc(t('lcRom'))}" value="${esc(r)}">` : ''}${!w && LANGS[c].join === '' ? `<small class="note">${esc(t('lcGaps'))}</small>` : ''}</div>`; };
    return `<div class="card-s lcfields">${w ? `<label>${esc(t('lcPict'))}<input class="field lcemoji" id="lcpic" maxlength="16" autocomplete="off" value="${esc(D.pic)}"></label><label>${esc(t('lcWhat'))}<select class="field" id="lckd">${names.map(k => `<option value="${k}" ${k === D.kd ? 'selected' : ''}>${esc(t(k))}</option>`).join('')}</select></label>` : ''}<label>${esc(t('lcFrom'))}<select class="field" id="lcst">${this.stars6(D.st, chal)}</select></label></div>
<h2 class="sh">${esc(t('lcUse'))}</h2><div class="card-s">${this.toggles('use', kinds.map(k => [k, t(this.NAME[k]), !D.no.has(k)]))}</div><h2 class="sh">${esc(t('lcText'))}</h2><div class="card-s"><p class="note">${esc(t('lcTextT'))}</p>${this.trBtn(D)}${first.map(row).join('')}<details ${D.open ? 'open' : ''}><summary><b>${esc(t('allLangs'))}</b><small></small></summary>${rest.map(row).join('')}</details></div>`;
  },
  wordWire(D, f) {
    if ($('#lcpic')) { $('#lcpic').oninput = e => { D.pic = e.target.value; }; $('#lckd').onchange = e => { D.kd = e.target.value; }; } $('#lcst').onchange = e => { D.st = e.target.value; };
    $$('[data-use]', f).forEach(x => x.onclick = () => { const k = x.dataset.use; D.no.has(k) ? D.no.delete(k) : D.no.add(k); Sound.play('pop'); x.setAttribute('aria-pressed', !D.no.has(k)); });
    $$('[data-t]', f).forEach(x => x.oninput = () => { D.text[x.dataset.t][0] = x.value; D.auto?.delete(x.dataset.t); }); $$('[data-r]', f).forEach(x => x.oninput = () => { D.text[x.dataset.r][1] = x.value; }); $('details', f).ontoggle = e => { D.open = e.target.open; };
  },
  /* A short conversation, line by line */
  talkForm(D) {
    const T = this.text(this.key()), N = DATA[S.lang], c = this.code(), say = i => i == null ? `<i class="lcmiss">${esc(t('choose'))}</i>` : this.line(T, c, i) + (c === S.lang ? '' : `<small>${this.line(N, S.lang, i)}</small>`), hold = (n, i, j, v) => `<button type="button" data-hold="${n}:${j}" aria-label="${esc(t(i))}"><small>${esc(t(i))}</small>${this.prop(v)}</button>`;
    return `<div class="card-s lcfields"><label>${esc(t('lcFrom'))}<select class="field" id="lchard"><option value="">3★</option><option value="1" ${D.hard ? 'selected' : ''}>4★</option></select></label><div class="lcat"><span>${esc(t('lcPlace'))}</span><button type="button" data-place aria-label="${esc(t('lcPlace'))}">${this.place(D.at)}</button></div></div>
${D.say.map((l, n) => `<div class="card-s lcline"><div class="lcnum"><b>${n + 1}</b>${D.say.length > 1 ? `<button type="button" class="btn small ghost" data-cut="${n}">${esc(t('lcDel'))}</button>` : ''}</div><span>${esc(t('lcThey'))}</span><button type="button" class="lcsay" data-say2="${n}:0">${say(l[0])}</button><span>${esc(t('lcYou'))}</span><button type="button" class="lcsay" data-say2="${n}:1">${say(l[1])}</button>
<span>${esc(t('lcWrong'))}</span><div class="lcwrong">${l[6].map(i => `<button type="button" class="wchip bad" data-unbad="${n}:${i}" aria-label="${esc(t('lcDel'))}">${this.line(T, c, i)} ×</button>`).join('')}<button type="button" class="btn small" data-bad="${n}">+</button>${!l[6].length && this.auto(D, l) ? `<small class="note">${esc(t('lcAuto'))}</small>` : ''}</div><div class="lchold">${hold(n, 'lcMine', 2, l[2])}${hold(n, 'lcMine', 5, l[5])}${hold(n, 'lcTheirs', 3, l[3])}</div></div>`).join('')}${D.say.length < 8 ? `<button type="button" class="btn wide" data-line>+ ${esc(t('lcMore'))}</button>` : ''}`;
  },
  // For questions and replies that are together in the app already, it knows itself which other replies don't fit.
  auto(D, l) { return Levels.files().chats.some(c => c.say.some(x => x[0] === l[0] && x[1] === l[1])); },
  talkWire(D, f) {
    $('#lchard').onchange = e => { D.hard = !!e.target.value; }; $('[data-place]', f).onclick = async () => { const v = await this.pickPlace(D.at); if (v) { D.at = v; this.again(); } };
    const on = (q, g) => $$(`[data-${q}]`, f).forEach(x => x.onclick = () => g(x.dataset[q])); on('line', () => { D.say.push([null, null, '', '', '', '', []]); Sound.play('pop'); this.again(); }); on('cut', n => { D.say.splice(+n, 1); Sound.play('off'); this.again(); });
    on('say2', async v => { const [n, j] = v.split(':').map(Number), l = D.say[n], got = await this.pickLine(j ? 'lcYou' : 'lcThey', l[j]); if (got === 'new') return this.edit('p', null, { only: 1, then: i => { l[j] = i; } }); if (got != null) { l[j] = got; l[6] = l[6].filter(i => i !== got); this.again(); } });
    on('bad', async n => { const l = D.say[+n], got = await this.pickLine('lcWrong', null); if (got === 'new') return this.edit('p', null, { only: 1, then: i => { l[6].push(i); } }); if (got != null && got !== l[0] && got !== l[1] && !l[6].includes(got)) { l[6].push(got); this.again(); } });
    on('unbad', v => { const [n, i] = v.split(':').map(Number); D.say[n][6] = D.say[n][6].filter(x => x !== i); Sound.play('off'); this.again(); }); on('hold', async v => { const [n, j] = v.split(':').map(Number), got = await this.pickProp(D.say[n][j]); if (got != null) { D.say[n][j] = got; this.again(); } });
  },
  /* A slang conversation: what is said, in one language at a time */
  convoForm(D) {
    const T = D.text[D.show] ||= {}, c = D.show.split('/')[0], dir = LANGS[c].rtl ? 'rtl' : 'ltr', full = l => this.whole(D, l), name = { ask: 'lcThey', good: 'lcGood', ok: 'lcOk', bad: 'lcBad' };
    return `<div class="card-s lcfields"><div class="lcat"><span>${esc(t('lcPlace'))}</span><button type="button" data-place aria-label="${esc(t('lcPlace'))}">${this.place(D.at)}</button></div><div class="lcat"><span>${esc(t('lcTheirs'))}</span><button type="button" data-them aria-label="${esc(t('lcTheirs'))}">${this.prop(D.them)}</button></div></div>
<h2 class="sh">${esc(t('lcAlso'))}</h2><div class="card-s">${this.toggles('chal', Levels.CHAL.map(k => [k, this.chalName(k), D.chal.has(k)]))}</div><h2 class="sh">${esc(t('lcText'))}</h2><div class="card-s"><p class="note">${esc(t('lcTextT'))}</p>${this.trBtn(D)}<label>${esc(t('lcLang'))}<select class="field" id="lcshow">${Object.keys(D.text).map(l => `<option value="${l}" ${l === D.show ? 'selected' : ''}>${full(l) ? '✓ ' : ''}${esc(this.keyName(l))}</option>`).join('')}</select></label>${LANGS[c].join === '' ? `<p class="note">${esc(t('lcGaps'))}</p>` : ''}</div>
${Array.from({ length: D.turns }, (_, n) => `<div class="card-s lcline"><div class="lcnum"><b>${n + 1}</b>${n && n === D.turns - 1 ? `<button type="button" class="btn small ghost" data-less>${esc(t('lcDel'))}</button>` : ''}</div>${Levels.PARTS.map(p => { const who = p.endsWith('A'); return `<label class="${who ? 'ans' : ''}">${esc(who ? t('lcThen') : t(name[p]))}<textarea class="field" rows="${who || p === 'ask' ? 2 : 1}" maxlength="200" lang="${c}" dir="${dir}" data-cv="${n}.${p}">${esc(T[`${n}.${p}`] || '')}</textarea></label>`; }).join('')}</div>`).join('')}${D.turns < 9 ? `<button type="button" class="btn wide" data-line>+ ${esc(t('lcMore'))}</button>` : ''}`;
  },
  whole: (D, l) => Array.from({ length: D.turns }, (_, n) => Levels.PARTS.every(p => D.text[l][`${n}.${p}`]?.trim())).every(Boolean),
  convoWire(D, f) {
    $('[data-place]', f).onclick = async () => { const v = await this.pickPlace(D.at); if (v) { D.at = v; this.again(); } }; $('[data-them]', f).onclick = async () => { const v = await this.pickProp(D.them); if (v != null) { D.them = v; this.again(); } };
    $$('[data-chal]', f).forEach(x => x.onclick = () => { const k = x.dataset.chal; D.chal.has(k) ? D.chal.delete(k) : D.chal.add(k); Sound.play('pop'); x.setAttribute('aria-pressed', D.chal.has(k)); }); $('#lcshow').onchange = e => { D.show = e.target.value; this.again(); };
    $$('[data-cv]', f).forEach(x => x.oninput = () => { D.text[D.show][x.dataset.cv] = x.value; D.auto?.delete(D.show); }); if ($('[data-line]', f)) $('[data-line]', f).onclick = () => { D.turns++; Sound.play('pop'); this.again(); }; if ($('[data-less]', f)) $('[data-less]', f).onclick = () => { D.turns--; Sound.play('off'); this.again(); };
  },
  /* Auto translate: fills in the other languages from the text that was just written, with the button or, when "edit all" is on, on every save */
  get every() { return !!store.get('jargon:every'); },
  trBtn(D) { return `<label class="srow lcevery"><span>${esc(t('trEdit'))}<small>${esc(t('trEditT'))}</small></span><input type="checkbox" role="switch" id="lcevery" ${this.every ? 'checked' : ''} ${D.tr ? 'disabled' : ''}><i></i></label><button type="button" class="btn wide lctr" id="lctr" ${D.tr ? 'disabled' : ''}>${ICON.chat}<span>${esc(D.tr ? t('trBusy', { n: D.tr[0], m: D.tr[1] }) : t('lcTr'))}</span></button>`; },
  // The languages whose text was typed in since the form was opened.
  typed(D) { return Object.keys(D.text).filter(l => JSON.stringify(D.text[l]) !== JSON.stringify(D.was[l]) && !D.auto?.has(l) && this.filled(D, l)); },
  filled(D, l) { return D.type === 'v' ? this.whole(D, l) : !!D.text[l][0].trim(); },
  // saving: part of a save, so it replaces what is there without asking, and says whether every language worked.
  async translate(saving) {
    const D = this.draft; if (D.tr || D.saving) return false; Sound.play('tap'); const v = D.type === 'v', all = Object.keys(D.text), full = l => this.filled(D, l), some = l => v ? Object.values(D.text[l]).some(s => s?.trim()) : full(l);
    // What was typed in just now counts first, then the language that is open, then the admin's own.
    const typed = this.typed(D), from = (typed.length ? typed : [...new Set([v ? D.show : this.key(), S.lang, ...all])].filter(l => D.text[l] && full(l)).slice(0, 1)).slice(0, 2); if (!from.length) { Sound.play('wrong'); toast(ICON.pencil, t('trSrc'), 3500); return false; }
    const sig = JSON.stringify(typed.map(l => D.text[l])); let to = all.filter(l => !l.includes('/') && !from.includes(l) && !typed.includes(l));
    if (saving) { if (D.sig === sig) to = to.filter(l => D.left.has(l)); if (!to.length) return true; } // only what didn't work the last time
    else if (to.some(some)) { const n = to.filter(l => !full(l)), y = await ask(`<h2>${esc(t('lcTr'))}</h2><p>${esc(t('trQ'))}</p>`, [[t('cancel'), 'ghost', 0], ...(n.length ? [[t('trEmpty'), '', 1]] : []), [t('trAll'), 'go', 2]]); if (!y || this.draft !== D) return false; if (y === 1) to = n; }
    if (!Translate.key && !await Translate.setup() || this.draft !== D) return false;
    const w = D.type === 'w', keys = v ? Array.from({ length: D.turns }, (_, n) => Levels.PARTS.map(p => `${n}.${p}`)).flat() : ['text'], items = l => Object.fromEntries(keys.map(k => [k, v ? D.text[l][k] : D.text[l][0]])), rom = v ? [] : to.filter(l => this.text(l)[w ? 'r' : 'pr']); let n = 0;
    D.auto ||= new Set(); D.sig = sig; D.left = new Set(to); D.tr = [0, to.length]; this.again(); const live = () => this.draft === D && tabNow === 'creator' && !!$('#lctr');
    const bad = await Translate.all(D.type, from.map(l => [l.split('/')[0], items(l)]), to, rom, got => { for (const l in got) { D.auto.add(l); D.left.delete(l); n++; if (v) for (const k of keys) D.text[l][k] = got[l][k][0]; else D.text[l] = got[l].text; } D.tr = [n, to.length]; if (live()) $('#lctr span').textContent = t('trBusy', { n, m: to.length }); });
    delete D.tr; if (!v && n) D.open = true; if (this.draft !== D) return false; if (live()) this.again(); if (!bad) { if (!saving) toast(ICON.tick, t('trOk'), 3500); return live(); }
    Sound.play('wrong'); toast(ICON.warn, t({ key: 'trBad', max: 'trMax' }[bad] || 'trPart'), 5000); if (bad === 'key') { store.del('jargon:gemini'); if (live()) await Translate.setup(); } return false;
  },
  /* Boxes to choose something */
  async grid(title, list, now, art) { let v = null; await ask(`<div class="adbox"><h2>${esc(t(title))}</h2><div class="lcgrid">${list.map(k => `<button type="button" data-v="${k}" class="${k === now ? 'on' : ''}" aria-label="${k || '–'}">${art(k)}</button>`).join('')}</div></div>`, [[t('cancel'), 'ghost', 0]], m => { $('.box', m).classList.add('big'); requestAnimationFrame(() => $('.on', m)?.scrollIntoView({ block: 'center' })); $$('[data-v]', m).forEach(x => x.onclick = () => { v = x.dataset.v; Sound.play('pop'); $('[data-b]', m).click(); }); }); return v; },
  pickPlace(now) { return this.grid('lcPlace', Object.keys(PLACES), now, this.place); },
  pickProp(now) { return this.grid('lcHold', ['', ...Object.keys(PROPS)], now, this.prop); },
  async pickLine(title, now) {
    let v = null; const T = this.text(this.key()), N = DATA[S.lang], c = this.code(), all = Levels.ids('p').filter(i => T.p[i] || N.p[i]).sort((a, b) => (b >= Levels.NEW) - (a >= Levels.NEW));
    await ask(`<div class="adbox"><h2>${esc(t(title))}</h2><input class="field" type="search" dir="auto" autocomplete="off" aria-label="${esc(t('fFind'))}" placeholder="${esc(t('fFind'))}"><button type="button" class="btn wide" data-v="new">+ ${esc(t('lcAdd'))}</button><div class="langs one"></div></div>`, [[t('cancel'), 'ghost', 0]], m => {
      const i = $('input', m), draw = () => { const q = i.value.trim().toLowerCase(); $('.langs', m).innerHTML = all.filter(p => !q || [T.p[p], N.p[p], T.p[p] && this.plain(T.p[p], c)].some(s => s?.toLowerCase().includes(q))).map(p => `<button type="button" data-v="${p}" class="${p === now ? 'on' : ''}"><b>${this.line(T, c, p)}</b>${c === S.lang ? '' : `<small>${this.line(N, S.lang, p)}</small>`}</button>`).join('') || `<p class="note">${esc(t('adNone'))}</p>`; };
      i.oninput = draw; draw(); i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); } }; $('.adbox', m).onclick = e => { const x = e.target.closest('[data-v]'); if (!x) return; v = x.dataset.v; Sound.play('pop'); $('[data-b]', m).click(); };
    }); return v == null || v === 'new' ? v : +v;
  },

  /* ---------- Saving ---------- */
  async save(f) {
    if (this.draft.saving || this.draft.tr) return; if (this.draft.type !== 'c' && this.every && this.typed(this.draft).length) { if (!await this.translate(true)) return; f = $('.lcform'); } const D = this.draft, bad = k => { $('.err', f).textContent = t(k); $('.err', f).scrollIntoView({ block: 'center' }); Sound.play('wrong'); }, flat = s => (s || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim(); let id = D.id, done;
    if (D.type === 'w' || D.type === 'p') {
      const type = D.type, w = type === 'w', got = Object.keys(D.text).filter(l => flat(D.text[l][0])); if (D.fresh ? new Set(got.map(l => l.split('/')[0])).size < 2 : Object.keys(D.text).some(l => D.was[l][0] && !flat(D.text[l][0]))) return bad(D.fresh ? 'lcNeed' : 'lcEmpty');
      const pic = D.pic.replace(/[<>&"'\s]/g, ''), kinds = w ? Levels.WORD : Levels.LINE, no = kinds.filter(k => D.no.has(k)), was = D.id == null ? null : { st: Levels.files().hard[id], pic: Levels.files().pics[id], kd: KINDS.findLast(k => k[0] <= id)[1] };
      done = await this.put(s => {
        id = D.id ?? s.n++; const key = type + id, x = {}, c = Levels.CHAL.includes(D.st); if (D.off) x.off = 1; if (no.length) x.no = no;
        if (D.fresh) { x.st = c ? 7 : +D.st; if (c) x.ch = D.st; } else { const file = w ? [1, 2, 3, 4, 5].find(k => id < TOP_WORD[k]) || 7 : was.st; if (!c && +D.st !== file) x.st = +D.st; } if (w) { if (D.fresh || (pic || '-') !== was.pic) x.pic = pic || '-'; if (D.fresh || D.kd !== was.kd) x.kd = D.kd; }
        if (Object.keys(x).length) s.items[key] = x; else delete s.items[key];
        for (const l in D.text) { const now = D.text[l].map(flat), old = D.was[l]; if (now[0] === flat(old[0]) && now[1] === flat(old[1])) continue; const B = l.includes('/') ? null : DATA[l].files; if (!now[0] || B && !D.fresh && now[0] === B[type][id] && now[1] === (B[w ? 'r' : 'pr']?.[id] || '')) { if (s.text[l]) delete s.text[l][key]; } else (s.text[l] ||= {})[key] = now[1] ? now : [now[0]]; }
      });
    }
    if (D.type === 'c') {
      if (D.say.some(l => l[0] == null || l[1] == null)) return bad('lcLines2'); if (D.say.some(l => !l[6].length && !this.auto(D, l))) return bad('lcWrong2');
      done = await this.put(s => { id = D.id || 'c' + s.n++; s.talks[id] = { at: D.at, say: D.say.map(l => [...l]), ...(D.hard ? { hard: 1 } : {}), ...(D.off ? { off: 1 } : {}) }; });
    }
    if (D.type === 'v') {
      const part = Object.keys(D.text).filter(l => this.whole(D, l)), broken = Object.keys(D.text).filter(l => !part.includes(l) && Object.values(D.was[l] || {}).some(Boolean)); if (new Set(part.map(l => l.split('/')[0])).size < 2) return bad('lcNeed'); if (broken.length) { D.show = broken[0]; this.again(); return toast(ICON.pencil, t('lcEmpty')); }
      done = await this.put(s => {
        id = D.id || 'x' + s.n++; const own = Levels.files().convos.find(c => c.id === id), x = { at: D.at, them: D.them, turns: D.turns, chal: Levels.CHAL.filter(k => D.chal.has(k)) }; if (!own || own.at !== x.at || (own.them || '') !== x.them || own.turns !== x.turns || (own.chal || []).slice().sort().join() !== x.chal.slice().sort().join()) s.convos[id] = { ...x, ...(D.off ? { off: 1 } : {}) }; else if (D.off) s.convos[id] = { off: 1 }; else delete s.convos[id];
        for (const l in D.text) for (let n = 0; n < 9; n++) for (const p of Levels.PARTS) { const k = `${n}.${p}`, key = `cv.${id}.${k}`, now = n < D.turns ? flat(D.text[l][k]) : '', old = flat(D.was[l]?.[k]); if (now === old) continue; const file = l.includes('/') ? null : DATA[l].files.cv?.[`${id}.${k}`]; if (!now || now === file) { if (s.text[l]) delete s.text[l][key]; } else (s.text[l] ||= {})[key] = [now]; }
      });
    }
    if (!done || this.draft !== D) return; D.then?.(id); this.close();
  },
  async act(k) {
    const D = this.draft, key = D.type + D.id; if (k === 'del' && !await ask(`<h2>${esc(t('lcDel'))}</h2><p>${esc(t('lcDelT'))}</p>`, [[t('cancel'), 'ghost', 0], [t('lcDel'), 'red', 1]])) return; Sound.play('tap');
    const ok = await this.put(s => {
      const wipe = test => { for (const l in s.text) for (const q of Object.keys(s.text[l])) if (test(q)) delete s.text[l][q]; };
      if (k === 'off') { const [o, id] = D.type === 'c' ? [s.talks, D.id] : D.type === 'v' ? [s.convos, D.id] : [s.items, key], x = o[id] ||= {}; if (D.off) delete x.off; else x.off = 1; if (!Object.keys(x).length) delete o[id]; }
      else if (D.type === 'c') delete s.talks[D.id]; else if (D.type === 'v') { delete s.convos[D.id]; wipe(q => q.startsWith(`cv.${D.id}.`)); } else { delete s.items[key]; wipe(q => q === key); }
    }); if (ok && this.draft === D) this.close();
  },

  /* ---------- The people in levels, see js/npcs.js ---------- */
  npcPage(b) {
    const all = Npcs.all, card = n => `<button type="button" class="npc" data-npc="${n.id}">${avatar(n.av)}<b dir="auto">${esc(n.name)}</b><small>${ICON.sound}${esc(t(n.v === 'm' ? 'npcMale' : 'npcFem'))}</small></button>`;
    const part = (g, k) => { const l = all.filter(n => n.g === g); return `<div class="ptitle"><h2>${esc(t(k))} <small dir="ltr">${g === 's' ? l.length : `${l.length}/${Npcs.MAX}`}</small></h2>${g === 's' ? '' : `<button class="btn go small" data-new="${g}" ${l.length < Npcs.MAX ? '' : 'disabled'}>+ ${esc(t('lcAdd'))}</button>`}</div>${g === 's' ? `<p class="sub">${esc(t('npcSpecT'))}</p>` : ''}<div class="npcs">${l.map(card).join('')}</div>`; };
    b.innerHTML = `<header class="phead lchead"><button class="btn small ghost" id="lcback">${ICON.back}<span>${esc(t('back'))}</span></button><h1>${esc(t('npcTab'))}</h1></header><p class="note card-s">${esc(t('npcNote'))} ${esc(t('lcLive'))}</p>${part('m', 'npcMale')}${part('f', 'npcFem')}${part('s', 'npcSpec')}`;
    $('#lcback').onclick = () => { this.people = false; Sound.play('whoosh'); open('creator'); Place.at(0); };
    $$('[data-npc]', b).forEach(x => x.onclick = () => this.npcEdit(all.find(n => n.id === x.dataset.npc))); $$('[data-new]', b).forEach(x => x.onclick = () => this.npcEdit({ id: null, g: x.dataset.new, name: '', v: x.dataset.new, av: Npcs.look(stranger()) }));
  },
  npcEdit(n) { Sound.play('tap'); this.draft = { type: 'n', y: Place.y, ...structuredClone(n) }; open('creator'); Place.at(0); },
  npcForm(b) {
    const D = this.draft, special = D.g === 's', chips = [['m', 'npcMale'], ['f', 'npcFem']];
    b.innerHTML = `<header class="phead lchead"><button class="btn small ghost" id="lcback">${ICON.back}<span>${esc(t('back'))}</span></button><h1>${esc(special ? D.name : D.id ? t('edGo') : t('lcAdd'))}</h1></header><form class="lcform npcform" novalidate><div class="card-s npcshow"><div class="edview">${model(D.av)}</div>${special ? `<b class="npcname">${esc(D.name)}</b>` : ''}<button type="button" class="btn wide" id="npclook">${ICON.shirt}<span>${esc(t('npcLook'))}</span></button></div>
<div class="card-s lcfields">${special ? '' : `<label>${esc(t('npcName'))}<input class="field" id="npcname" maxlength="24" autocomplete="off" dir="auto" value="${esc(D.name)}"></label>`}<div class="npcvoice"><span>${esc(t('npcVoice'))}</span><div class="lcchips wrap" role="radiogroup" aria-label="${esc(t('npcVoice'))}">${chips.map(([v, k]) => `<button type="button" role="radio" data-voice="${v}" aria-checked="${D.v === v}">${esc(t(k))}</button>`).join('')}<button type="button" class="btn small" id="npchear" aria-label="${esc(t('listen'))}">${ICON.sound}</button></div></div></div>${errLine}
<div class="lcacts end">${D.id && !special ? `<button type="button" class="btn red" data-n="del">${esc(t('lcDel'))}</button>` : ''}${D.changed ? `<button type="button" class="btn ghost" data-n="reset">${esc(t('adReset'))}</button>` : ''}<button type="button" class="btn" data-n="try">${ICON.play}<span>${esc(t('lcTry'))}</span></button><button class="btn go">${esc(t('save'))}</button></div></form>`;
    const hear = () => { const c = this.code(), T = this.text(this.key()), x = Levels.talks()[0][1].say[0][0]; if (!Voice.say(this.plain(T.p[x], c), c, 0, T.voice, D.v)) { Sound.play('wrong'); toast(ICON.sound, t('lcVoice')); } };
    $('#lcback').onclick = () => { Sound.play('whoosh'); this.close(); }; $('#npchear').onclick = hear; if ($('#npcname')) $('#npcname').oninput = e => { D.name = e.target.value; };
    $$('[data-voice]', b).forEach(x => x.onclick = () => { D.v = x.dataset.voice; $$('[data-voice]', b).forEach(q => q.setAttribute('aria-checked', q === x)); hear(); });
    $('#npclook').onclick = async () => { const av = structuredClone(D.av); Sound.play('tap'); if (await ask('<div id="mded"></div>', [[t('cancel'), 'ghost', 0], [t('done'), 'go', 1]], m => { $('.box', m).classList.add('big'); editor($('#mded'), av, 'clothes', Npcs.items); }) && this.draft === D) { D.av = Npcs.look(av); this.again(); } };
    $$('[data-n]', b).forEach(x => x.onclick = () => this.npcAct(x.dataset.n)); $('.npcform', b).onsubmit = e => { e.preventDefault(); this.npcAct('save'); };
  },
  // Trying someone out: a short conversation with them, just as they are in the form right now.
  async npcAct(k) {
    const D = this.draft; if (D.saving) return;
    if (k === 'try') { const L = this.view(), c = Levels.talks().find(([, x]) => !x.off && x.say.some(l => [l[0], l[1]].every(i => L.T.p[i] && L.N.p[i])))?.[1]; if (!c || Lesson.on || World.busy) return; const chat = {}, segs = c.say.filter(l => [l[0], l[1]].every(i => L.T.p[i] && L.N.p[i])).map(l => ({ k: 'talk', x: l, at: l[4] || c.at, chat })); Sound.play('whoosh'); return toWhite(() => Lesson.start({ lang: L.lang, ver: L.lang === this.lang ? this.ver : '', stars: 3, cont: '', test: segs, npc: { id: D.id, v: D.v, av: Npcs.look(D.av) } })); }
    if (k === 'del') { if (Npcs.all.filter(n => n.g !== 's').length < 2) { Sound.play('wrong'); return toast(ICON.warn, t('npcLast')); } if (!await ask(`<h2>${esc(t('lcDel'))}</h2><p>${esc(t('lcDelT'))}</p>`, [[t('cancel'), 'ghost', 0], [t('lcDel'), 'red', 1]])) return; }
    const id = D.id || 'n' + Date.now().toString(36), base = Npcs.BASE[id], name = Npcs.name(D.name) || base?.name || `NPC ${Npcs.all.filter(n => n.g === D.g).length + 1}`, av = Npcs.look(D.av); D.saving = true; let full = false;
    const ok = await Admin.put(d => {
      const l = d.npc ||= {}; full = false; if (k === 'reset') delete l[id]; else if (k === 'del') { if (base) l[id] = { off: 1 }; else delete l[id]; }
      else { l[id] = base ? { name, v: D.v, av } : { g: D.g, name, v: D.v, av }; if (!Npcs.clean(l)[id]) { full = true; delete l[id]; } } // another admin was faster
    }); delete D.saving; if (full) { Sound.play('wrong'); return toast(ICON.warn, t('npcFull', { n: Npcs.MAX }), 4000); } if (ok && this.draft === D) this.close();
  },
};
function panelCreator(b) {
  const C = Creator; if (!isAdmin) return open('map'); if (!C.lang) { C.lang = S.learn && LANGS[S.learn.lang].of !== 'zh' ? S.learn.lang : S.lang === 'en' ? 'es' : 'en'; C.ver = verList(C.lang)[0]?.id || ''; } if (C.draft && C.draft.type !== 'n') return C.form(b);
  const need = [C.code(), C.lang, S.lang].filter(l => !DATA[l]); if (!need.length) return C.draft ? C.npcForm(b) : C.people ? C.npcPage(b) : C.browse(b);
  b.innerHTML = `<header class="phead"><h1>${esc(t('creator'))}</h1></header><p class="note card-s">${esc(t('checking'))}</p>`; const now = C.key(); Promise.all(need.map(loadLang)).then(() => { if (tabNow === 'creator' && C.key() === now) open('creator'); }, () => { if (tabNow === 'creator') $('.note', b).textContent = t('netErr'); });
}
