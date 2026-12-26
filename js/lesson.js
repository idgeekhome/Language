// Levels. Every level is put together fresh: only its star count (how hard it is) is fixed.
'use strict';
const PICS = '💧 🍞 🍎 🥛 ☕ 🍵 🥚 🐟 🍚 🧀 🥩 🍌 🐱 🐶 🐦 🐴 🐮 🦁 ☀️ 🌙 ⭐ 🌳 🌸 🔥 👨 👩 👦 👧 👶 🧑‍🤝‍🧑 🏠 🚗 📖 📱 🚪 🔑 1 2 3 4 5 6 7 8 9 10 🟥 🟦 🟩 🟨 ⬛ ⬜ ✋ 👁️ ❤️ 🦶 👂 👃 👄 🦷 👔 👟 👒 👓 ☂️ 👜 🪑 - 🛏️ 🪟 🕐 💰 🚆 🚌 ✈️ ⛵ 🚲 🛣️ 🏫 🏥 🏪 🍽️ 🏨 🏖️ 🌧️ ❄️ 💨 ☁️ ⛰️ 🏞️ 🌅 🌃 🧑‍⚕️ 🧑‍🏫 👮 🧑‍🎓'.split(' ');
// What someone says -> the reply that fits (phrase numbers, counted from 0).
const TALKS = [[2, 3], [4, 5], [5, 6], [8, 9], [7, 43], [12, 13], [14, 15], [16, 17], [18, 19], [20, 21], [22, 23], [25, 26], [27, 28], [31, 32], [34, 35], [37, 38], [39, 40], [41, 42]];
const ALSO_FITS = { 14: [28], 27: [15], 4: [6], 2: [6], 5: [5], 25: [13], 12: [26] };
const TOP_PHRASE = [12, 22, 33, 44], TOP_WORD = [48, 72, 96, 96];
const SECS = { new: 9, pic: 6, choose: 7, back: 7, match: 15, listen: 8, spell: 13, type: 15, build: 15, blank: 10, talk: 11 };
const MIX = {
  1: ['pic', 'choose', 'talk', 'match', 'back', 'listen', 'spell'],
  2: ['pic', 'choose', 'talk', 'build', 'match', 'listen', 'spell', 'blank', 'back', 'talk'],
  3: ['talk', 'build', 'type', 'listen', 'blank', 'spell', 'match', 'talk', 'back', 'build', 'choose'],
  4: ['talk', 'type', 'build', 'blank', 'listen', 'build', 'talk', 'spell', 'type', 'match', 'back'],
};
const graphemes = s => { try { return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)].map(x => x.segment); } catch { return Array.from(s); } };
const bare = s => s.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}]/gu, '').replace(/\s+/g, ' ').trim();
const loose = s => bare(s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[ʿʾ]/g, '').replace(/ı/g, 'i').replace(/đ/g, 'd').replace(/ß/g, 'ss').replace(/œ/g, 'oe'));
const showP = (code, i) => { const s = DATA[code].p[i]; return LANGS[code].join === '' ? s.replace(/ /g, '') : s; };
const tx = (s, code, cls = '') => `<span class="${cls}" lang="${code}" dir="${LANGS[code].rtl ? 'rtl' : 'ltr'}">${esc(s)}</span>`;
const picHtml = i => /^\d+$/.test(PICS[i]) ? `<b class="num">${PICS[i]}</b>` : PICS[i];

const Lesson = {
  on: false,
  async start({ lang, stars, cont }) {
    await Promise.all([loadLang(lang), loadLang(S.lang)]);
    Object.assign(this, { lang, stars, cont, on: true, i: 0, right: 0, wrong: 0, combo: 0, best: 0, hinted: false, met: [], talks: 0, waiting: false, learned: new Set() });
    this.T = DATA[lang]; this.N = DATA[S.lang]; this.prog = S.prog[lang] ||= { n: 0, w: {} };
    this.segs = this.plan(); this.total = this.segs.filter(s => s.k !== 'new').length; this.goals = this.makeGoals();
    this.who = stranger(); this.used = 0; this.last = performance.now(); clearInterval(this.clock); this.clock = setInterval(() => this.tick(), 250);
    const el = $('#lesson'); el.hidden = false; el.innerHTML = `<header class="lhead"><button class="cloudbtn round" id="lquit" aria-label="${esc(t('quit'))}">${cloudShape(66, 58)}${ICON.back}</button><div class="bar" role="progressbar"><i></i></div><div class="goals" aria-label="${esc(t('bonus'))}">${this.goals.map(g => `<span class="goal" data-g="${g.k}" title="${esc(g.text)}">${ICON[g.k]}<em>${esc(g.text)}</em></span>`).join('')}</div></header><main id="lbody"></main><footer id="lfoot"></footer>`;
    applyDir(); this.goalsDraw(); this.show();
  },
  plan() {
    const st = this.stars, n = [0, 5 + rnd(4), 10 + rnd(5), 16 + rnd(6), 23 + rnd(8)][st], seen = this.prog.w;
    // Words: some new ones, some the player has met least, a few at random.
    const pool = shuffle([...Array(TOP_WORD[st - 1]).keys()].filter(i => this.T.w[i] !== this.N.w[i] || Math.random() < .2)), fresh = pool.filter(i => !seen[i]), known = pool.filter(i => seen[i]).sort((a, b) => seen[a] - seen[b]);
    const want = [0, 6, 9, 14, 18][st], nNew = Math.min(fresh.length, Math.ceil(want * (known.length > want ? .4 : .75)));
    this.words = fresh.slice(0, nNew).concat(known.slice(0, want - nNew)); if (this.words.length < 5) this.words = pool.slice(0, 6);
    const lo = st > 2 ? TOP_PHRASE[st - 3] : 0, ph = shuffle([...Array(TOP_PHRASE[st - 1]).keys()].filter(i => i >= lo)); this.phrases = ph.slice(0, 4 + st * 3);
    this.talkPool = shuffle(TALKS.filter(p => Math.max(...p) < TOP_PHRASE[st - 1] && (st < 3 || Math.max(...p) >= lo))); if (this.talkPool.length < 3) this.talkPool = shuffle(TALKS.filter(p => Math.max(...p) < TOP_PHRASE[st - 1]));
    let bag = [], out = [], prev = ''; const canHear = Voice.can(this.lang);
    while (out.length < n) {
      if (!bag.length) bag = shuffle(MIX[st]).filter(k => k !== 'listen' || canHear);
      let j = bag.findIndex(k => k !== prev); if (j < 0) { bag = []; prev = ''; continue; } prev = bag.splice(j, 1)[0]; out.push(prev);
    }
    if (!out.includes('talk')) out[1 + rnd(out.length - 1)] = 'talk';
    let w = 0, p = 0, q = 0; const W = () => this.words[w++ % this.words.length], P = () => this.phrases[p++ % this.phrases.length];
    const segs = out.map(k => {
      if (k === 'talk') return { k, pair: this.talkPool[q++ % this.talkPool.length] };
      if (k === 'match') { const s = new Set(); while (s.size < Math.min(4 + (st > 2), this.words.length)) s.add(W()); return { k, ws: [...s] }; }
      if (k === 'build' || k === 'blank') { let x = P(), g = 0; while (this.tokens(x).length < (k === 'build' ? 2 : 3) && g++ < 50) x = P(); return { k: this.tokens(x).length < 2 ? 'choose' : k, ...(this.tokens(x).length < 2 ? { w: W() } : { p: x }) }; }
      if (k === 'pic') { let x = W(), g = 0; while (PICS[x] === '-' && g++ < 20) x = W(); return PICS[x] === '-' ? { k: 'choose', w: x } : { k, w: x }; }
      if (k === 'spell') { let x = W(), g = 0; while (graphemes(this.T.w[x]).length > 11 && g++ < 30) x = W(); return { k, w: x }; }
      if (k === 'type' && st === 4 && Math.random() < .4) { const short = this.phrases.filter(x => showP(this.lang, x).length < 26); if (short.length) return { k, p: pick(short) }; }
      if ((k === 'choose' || k === 'listen' || k === 'back') && st > 1 && Math.random() < .2 * st) return { k, p: P() };
      return { k, w: W() };
    });
    // Teach new words just before they are first used.
    const taught = new Set(Object.keys(seen).map(Number)), res = [];
    for (let i = 0; i < segs.length; i++) {
      const need = s => s ? (s.ws || (s.w != null ? [s.w] : [])).filter(x => !taught.has(x)) : [], a = need(segs[i]);
      if (a.length) { const g = new Set(a); for (let j = i + 1; j < segs.length && g.size < 4; j++) for (const x of need(segs[j])) if (g.size < 4) g.add(x); g.forEach(x => taught.add(x)); res.push({ k: 'new', ws: [...g] }); }
      res.push(segs[i]);
    }
    return res;
  },
  tokens(i) { return this.T.p[i].split(' ').filter(Boolean); },
  makeGoals() {
    const n = this.total, st = this.stars, combo = Math.min([0, 4, 7, 11, 16][st], n - 1), g = [{ k: 'gPerfect', text: t('oPerfect') }, { k: 'gCombo', n: combo, text: t('oCombo', { n: combo }) }];
    this.limit = st > 2 ? Math.round(this.segs.reduce((s, x) => s + SECS[x.k], 0) * (st === 3 ? 1.1 : .95) / 5) * 5 : 0;
    if (this.limit) g.unshift({ k: 'gTime', text: t('oTime', { n: this.limit }) }); if (st !== 3) g.push({ k: 'gHint', text: t('oHint') }); return g;
  },
  goalState(k) { return k === 'gPerfect' ? (this.wrong ? -1 : 0) : k === 'gHint' ? (this.hinted ? -1 : 0) : k === 'gCombo' ? (this.best >= this.goals.find(g => g.k === k).n ? 1 : 0) : this.used > this.limit ? -1 : 0; },
  goalsDraw() { for (const g of this.goals) { const e = $(`[data-g=${g.k}]`), s = this.goalState(g.k); if (!e) return; e.classList.toggle('lost', s < 0); e.classList.toggle('won', s > 0); if (g.k === 'gTime') { const l = Math.max(0, Math.ceil(this.limit - this.used)); $('em', e).textContent = Math.floor(l / 60) + ':' + String(l % 60).padStart(2, '0'); e.classList.toggle('low', l < 15 && l > 0); } else if (g.k === 'gCombo' && s < 1) $('em', e).textContent = `${this.combo}/${g.n}`; } },
  tick() { const now = performance.now(), d = (now - this.last) / 1000; this.last = now; if (!this.on || this.waiting || document.hidden || $('#modal.open')) return; const was = Math.ceil(this.limit - this.used); this.used += Math.min(d, 1); const is = Math.ceil(this.limit - this.used); if (this.limit && is < 10 && is >= 0 && is !== was) Sound.play('tick'); this.goalsDraw(); },

  // --- drawing one segment ---
  say(text) { return Voice.say(text, this.lang); },
  sayBtn: () => `<button class="say" data-say aria-label="${esc(t('listen'))}">${ICON.sound}</button>`,
  bubble(html, who = 'you', o = {}) { return `<div class="scene one ${who}">${avatar(who === 'you' ? S.av : this.who, { cls: 'idle' })}<div class="bub">${o.say ? this.sayBtn() : ''}<div>${html}</div></div></div>`; },
  opts(list, code, right, cls = '') { return `<div class="opts ${cls}">${list.map((o, i) => `<button class="opt" data-v="${o.v}">${o.pic ? `<span class="pic">${o.pic}</span>` : ''}${tx(o.s, code)}${o.r ? `<small>${esc(o.r)}</small>` : ''}</button>`).join('')}</div>`; },
  others(key, i, n, arr, pool) { const out = [i], seen = new Set([bare(arr[i])]), alt = key === 'w' ? this.N.w : null; for (const x of shuffle(pool)) { if (out.length > n) break; if (x === i || seen.has(bare(arr[x])) || alt && bare(alt[x]) === bare(alt[i]) || bare(this.T[key][x]) === bare(this.T[key][i])) continue; seen.add(bare(arr[x])); out.push(x); } return shuffle(out); },
  near(i) { const g = Math.floor(i / 12) * 12; return [...Array(12).keys()].map(x => x + g).concat(this.words, [...Array(TOP_WORD[this.stars - 1]).keys()]); },
  show() {
    const s = this.seg = this.segs[this.i]; if (!s) return this.finish();
    const { T, N, lang: L, stars } = this, nat = S.lang, B = $('#lbody'), rom = (k, i) => T[k === 'w' ? 'r' : 'pr'] ? T[k === 'w' ? 'r' : 'pr'][i] : '';
    this.picked = null; this.waiting = false; this.speak = null; this.answer = null; let title = '', h = '';
    const isP = s.p != null, key = isP ? 'p' : 'w', idx = isP ? s.p : s.w, tw = isP ? showP(L, idx) : T.w[idx], nw = isP ? showP(nat, idx) : N.w[idx];
    if (s.k === 'new') { title = t('newWords'); h = `<div class="cards">${s.ws.map((w, i) => `<button class="card" data-word="${w}" style="--i:${i}"><span class="pic">${PICS[w] === '-' ? '💬' : picHtml(w)}</span>${tx(T.w[w], L, 'big')}${rom('w', w) ? `<small>${esc(rom('w', w))}</small>` : ''}${tx(N.w[w], nat, 'mean')}</button>`).join('')}</div>`; }
    if (s.k === 'pic') { title = t('pickPic', { x: nw }); const o = this.others('w', idx, 3, T.w, this.near(idx).filter(x => PICS[x] !== '-')); this.answer = String(idx); this.speak = tw; h = this.opts(o.map(x => ({ v: x, s: T.w[x], r: rom('w', x), pic: picHtml(x) })), L, idx, 'pics'); }
    if (s.k === 'choose' || s.k === 'back') {
      title = t('choose'); const toNat = s.k === 'choose', arr = toNat ? N : T, pool = isP ? [...Array(TOP_PHRASE[stars - 1]).keys()] : this.near(idx), o = this.others(key, idx, isP ? 2 : 3, arr[key], pool); this.answer = String(idx); this.speak = tw;
      h = this.bubble(toNat ? tx(tw, L, 'big') + (rom(key, idx) ? `<small>${esc(rom(key, idx))}</small>` : '') : tx(nw, nat, 'big'), Math.random() < .5 ? 'you' : 'them', { say: toNat && Voice.can(L) }) + this.opts(o.map(x => ({ v: x, s: isP ? showP(toNat ? nat : L, x) : arr.w[x], r: toNat ? '' : rom(key, x) })), toNat ? nat : L, idx);
      if (toNat) this.auto = tw;
    }
    if (s.k === 'listen') { title = t('listen'); const o = this.others(key, idx, 3, T[key], isP ? [...Array(TOP_PHRASE[stars - 1]).keys()] : this.near(idx)); this.answer = String(idx); this.auto = this.speak = tw; h = `<div class="hear"><button class="say huge" data-say aria-label="${esc(t('listen'))}">${ICON.sound}</button></div>` + this.opts(o.map(x => ({ v: x, s: isP ? showP(L, x) : T.w[x], r: '' })), L, idx); }
    if (s.k === 'match') {
      title = t('match'); const ws = s.ws.filter((w, i) => s.ws.findIndex(x => bare(T.w[x]) === bare(T.w[w]) || bare(N.w[x]) === bare(N.w[w])) === i); this.pairsLeft = ws.length; this.slips = 0;
      const col = (a, code, side) => `<div>${a.map(w => `<button class="opt" data-side="${side}" data-w="${w}">${tx(code === L ? T.w[w] : N.w[w], code)}${code === L && rom('w', w) ? `<small>${esc(rom('w', w))}</small>` : ''}</button>`).join('')}</div>`; h = `<div class="match">${col(shuffle(ws), nat, 'n')}${col(shuffle(ws), L, 't')}</div>`;
    }
    if (s.k === 'spell') {
      title = t('spell'); const g = graphemes(tw).filter(c => c !== ' '), extra = shuffle(shuffle(this.near(idx)).slice(0, 5).flatMap(x => graphemes(T.w[x])).filter(c => c !== ' ' && c !== '-' && !g.includes(c))).slice(0, clamp(6 - g.length, 1, 3) + (stars > 2)); this.answer = g.join(''); this.want = g; this.speak = tw;
      h = this.bubble(`${PICS[idx] !== '-' ? `<span class="pic">${picHtml(idx)}</span>` : ''}${tx(nw, nat, 'big')}${rom('w', idx) && stars < 3 ? `<small>${esc(rom('w', idx))}</small>` : ''}`, 'you') + this.tray(g.concat(extra), L, 'letters');
    }
    if (s.k === 'build') { title = t('build'); const tk = this.tokens(idx), bad = shuffle(this.phrases.filter(x => x !== idx).flatMap(x => this.tokens(x)).filter(x => /[\p{L}]/u.test(x) && !tk.some(y => bare(x) === bare(y)))).slice(0, stars < 3 ? 2 : 3); this.answer = tk.join('\u0001'); this.want = tk; this.speak = tw; h = this.bubble(tx(nw, nat, 'big'), 'them') + this.tray(tk.concat([...new Set(bad)]), L, 'words'); }
    if (s.k === 'blank') {
      title = t('blank'); const tk = this.tokens(idx), can = tk.map((x, i) => i).filter(i => /\p{L}/u.test(tk[i])), hole = pick(can), strip = x => x.replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, ''), good = strip(tk[hole]), seen = new Set([bare(good)]), o = [good];
      for (const x of shuffle([...Array(TOP_PHRASE[stars - 1]).keys()].flatMap(i => this.tokens(i)))) { const c = strip(x); if (o.length > 3) break; if (!/\p{L}/u.test(c) || seen.has(bare(c))) continue; seen.add(bare(c)); o.push(c); }
      this.answer = good; this.speak = tw; const gap = LANGS[L].join === '' ? '' : ' ', [pre, post] = tk[hole].split(good);
      h = this.bubble(tx(nw, nat, 'big'), 'them') + `<p class="gap" lang="${L}" dir="${LANGS[L].rtl ? 'rtl' : 'ltr'}">${esc(tk.slice(0, hole).join(gap))}${gap}${esc(pre || '')}<u></u>${esc(post || '')}${gap}${esc(tk.slice(hole + 1).join(gap))}</p>` + this.opts(shuffle(o).map(x => ({ v: esc(x), s: x })), L, good, 'small');
    }
    if (s.k === 'type') { const own = langName(L); title = t('type', { x: own }); this.speak = tw; h = this.bubble(tx(nw, nat, 'big'), 'you') + `<input id="ltype" class="field" dir="auto" lang="${L}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="${esc(title)}">`; }
    if (s.k === 'talk') {
      title = t('reply'); let guest = ''; if (!s.review) { this.talks++; if (Math.random() < .005) { guest = pick(Object.keys(GUESTS)); this.met.push(guest); this.who = GUESTS[guest]; } else if (this.talks > 1 || !this.who) this.who = stranger(); }
      const [a, b] = s.pair, no = new Set([b, a, ...(ALSO_FITS[a] || [])]), o = [b]; for (const [, x] of shuffle(TALKS.filter(p => Math.max(...p) < Math.max(22, TOP_PHRASE[stars - 1])))) { if (o.length > 2) break; if (!no.has(x)) { no.add(x); o.push(x); } }
      this.answer = String(b); this.speak = showP(L, b); this.auto = showP(L, a); const m = i => rom('p', i);
      h = `<div class="scene two ${guest ? 'guest' : ''}"><div class="side you">${avatar(S.av, { cls: 'idle' })}<div class="bub mine" hidden></div></div><div class="side them">${avatar(this.who, { cls: 'idle' })}${guest ? `<b class="gname">${guest}</b>` : ''}<div class="bub">${Voice.can(L) ? this.sayBtn() : ''}<div>${tx(showP(L, a), L, 'big')}${m(a) ? `<small>${esc(m(a))}</small>` : ''}<span class="hinttext" hidden>${tx(showP(nat, a), nat)}</span></div></div></div></div>` + this.opts(shuffle(o).map(x => ({ v: x, s: showP(L, x), r: m(x) })), L, b);
      if (guest) { S.st.meet[guest] = 1; setTimeout(() => { Sound.play('win'); confetti(); checkAch(); save(); }, 500); }
    }
    const done = this.segs.slice(0, this.i).length; $('.bar i', $('#lesson')).style.width = 100 * done / this.segs.length + '%';
    B.innerHTML = `<section class="seg s-${s.k}"><h2 data-ui>${esc(title)}</h2>${h}</section>`; B.scrollTop = 0; this.foot(); applyDir();
    if (s.k === 'type') setTimeout(() => $('#ltype')?.focus({ preventScroll: true }), 350);
    if (this.auto) { const a = this.auto; this.auto = null; setTimeout(() => this.seg === s && this.talk(s.k === 'talk' ? '.them' : '.scene', a), 420); }
  },
  tray(tiles, code, cls) { const d = LANGS[code].rtl ? 'rtl' : 'ltr'; return `<div class="slots ${cls}" dir="${d}" lang="${code}"></div><div class="tiles ${cls}" dir="${d}" lang="${code}">${shuffle(tiles).map((x, i) => `<button class="tile" data-i="${i}" data-x="${esc(x)}">${esc(x)}</button>`).join('')}</div>`; },
  foot() { const s = this.seg, needs = s.k !== 'new' && s.k !== 'match'; $('#lfoot').className = ''; $('#lfoot').innerHTML = `<div class="inner">${needs ? `<button class="btn ghost" id="lhint">${ICON.gHint}<span>${esc(t('hint'))}</span></button>` : '<span></span>'}<button class="btn go" id="lcheck" ${needs || s.k === 'match' ? 'disabled' : ''}>${esc(needs ? t('check') : t('cont'))}</button></div>`; },
  // Moves the speaker's mouth while the voice (or the little talking sounds) plays.
  talk(sel, text) {
    const av = $(`${sel} .av`, $('#lbody')), n = clamp(Math.round(text.length / 2.5), 3, 16); if (av) { av.classList.add('talking'); setTimeout(() => av.classList.remove('talking'), n * 110); }
    if (!this.say(text)) for (let i = 0; i < n; i++) setTimeout(() => Sound.play('talk', i % 4), i * 105);
  },
  value() { const s = this.seg; if (s.k === 'type') return $('#ltype').value; if (s.k === 'spell') return $$('.slots .tile').map(e => e.dataset.x).join(''); if (s.k === 'build') return $$('.slots .tile').map(e => e.dataset.x).join('\u0001'); return this.picked; },
  ready() { const v = this.value(); $('#lcheck').disabled = !v || !v.trim(); },
  click(e) {
    const b = e.target.closest('button'); if (!b || !this.on) return; const s = this.seg;
    if (b.id === 'lquit') return this.quit(); if (b.id === 'lcheck') return this.waiting || s.k === 'new' ? this.next() : this.check();
    if (b.dataset.say != null) return this.talk(s.k === 'talk' ? '.them' : '.scene', s.k === 'talk' ? showP(this.lang, s.pair[0]) : this.speak);
    if (b.dataset.word) { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); if (!this.say(this.T.w[b.dataset.word])) Sound.play('talk', 2); return; }
    if (this.waiting) return; if (b.id === 'lhint') return this.hint();
    if (b.dataset.side) return this.pair(b);
    if (b.classList.contains('opt')) { $$('.opt').forEach(o => o.classList.toggle('on', o === b)); this.picked = b.dataset.v; if (s.k === 'blank') $('.gap u').textContent = b.dataset.v; Sound.play('tile'); if (s.k === 'pic' || s.k === 'back') this.say($('span[lang]', b).textContent); return this.ready(); }
    if (b.classList.contains('tile')) { const slots = $('.slots'), tray = $('.tiles'); if (b.parentNode === slots) { b.classList.remove('in'); const g = $(`.ghost[data-g="${b.dataset.i}"]`); g ? g.replaceWith(b) : tray.append(b); Sound.play('off'); } else { const g = document.createElement('span'); g.className = 'ghost'; g.dataset.g = b.dataset.i; g.textContent = b.dataset.x; b.replaceWith(g); slots.append(b); b.classList.add('in'); Sound.play('tile', slots.children.length); } this.ready(); }
  },
  pair(b) {
    if (b.classList.contains('gone')) return; const a = $('.match .on'); if (a === b) return b.classList.remove('on');
    if (!a || a.dataset.side === b.dataset.side) { a?.classList.remove('on'); b.classList.add('on'); if (b.dataset.side === 't') this.say(this.T.w[b.dataset.w]); return Sound.play('tile'); }
    a.classList.remove('on');
    if (a.dataset.w === b.dataset.w) { [a, b].forEach(x => x.classList.add('gone')); Sound.play('pop'); if (!--this.pairsLeft) this.result(this.slips < 2, null); }
    else { this.slips++; Sound.play('wrong'); [a, b].forEach(x => { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 450); }); }
  },
  hint() {
    this.hinted = true; Sound.play('star'); this.goalsDraw(); const s = this.seg, btn = $('#lhint'); btn.disabled = true;
    const ht = $('.hinttext'); if (ht) { ht.hidden = false; return; }
    if (s.k === 'type') { const a = s.p != null ? showP(this.lang, s.p) : this.T.w[s.w], r = s.p != null ? this.T.pr?.[s.p] : this.T.r?.[s.w], half = graphemes(a); $('#ltype').placeholder = half.slice(0, Math.ceil(half.length / 2)).join('') + '…' + (r ? ` (${r})` : ''); return; }
    if (s.k === 'spell' || s.k === 'build') { $$('.slots .tile').forEach(x => x.click()); for (const w of this.want.slice(0, Math.max(1, Math.floor(this.want.length / 2)))) $$('.tiles .tile').find(x => x.dataset.x === w)?.click(); return; }
    const bad = $$('.opt').filter(o => o.dataset.v !== this.answer); shuffle(bad).slice(0, Math.max(1, bad.length - 1)).forEach(o => { o.disabled = true; if (o.classList.contains('on')) { o.classList.remove('on'); this.picked = null; this.ready(); } });
  },
  check() {
    const s = this.seg, v = this.value(); if (!v) return; let ok;
    if (s.k === 'type') { const a = s.p != null ? showP(this.lang, s.p) : this.T.w[s.w], r = s.p != null ? this.T.pr?.[s.p] : this.T.r?.[s.w], q = x => loose(x).replace(/ /g, ''); ok = q(v) !== '' && (q(v) === q(a) || !!r && q(v) === q(r)) || bare(v) === bare(a); $('#ltype').disabled = true; }
    else ok = v === this.answer;
    $$('.opt').forEach(o => { if (o.dataset.v === this.answer) o.classList.add('yes'); else if (o.classList.contains('on')) o.classList.add('no'); });
    if (s.k === 'talk') { const m = $('.mine'); m.hidden = false; m.innerHTML = tx(showP(this.lang, +v), this.lang); this.talk('.you', showP(this.lang, +v)); setTimeout(() => $('.them .av')?.classList.add(ok ? 'cheer' : 'shake'), 500); }
    else if (ok || s.k !== 'type') this.say(this.speak);
    this.result(ok, s.k === 'talk' ? showP(this.lang, s.pair[1]) : s.k === 'choose' ? (s.p != null ? showP(S.lang, s.p) : this.N.w[s.w]) : this.speak);
  },
  result(ok, ans) {
    this.waiting = true; const s = this.seg;
    if (!s.review) { if (ok) { this.right++; this.combo++; this.best = Math.max(this.best, this.combo); } else { this.wrong++; this.combo = 0; this.segs.push({ ...s, review: 1 }); } }
    if (ok) for (const w of s.ws || (s.w != null ? [s.w] : [])) this.learned.add(w);
    if (s.k === 'talk' && !s.review) this.talked = (this.talked || 0) + 1;
    this.goalsDraw(); setTimeout(() => Sound.play(ok ? 'right' : 'wrong'), s.k === 'talk' ? 250 : 0); $$('.scene.one .av').forEach(a => a.classList.add(ok ? 'cheer' : 'shake'));
    const f = $('#lfoot'); f.className = ok ? 'ok' : 'bad'; f.innerHTML = `<div class="inner"><div class="fb"><b dir="auto">${ok ? ICON.tick : ICON.cross}${esc(ok ? t('correct') : t('wrong'))}</b>${!ok && ans ? `<span dir="auto">${esc(ans)}</span>` : ''}${ok && this.combo > 2 && !s.review ? `<em class="comb">${esc(t('oCombo', { n: this.combo }))}</em>` : ''}</div><button class="btn ${ok ? 'green' : 'red'}" id="lcheck">${esc(t('cont'))}</button></div>`; applyDir(); $('#lcheck').focus({ preventScroll: true });
  },
  next() { if (this.seg.k === 'new') this.last = performance.now(); this.i++; Voice.stop(); this.show(); },
  async quit() {
    const y = await ask(`<h2>${esc(t('quit'))}</h2><p>${esc(t('quitMsg'))}</p>`, [[t('stay'), 'go', 0], [t('leave'), 'ghost redtext', 1]]); if (y) this.leave();
  },
  async leave() { this.stop(); await toWhite(() => { $('#lesson').hidden = true; $('#lesson').innerHTML = ''; $('#nav').classList.add('up'); World.clouds('close'); World.jump(World.frame()); World.dropPins(); }); },
  stop() { this.on = false; clearInterval(this.clock); Voice.stop(); },
  finish() {
    this.stop(); const st = this.stars, secs = Math.round(this.used), won = this.goals.filter(g => g.k === 'gCombo' ? this.goalState(g.k) > 0 : this.goalState(g.k) >= 0), coins = won.length * 3;
    const parts = this.right * 2 * st - this.wrong * st + st * 10 + (this.limit ? Math.round(Math.max(0, 1 - this.used / this.limit) * 25 * st) + (this.used <= this.limit ? 5 * st : 0) : 0), xp = Math.max(5 * st, parts);
    const x = S.st, before = passLevel(S.pass), today = dayNo(), old = S.streak;
    S.xp += xp; S.passes[S.pass].xp += xp; addCoins(coins); this.prog.n++; x.levels++; x.star[st - 1]++; x.conts[this.cont] = 1; x.obj += won.length; if (!this.wrong) { x.perfect++; if (st === 4) x.perf4++; } if (won.some(g => g.k === 'gTime')) x.time++; if (won.length === this.goals.length) x.allobj++;
    x.combo = Math.max(x.combo, this.best); x.talk += this.talked || 0; this.talked = 0; for (const w of this.learned) this.prog.w[w] = (this.prog.w[w] || 0) + 1;
    if (old.day !== today) S.streak = { day: today, n: old.day === today - 1 ? old.n + 1 : 1 }; x.best = Math.max(x.best, S.streak.n); save(); badge();
    const after = passLevel(S.pass), P = PASS[S.pass], inTier = after >= P.n ? 1 : (S.passes[S.pass].xp % TIER_XP) / TIER_XP, acc = Math.round(100 * this.right / Math.max(1, this.right + this.wrong));
    $('#lesson').innerHTML = `<main class="results"><h1 data-ui>${esc(t('complete'))}</h1><div class="rstars">${'<i>★</i>'.repeat(st)}</div><div class="scene two win"><div class="side you">${avatar(S.av, { cls: 'party' })}</div><div class="side them">${avatar(this.who, { cls: 'party' })}</div></div>
<div class="rxp"><b data-count="${xp}">0</b> XP</div><div class="stats three" data-ui><div><b class="g">${this.right}</b>${esc(t('right'))}</div><div><b class="r">${this.wrong}</b>${esc(t('wrongN'))}</div><div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b>${esc(t('time'))}</div></div>
<div class="rgoals" data-ui><h3>${esc(t('bonus'))}</h3>${this.goals.map(g => `<div class="${won.includes(g) ? 'won' : 'lost'}">${ICON[g.k]}<span>${esc(g.text)}</span>${won.includes(g) ? `<b class="coin">+3 ${ICON.coin}</b>` : ICON.cross}</div>`).join('')}</div>
<div class="rpass" data-ui><span>${esc(t(P.nm))}</span><div class="bar"><i style="width:${inTier * 100}%"></i></div>${after > before ? `<b>${esc(t('newReward'))} ×${after - before}</b>` : `<b>${after}/${P.n}</b>`}</div></main><footer id="lfoot"><div class="inner"><button class="btn ghost" id="rmap">${esc(t('backMap'))}</button><button class="btn go" id="ragain">${esc(t('another'))}</button></div></footer>`;
    applyDir(); Sound.play('win'); confetti(); const n = $('[data-count]'), t0 = performance.now(), roll = () => { const p = animOn() ? clamp((performance.now() - t0) / 1100, 0, 1) : 1; n.textContent = Math.round(xp * p); if (p < 1) requestAnimationFrame(roll); }; roll(); if (coins) setTimeout(() => Sound.play('coin'), 1300);
    $('#rmap').onclick = () => this.leave(); $('#ragain').onclick = () => { const o = { lang: this.lang, stars: st, cont: this.cont }; toWhite(() => this.start(o)); }; setTimeout(checkAch, 900); this.acc = acc;
  },
};
async function startPin([x, y, stars]) {
  if (World.busy) return; Sound.play('whoosh'); $('#nav').classList.remove('up'); World.clouds('part'); const o = { lang: S.learn.lang, stars, cont: World.cont };
  try { await loadLang(o.lang); } catch { $('#nav').classList.add('up'); World.clouds('close'); return toast(ICON.cross, t('netErr')); }
  const f = World.fly({ x, y: y - 6, z: World.cam.z * 7 }, 1150); await wait(620); await toWhite(async () => { await f; await Lesson.start(o); });
}
async function toWhite(mid) { const w = $('#white'); w.classList.add('on'); await wait(480); await mid(); await wait(120); w.classList.remove('on'); }
document.addEventListener('click', e => { if (Lesson.on && e.target.closest('#lesson')) Lesson.click(e); });
document.addEventListener('input', e => { if (e.target.id === 'ltype') Lesson.ready(); });
document.addEventListener('keydown', e => {
  if (!Lesson.on || $('#modal.open')) return; if (e.key === 'Enter' && (e.target.id === 'ltype' || e.target === document.body)) { e.preventDefault(); const b = $('#lcheck'); if (b && !b.disabled) b.click(); }
  else if (/^[1-4]$/.test(e.key) && e.target.id !== 'ltype') $$('#lbody .opts .opt')[e.key - 1]?.click();
});
