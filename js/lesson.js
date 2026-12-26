// Levels. Every level is put together fresh: only its star count (how hard it is) is fixed.
'use strict';
const PICS = '💧 🍞 🍎 🥛 ☕ 🍵 🥚 🐟 🍚 🧀 🥩 🍌 🐱 🐶 🐦 🐴 🐮 🦁 ☀️ 🌙 ⭐ 🌳 🌸 🔥 👨 👩 👦 👧 👶 🧑‍🤝‍🧑 🏠 🚗 📖 📱 🚪 🔑 1 2 3 4 5 6 7 8 9 10 🟥 🟦 🟩 🟨 ⬛ ⬜ ✋ 👁️ ❤️ 🦶 👂 👃 👄 🦷 👔 👟 👒 👓 ☂️ 👜 🪑 - 🛏️ 🪟 🕐 💰 🚆 🚌 ✈️ ⛵ 🚲 🛣️ 🏫 🏥 🏪 🍽️ 🏨 🏖️ 🌧️ ❄️ 💨 ☁️ ⛰️ 🏞️ 🌅 🌃 🧑‍⚕️ 🧑‍🏫 👮 🧑‍🎓 ⚓ 🌊 🏝️ 🐙 🦀 🐋 🦈 🐢 🧭 🐚 🐬 ⛈️ 🧳 💺 🧑‍✈️ 🚁 🪂 🚀 🌈 🦅 ⚡ 🎈 🪐 🎧'.split(' ');
// The last 24 words and 8 phrases are rare ones, only used in challenge levels: first those of the sea, then those of the air.
const RARE_WORDS = { sea: 96, air: 108 }, RARE_PHRASES = { sea: 44, air: 48 };
const KNOWN = 6; // a word counts as fully learned after this many levels with it, as long as it was not missed lately
const mastered = (p, w) => (p.w[w] || 0) >= KNOWN && !(p.x && p.x[w]);
const TOP_PHRASE = [12, 22, 33, 44], TOP_WORD = [48, 72, 96, 96];
const SECS = { new: 9, pic: 6, choose: 7, back: 7, match: 15, listen: 8, spell: 13, build: 15, blank: 10, talk: 11 };
// Easy levels stay with words and short sentences, and one-star levels have no spelling. Conversations start at 3 stars.
const MIX = {
  1: ['pic', 'choose', 'match', 'back', 'listen'],
  2: ['pic', 'choose', 'build', 'match', 'listen', 'spell', 'back', 'choose'],
  3: ['talk', 'build', 'listen', 'blank', 'spell', 'match', 'back', 'build', 'choose'],
  4: ['talk', 'build', 'blank', 'spell', 'listen', 'build', 'talk', 'back', 'match', 'blank'],
};
const graphemes = s => { try { return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)].map(x => x.segment); } catch { return Array.from(s); } };
const bare = s => s.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}]/gu, '').replace(/\s+/g, ' ').trim();
const showP = (code, i) => { const s = (code === Lesson.lang && Lesson.T || DATA[code]).p[i]; return LANGS[code].join === '' ? s.replace(/ /g, '') : s; };
const tx = (s, code, cls = '') => `<span class="${cls}" lang="${code}" dir="${LANGS[code].rtl ? 'rtl' : 'ltr'}">${esc(s)}</span>`;
const picHtml = i => /^\d+$/.test(PICS[i]) ? `<b class="num">${PICS[i]}</b>` : PICS[i];

// What kind of thing each word is, used to describe it in the spelling hint: [first word, kind], up to the next entry.
const KINDS = [[0, 'kDrink'], [1, 'kFood'], [3, 'kDrink'], [6, 'kFood'], [12, 'kAnimal'], [18, 'kNature'], [24, 'kPerson'], [30, 'kPlace'], [31, 'kVehicle'], [32, 'kThing'], [36, 'kNumber'], [46, 'color'], [52, 'kBody'], [60, 'kWear'], [66, 'kThing'], [72, 'kVehicle'], [77, 'kPlace'], [84, 'kWeather'], [88, 'kNature'], [90, 'kTime'], [92, 'kPerson'], [96, 'kThing'], [97, 'kNature'], [99, 'kAnimal'], [104, 'kThing'], [105, 'kNature'], [106, 'kAnimal'], [107, 'kWeather'], [108, 'kThing'], [110, 'kPerson'], [111, 'kVehicle'], [112, 'kThing'], [113, 'kVehicle'], [114, 'kWeather'], [115, 'kAnimal'], [116, 'kWeather'], [117, 'kThing'], [118, 'kNature'], [119, 'kWear']];
const describe = w => t(KINDS.findLast(k => k[0] <= w)[1]);

// Backgrounds of challenge levels: the deck of a boat, or the cabin of a plane.
const ENV = (() => {
  const puffs = (y, k) => [0, 170, 360, 560, 730].map((x, i) => `<path transform="translate(${x} ${y + i % 2 * 34}) scale(${k})" d="M0 40a18 18 0 0 1 6-35 28 28 0 0 1 52-6 22 22 0 0 1 28 41Z"/>`).join(''), loop = (inner, cls) => `<g class="${cls}">${inner}<g transform="translate(900)">${inner}</g></g>`;
  const wave = (y, c) => loop(`<path d="M0 ${y}${'q37.500 -20 75 0t75 0'.repeat(6)}V700H0Z" fill="${c}"/>`, 'env-w' + (y % 3));
  const sea = `<rect width="900" height="700" fill="#aee6ff"/><circle cx="740" cy="110" r="52" fill="#ffe27a"/><g fill="#fff">${loop(puffs(90, 1.3), 'env-c')}</g>${wave(420, '#4fc3e8')}${wave(451, '#2fa8d6')}${wave(485, '#1c8cc0')}<path d="M0 560H900V700H0Z" fill="#c98a4b"/><path d="M0 594H900M0 630H900M0 668H900" stroke="#a96d35" stroke-width="4"/><path d="M0 500H900" stroke="#fff" stroke-width="12"/>${[60, 220, 380, 540, 700, 860].map(x => `<path d="M${x} 494V562" stroke="#fff" stroke-width="12"/>`).join('')}<g transform="translate(140 530)"><circle r="34" fill="none" stroke="#fff" stroke-width="17"/><circle r="34" fill="none" stroke="#e6394a" stroke-width="17" stroke-dasharray="26.700"/></g>`;
  const pane = x => `<rect x="${x}" y="70" width="110" height="156" rx="50" fill="none" stroke="#c3cedd" stroke-width="14"/><rect x="${x}" y="70" width="110" height="156" rx="50" fill="none" stroke="#fff" stroke-width="6"/>`, holes = [35, 215, 395, 575, 755].map(x => `M${x} 120a50 50 0 0 1 100 0v56a50 50 0 0 1-100 0Z`).join('');
  const air = `<rect width="900" height="700" fill="#7fd0ff"/><g fill="#fff">${loop(puffs(130, 1.1), 'env-c')}</g><path fill-rule="evenodd" d="M0 0H900V700H0Z${holes}" fill="#eef3fa"/>${[30, 210, 390, 570, 750].map(pane).join('')}<path d="M0 0H900V34H0Z" fill="#d3dcea"/><path d="M0 34H900" stroke="#b7c3d6" stroke-width="5"/><path d="M0 300H900" stroke="#ff8a3c" stroke-width="10"/>${[-20, 130, 280, 430, 580, 730, 880].map(x => `<path d="M${x} 700V560q0-40 40-40h30q40 0 40 40V700Z" fill="#3f6fc0"/><path d="M${x + 14} 560q0-26 26-26h30q26 0 26 26v26H${x + 14}Z" fill="#fff"/>`).join('')}`;
  const svg = x => `<svg class="env" viewBox="0 0 900 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${x}</svg>`; return { sea: svg(sea), air: svg(air) };
})();
// Who runs a challenge: the captain of the boat, or the pilot.
const CREW = {
  sea: () => ({ ...stranger(), hat: 'hat:police:plain:ffffff:f0b400', glasses: '', shirt: 'shirt:jacket:plain:22407a:ffffff', pants: 'pants:long:plain:ffffff:22407a', shoes: 'shoes:boot:plain:2b3147:ffffff' }),
  air: () => ({ ...stranger(), hat: 'hat:police:plain:22304a:f7c21f', glasses: 'glasses:shades:plain:15171f:7d8596', shirt: 'shirt:suit:plain:22304a:e02d3c', pants: 'pants:long:plain:22304a:ffffff', shoes: 'shoes:sneaker:plain:15171f:ffffff' }),
};
const Lesson = {
  on: false,
  async start({ lang, stars, cont, chal = '' }) {
    await Promise.all([loadLang(lang), loadLang(S.lang)]);
    Object.assign(this, { lang, stars, cont, chal, on: true, i: 0, right: 0, wrong: 0, combo: 0, best: 0, hinted: false, met: [], waiting: false, learned: new Set() });
    this.T = regional(lang, cont); this.own = lang === S.lang; this.N = this.own ? this.T : DATA[S.lang]; // own: practising the language they already speak, so pictures and sound stand in for translations
    this.prog = progOf(lang); // prog.x holds words that were missed lately
    this.segs = this.plan(); this.total = this.segs.filter(s => s.k !== 'new').length; this.goals = this.makeGoals();
    this.who = chal ? CREW[chal]() : stranger(); this.used = 0; this.last = performance.now(); clearInterval(this.clock); this.clock = setInterval(() => this.tick(), 250);
    const el = $('#lesson'); el.hidden = false; el.dataset.env = chal; el.innerHTML = `${chal ? ENV[chal] : ''}<header class="lhead"><button class="signbtn round" id="lquit" aria-label="${esc(t('quit'))}">${woodSign(66, 52)}${ICON.back}</button><div class="bar" role="progressbar"><i></i></div><div class="goals" aria-label="${esc(t('bonus'))}">${this.goals.map(g => `<span class="goal" data-g="${g.k}" title="${esc(g.text)}">${ICON[g.k]}<em>${esc(g.text)}</em></span>`).join('')}</div></header><main id="lbody"></main><footer id="lfoot"></footer>`;
    applyDir(); this.goalsDraw(); this.show();
  },
  // A challenge is short, but uses rare words and the longest sentences, with less time.
  planChallenge() {
    const w0 = RARE_WORDS[this.chal], p0 = RARE_PHRASES[this.chal], n = 5 + rnd(6), canHear = Voice.can(this.lang), size = { spell: 11 };
    this.words = shuffle([...Array(12).keys()].map(i => i + w0)).slice(0, 7); this.phrases = shuffle([0, 1, 2, 3].map(i => i + p0)).concat(shuffle([...Array(11).keys()].map(i => i + 33)));
    let w = 0, p = 0, bag = []; const W = () => this.words[w++ % this.words.length], P = () => this.phrases[p++ % this.phrases.length], res = [{ k: 'new', ws: this.words.slice(0, 4) }, { k: 'new', ws: this.words.slice(4) }];
    for (let i = 0; i < n; i++) {
      if (!bag.length) bag = shuffle(['spell', 'build', 'blank', 'match', 'build', canHear ? 'listen' : 'spell', this.own ? 'pic' : 'back']); let k = bag.pop(); if (this.own && k === 'blank' && !canHear) k = 'build';
      if (k === 'match') { const s = new Set(); while (s.size < 5) s.add(W()); res.push({ k, ws: [...s] }); }
      else if (k === 'build' || k === 'blank') { let x = P(), g = 0; while (this.tokens(x).length < 3 && g++ < 20) x = P(); res.push({ k, p: x }); }
      else if (k === 'spell') { let x = W(), g = 0; while (graphemes(this.T.w[x]).length > size.spell && g++ < 10) x = W(); res.push({ k, w: x }); }
      else res.push(k === 'listen' && i % 2 ? { k, p: P() } : { k, w: W() });
    }
    return res;
  },
  plan() {
    if (this.chal) return this.planChallenge();
    const st = this.stars, n = [0, 5 + rnd(4), 10 + rnd(5), 16 + rnd(6), 23 + rnd(8)][st], seen = this.prog.w;
    // Words: some new ones, some the player has met least, a few at random.
    let pool = shuffle([...Array(TOP_WORD[st - 1]).keys()].filter(i => this.own ? PICS[i] !== '-' : this.T.w[i] !== this.N.w[i] || Math.random() < .2)); const skip = S.set.skip ? pool.filter(i => !mastered(this.prog, i)) : pool; if (skip.length >= 8) pool = skip; // words the player fully knows are left out
    const miss = this.prog.x, fresh = pool.filter(i => !seen[i]), known = pool.filter(i => seen[i]).sort((a, b) => (miss[b] || 0) - (miss[a] || 0) || seen[a] - seen[b]); // missed words first
    const want = [0, 6, 9, 14, 18][st], nNew = Math.min(fresh.length, Math.ceil(want * (known.length > want ? .4 : .75)));
    this.words = fresh.slice(0, nNew).concat(known.slice(0, want - nNew)); if (this.words.length < 5) this.words = pool.slice(0, 6);
    const lo = st > 2 ? TOP_PHRASE[st - 3] : 0, ph = shuffle([...Array(TOP_PHRASE[st - 1]).keys()].filter(i => i >= lo)); this.phrases = ph.slice(0, 4 + st * 3);
    const chats = shuffle(CHATS.filter(c => !!c.hard === (st > 3))).concat(st > 3 ? shuffle(CHATS.filter(c => !c.hard)) : []), lines = st > 3 ? 3 : 2;
    let bag = [], out = [], prev = ''; const canHear = Voice.can(this.lang);
    let size = 0; while (size < n) {
      if (!bag.length) bag = shuffle(MIX[st]).filter(k => canHear || k !== 'listen' && !(this.own && k === 'blank')).map(k => this.own && (k === 'choose' || k === 'back') ? 'pic' : k);
      if (n - size < lines) bag = bag.filter(k => k !== 'talk');
      let j = bag.findIndex(k => k !== prev); if (j < 0) { bag = []; prev = ''; continue; } prev = bag.splice(j, 1)[0]; if (prev === 'talk' && size + lines > n) continue; out.push(prev); size += prev === 'talk' ? lines : 1;
    }
    let w = 0, p = 0, q = 0; const W = () => this.words[w++ % this.words.length], P = () => this.phrases[p++ % this.phrases.length];
    const segs = out.flatMap(k => {
      if (k === 'talk') { const c = chats[q++ % chats.length], from = rnd(c.say.length - lines + 1), chat = {}; return c.say.slice(from, from + lines).map(x => ({ k, x, at: x[5] || c.at, chat })); }
      if (k === 'match') { const s = new Set(); while (s.size < Math.min(4 + (st > 2), this.words.length)) s.add(W()); return { k, ws: [...s] }; }
      if (k === 'build' || k === 'blank') { let x = P(), g = 0; while (this.tokens(x).length < (k === 'build' ? 2 : 3) && g++ < 50) x = P(); return { k: this.tokens(x).length < 2 ? this.own ? 'pic' : 'choose' : k, ...(this.tokens(x).length < 2 ? { w: W() } : { p: x }) }; }
      if (k === 'pic') { let x = W(), g = 0; while (PICS[x] === '-' && g++ < 20) x = W(); return PICS[x] === '-' ? { k: 'choose', w: x } : { k, w: x }; }
      if (k === 'spell') { let x = W(), g = 0; while ((graphemes(this.T.w[x]).length > 11 || PICS[x] === '-') && g++ < 30) x = W(); return { k, w: x }; }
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
    this.limit = st > 2 ? Math.round(this.segs.reduce((s, x) => s + SECS[x.k], 0) * (this.chal ? .8 : st === 3 ? 1.1 : .95) / 5) * 5 : 0;
    if (this.limit) g.unshift({ k: 'gTime', text: t('oTime', { n: this.limit }) }); g.push({ k: 'gHint', text: t('oHint') }); return g;
  },
  goalState(k) { return k === 'gPerfect' ? (this.wrong ? -1 : 0) : k === 'gHint' ? (this.hinted ? -1 : 0) : k === 'gCombo' ? (this.best >= this.goals.find(g => g.k === k).n ? 1 : 0) : this.used > this.limit ? -1 : 0; },
  goalsDraw() { for (const g of this.goals) { const e = $(`[data-g=${g.k}]`), s = this.goalState(g.k); if (!e) return; e.classList.toggle('lost', s < 0); e.classList.toggle('won', s > 0); if (g.k === 'gTime') { const l = Math.max(0, Math.ceil(this.limit - this.used)); $('em', e).textContent = Math.floor(l / 60) + ':' + String(l % 60).padStart(2, '0'); e.classList.toggle('low', l < 15 && l > 0); } else if (g.k === 'gCombo' && s < 1) $('em', e).textContent = `${this.combo}/${g.n}`; } },
  tick() { const now = performance.now(), d = (now - this.last) / 1000; this.last = now; if (!this.on || this.waiting || document.hidden || $('#modal.open')) return; const was = Math.ceil(this.limit - this.used); this.used += Math.min(d, 1); const is = Math.ceil(this.limit - this.used); if (this.limit && is < 10 && is >= 0 && is !== was) Sound.play('tick'); this.goalsDraw(); },

  // --- drawing one segment ---
  say(text) { return Voice.say(text, this.lang, 0, this.T.voice); },
  sayBtn: () => `<button class="say" data-say aria-label="${esc(t('listen'))}">${ICON.sound}</button>`,
  bubble(html, who = 'you', o = {}) { return `<div class="scene one ${who}">${avatar(who === 'you' ? S.av : this.who, { cls: 'idle' })}<div class="bub">${o.say ? this.sayBtn() : ''}<div>${html}</div></div></div>`; },
  opts(list, code, right, cls = '') { return `<div class="opts ${cls}">${list.map((o, i) => `<button class="opt" data-v="${o.v}">${o.pic ? `<span class="pic">${o.pic}</span>` : ''}${tx(o.s, code)}${o.r ? `<small>${esc(o.r)}</small>` : ''}${o.n ? `<small class="means" lang="${S.lang}" dir="auto">${esc(o.n)}</small>` : ''}</button>`).join('')}</div>`; },
  // The sentence to put together is heard, and the hint shows its meaning. Without a voice the meaning has to be there from the start.
  sentence(text, nat) {
    const hear = Voice.can(this.lang); if (hear) this.auto = this.speak; if (!hear && !this.own) return this.bubble(tx(text, nat, 'big'), 'them');
    return this.bubble(`<span class="pic">💬</span>${this.own ? '' : `<span class="means">${tx(text, nat, 'big')}</span>`}`, 'them', { say: hear });
  },
  others(key, i, n, arr, pool) { const out = [i], seen = new Set([bare(arr[i])]), alt = key === 'w' ? this.N.w : null; for (const x of shuffle(pool)) { if (out.length > n) break; if (x === i || seen.has(bare(arr[x])) || alt && bare(alt[x]) === bare(alt[i]) || bare(this.T[key][x]) === bare(this.T[key][i])) continue; seen.add(bare(arr[x])); out.push(x); } return shuffle(out); },
  // Wrong options next to the right one: more of them in a challenge.
  get many() { return this.chal ? 5 : 3; },
  near(i) { const g = Math.floor(i / 12) * 12; return [...Array(12).keys()].map(x => x + g).concat(this.words, [...Array(TOP_WORD[this.stars - 1]).keys()]); },
  show() {
    const s = this.seg = this.segs[this.i]; if (!s) return this.finish();
    const { T, N, lang: L, stars } = this, nat = S.lang, B = $('#lbody'), rom = (k, i) => T[k === 'w' ? 'r' : 'pr'] ? T[k === 'w' ? 'r' : 'pr'][i] : '';
    this.picked = null; this.waiting = false; this.speak = null; this.answer = null; let title = '', h = '';
    const isP = s.p != null, key = isP ? 'p' : 'w', idx = isP ? s.p : s.w, tw = isP ? showP(L, idx) : T.w[idx], nw = isP ? showP(nat, idx) : N.w[idx];
    if (s.k === 'new') { title = t('newWords'); h = `<div class="cards">${s.ws.map((w, i) => `<button class="card" data-word="${w}" style="--i:${i}"><span class="pic">${PICS[w] === '-' ? '💬' : picHtml(w)}</span>${tx(T.w[w], L, 'big')}${rom('w', w) ? `<small>${esc(rom('w', w))}</small>` : ''}${this.own ? '' : tx(N.w[w], nat, 'mean')}</button>`).join('')}</div>`; }
    if (s.k === 'pic') { /* the choices are words only: a picture would give the answer away */ title = t('pickPic', { x: this.own ? PICS[idx] : nw }); const o = this.others('w', idx, this.many, T.w, this.near(idx).filter(x => PICS[x] !== '-')); this.answer = String(idx); this.speak = tw; h = this.opts(o.map(x => ({ v: x, s: T.w[x], r: this.own ? '' : rom('w', x) })), L, idx, 'pics'); }
    if (s.k === 'choose' || s.k === 'back') {
      title = t('choose'); const toNat = s.k === 'choose', arr = toNat ? N : T, pool = isP ? [...Array(TOP_PHRASE[stars - 1]).keys()] : this.near(idx), o = this.others(key, idx, isP ? 2 : this.many, arr[key], pool); this.answer = String(idx); this.speak = tw;
      h = this.bubble(toNat ? tx(tw, L, 'big') + (rom(key, idx) ? `<small>${esc(rom(key, idx))}</small>` : '') : tx(nw, nat, 'big'), Math.random() < .5 ? 'you' : 'them', { say: toNat && Voice.can(L) }) + this.opts(o.map(x => ({ v: x, s: isP ? showP(toNat ? nat : L, x) : arr.w[x], r: toNat ? '' : rom(key, x) })), toNat ? nat : L, idx);
      if (toNat) this.auto = tw;
    }
    if (s.k === 'listen') { title = t('listen'); const o = this.others(key, idx, this.many, T[key], isP ? [...Array(TOP_PHRASE[stars - 1]).keys()] : this.near(idx)); this.answer = String(idx); this.auto = this.speak = tw; h = `<div class="hear"><button class="say huge" data-say aria-label="${esc(t('listen'))}">${ICON.sound}</button></div>` + this.opts(o.map(x => ({ v: x, s: isP ? showP(L, x) : T.w[x], r: '' })), L, idx); }
    if (s.k === 'match') {
      title = t('match'); const ws = s.ws.filter((w, i) => s.ws.findIndex(x => bare(T.w[x]) === bare(T.w[w]) || bare(N.w[x]) === bare(N.w[w])) === i); this.pairsLeft = ws.length; this.slips = 0;
      const col = (a, code, side) => `<div>${a.map(w => `<button class="opt" data-side="${side}" data-w="${w}">${side === 'n' && this.own ? `<span class="pic">${picHtml(w)}</span>` : tx(code === L ? T.w[w] : N.w[w], code)}${side === 't' && rom('w', w) ? `<small>${esc(rom('w', w))}</small>` : ''}</button>`).join('')}</div>`; h = `<div class="match">${col(shuffle(ws), nat, 'n')}${col(shuffle(ws), L, 't')}</div>`;
    }
    if (s.k === 'spell') {
      title = t('spell'); const g = graphemes(tw).filter(c => c !== ' '), extra = shuffle(shuffle(this.near(idx)).slice(0, 5).flatMap(x => graphemes(T.w[x])).filter(c => c !== ' ' && c !== '-' && !g.includes(c))).slice(0, clamp(6 - g.length, 1, 3) + (stars > 2)); this.answer = g.join(''); this.want = g; this.speak = tw;
      h = this.bubble(`${PICS[idx] !== '-' ? `<span class="pic">${picHtml(idx)}</span>` : ''}<span class="means">${this.own ? '' : tx(nw, nat, 'big')}<small dir="auto">${esc(describe(idx))}</small></span>${rom('w', idx) && stars < 3 && !this.own ? `<small>${esc(rom('w', idx))}</small>` : ''}`, 'you') + this.tray(g.concat(extra), L, 'letters');
    }
    if (s.k === 'build') { title = t('build'); const tk = this.tokens(idx), bad = shuffle(this.phrases.filter(x => x !== idx).flatMap(x => this.tokens(x)).filter(x => /[\p{L}]/u.test(x) && !tk.some(y => bare(x) === bare(y)))).slice(0, stars < 3 ? 2 : 3); this.answer = tk.join('\u0001'); this.want = tk; this.speak = tw; h = this.sentence(nw, nat) + this.tray(tk.concat(this.own ? [] : [...new Set(bad)]), L, 'words'); }
    if (s.k === 'blank') {
      title = t('blank'); const tk = this.tokens(idx), can = tk.map((x, i) => i).filter(i => /\p{L}/u.test(tk[i])), hole = pick(can), strip = x => x.replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, ''), good = strip(tk[hole]), seen = new Set([bare(good)]), o = [good];
      for (const x of shuffle([...Array(TOP_PHRASE[stars - 1]).keys()].flatMap(i => this.tokens(i)))) { const c = strip(x); if (o.length > 3) break; if (!/\p{L}/u.test(c) || seen.has(bare(c))) continue; seen.add(bare(c)); o.push(c); }
      this.answer = good; this.speak = tw; const gap = LANGS[L].join === '' ? '' : ' ', [pre, post] = tk[hole].split(good);
      h = this.sentence(nw, nat) + `<p class="gap" lang="${L}" dir="${LANGS[L].rtl ? 'rtl' : 'ltr'}">${esc(tk.slice(0, hole).join(gap))}${gap}${esc(pre || '')}<u></u>${esc(post || '')}${gap}${esc(tk.slice(hole + 1).join(gap))}</p>` + this.opts(shuffle(o).map(x => ({ v: esc(x), s: x })), L, good, 'small');
    }
    if (s.k === 'talk') {
      title = t('reply'); const chat = s.chat; if (!chat.who) { if (Math.random() < .005) { chat.guest = pick(Object.keys(GUESTS)); chat.who = GUESTS[chat.guest]; this.met.push(chat.guest); } else chat.who = stranger(); chat.fresh = true; }
      const guest = chat.guest, meet = chat.fresh; chat.fresh = false; this.who = chat.who;
      const [a, b, mine, theirs, fits, , other] = s.x, o = [b, ...shuffle(REPLIES.filter(x => x !== b && x !== a && !fits.includes(x))).slice(0, 2)];
      this.answer = String(b); this.speak = showP(L, b); this.auto = showP(L, a); const m = i => rom('p', i);
      h = `<div class="scene two ${guest ? 'guest' : ''} ${meet ? '' : 'stay'}"><svg class="place" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${PLACES[s.at]}</svg><div class="side you">${avatar(S.av, { cls: 'idle', right: PROPS[mine], left: PROPS[other] })}<div class="bub mine" hidden></div></div><div class="side them">${avatar(this.who, { cls: 'idle', left: PROPS[theirs] })}${guest ? `<b class="gname">${guest}</b>` : ''}<div class="bub">${Voice.can(L) ? this.sayBtn() : ''}<div>${tx(showP(L, a), L, 'big')}${m(a) ? `<small>${esc(m(a))}</small>` : ''}${this.own ? '' : `<small class="means">${tx(showP(nat, a), nat)}</small>`}</div></div></div></div>` + this.opts(shuffle(o).map(x => ({ v: x, s: showP(L, x), r: m(x), n: this.own ? '' : showP(nat, x) })), L, b);
      if (guest && meet) { S.st.meet[guest] = 1; setTimeout(() => { Sound.play('win'); confetti(); checkAch(); save(); }, 500); }
    }
    const done = this.segs.slice(0, this.i).length; $('.bar i', $('#lesson')).style.width = 100 * done / this.segs.length + '%';
    B.innerHTML = `<section class="seg s-${s.k}"><h2 data-ui>${esc(title)}</h2>${h}</section>`; B.scrollTop = 0; this.foot(); applyDir();
    if (this.auto) { const a = this.auto; this.auto = null; setTimeout(() => this.seg === s && this.talk(s.k === 'talk' ? '.them' : '.scene', a), 420); }
  },
  tray(tiles, code, cls) { const d = LANGS[code].rtl ? 'rtl' : 'ltr'; return `<div class="slots ${cls}" dir="${d}" lang="${code}"></div><div class="tiles ${cls}" dir="${d}" lang="${code}">${shuffle(tiles).map((x, i) => `<button class="tile" data-i="${i}" data-x="${esc(x)}">${esc(x)}</button>`).join('')}</div>`; },
  foot() { const s = this.seg, needs = s.k !== 'new' && s.k !== 'match'; $('#lfoot').className = ''; $('#lfoot').innerHTML = `<div class="inner">${needs ? `<button class="btn ghost" id="lhint">${ICON.gHint}<span>${esc(t('hint'))}</span></button>` : '<span></span>'}<button class="btn go" id="lcheck" ${needs || s.k === 'match' ? 'disabled' : ''}>${esc(needs ? t('check') : t('cont'))}</button></div>${this.count()}`; },
  // How far along the level is. A question that was missed comes back at the end, so the total can grow.
  count(extra = 0) { const q = this.segs.filter(x => x.k !== 'new').length, n = this.segs.slice(0, this.i).filter(x => x.k !== 'new').length + extra; return `<p class="qcount" data-ui>${esc(t('qDone', { n: Math.min(n, q), m: q }))}</p>`; },
  // Moves the speaker's mouth while the voice (or the little talking sounds) plays.
  talk(sel, text) {
    const av = $(`${sel} .av`, $('#lbody')), n = clamp(Math.round(text.length / 2.5), 3, 16); if (av) { av.classList.add('talking'); setTimeout(() => av.classList.remove('talking'), n * 110); }
    if (!this.say(text)) for (let i = 0; i < n; i++) setTimeout(() => Sound.play('talk', i % 4), i * 105);
  },
  value() { const s = this.seg; if (s.k === 'spell') return $$('.slots .tile').map(e => e.dataset.x).join(''); if (s.k === 'build') return $$('.slots .tile').map(e => e.dataset.x).join('\u0001'); return this.picked; },
  ready() { const v = this.value(); $('#lcheck').disabled = !v || !v.trim(); },
  click(e) {
    const b = e.target.closest('button'); if (!b || !this.on) return; const s = this.seg;
    if (b.id === 'lquit') return this.quit(); if (b.id === 'lcheck') return this.waiting || s.k === 'new' ? this.next() : this.check();
    if (b.dataset.say != null) return this.talk(s.k === 'talk' ? '.them' : '.scene', s.k === 'talk' ? showP(this.lang, s.x[0]) : this.speak);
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
    else { this.slips++; this.missed(+a.dataset.w); this.missed(+b.dataset.w); Sound.play('wrong'); [a, b].forEach(x => { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 450); }); }
  },
  hint() {
    this.hinted = true; Sound.play('star'); this.goalsDraw(); const s = this.seg, btn = $('#lhint'); btn.disabled = true;
    $('.seg').classList.add('hinted'); if ($('.seg .means')) return; // the meaning is the hint
    if (s.k === 'spell' || s.k === 'build') { $$('.slots .tile').forEach(x => x.click()); for (const w of this.want.slice(0, Math.max(1, Math.floor(this.want.length / 2)))) $$('.tiles .tile').find(x => x.dataset.x === w)?.click(); return; }
    const bad = $$('.opt').filter(o => o.dataset.v !== this.answer); shuffle(bad).slice(0, Math.max(1, bad.length - 1)).forEach(o => { o.disabled = true; if (o.classList.contains('on')) { o.classList.remove('on'); this.picked = null; this.ready(); } });
  },
  check() {
    const s = this.seg, v = this.value(); if (!v) return; let ok;
    ok = v === this.answer;
    $$('.opt').forEach(o => { if (o.dataset.v === this.answer) o.classList.add('yes'); else if (o.classList.contains('on')) o.classList.add('no'); });
    if (s.k === 'talk') { const m = $('.mine'); m.hidden = false; m.innerHTML = `<div>${tx(showP(this.lang, +v), this.lang)}${this.own ? '' : `<small class="means">${tx(showP(S.lang, +v), S.lang)}</small>`}</div>`; $('.scene.two').classList.add('said'); this.talk('.you', showP(this.lang, +v)); setTimeout(() => $('.them .av')?.classList.add(ok ? 'cheer' : 'shake'), 500); }
    else this.say(this.speak);
    this.result(ok, s.k === 'talk' ? showP(this.lang, s.x[1]) : s.k === 'choose' ? (s.p != null ? showP(S.lang, s.p) : this.N.w[s.w]) : this.speak);
  },
  missed(w) { this.prog.x[w] = Math.min(4, (this.prog.x[w] || 0) + 2); },
  result(ok, ans) {
    this.waiting = true; const s = this.seg, ws = s.ws || (s.w != null ? [s.w] : s.p != null ? this.tokens(s.p).map(x => this.T.w.findIndex(w => bare(w) === bare(x))).filter(i => i >= 0) : []), x = this.prog.x;
    if (ok) { for (const w of ws) if (x[w] && !(s.k === 'match' && this.slips)) { if (--x[w] <= 0) delete x[w]; } } else if (s.k !== 'match') ws.forEach(w => this.missed(w));
    if (!s.review) { if (ok) { this.right++; this.combo++; this.best = Math.max(this.best, this.combo); } else { this.wrong++; this.combo = 0; this.segs.push({ ...s, review: 1 }); } }
    if (ok) for (const w of s.ws || (s.w != null ? [s.w] : [])) this.learned.add(w);
    if (s.k === 'talk' && !s.review) this.talked = (this.talked || 0) + 1;
    this.goalsDraw(); setTimeout(() => Sound.play(ok ? 'right' : 'wrong'), s.k === 'talk' ? 250 : 0); $$('.scene.one .av').forEach(a => a.classList.add(ok ? 'cheer' : 'shake'));
    const f = $('#lfoot'); f.className = ok ? 'ok' : 'bad'; f.innerHTML = `<div class="inner"><div class="fb"><b dir="auto">${ok ? ICON.tick : ICON.cross}${esc(ok ? t('correct') : t('wrong'))}</b>${!ok && ans ? `<span dir="auto">${esc(ans)}</span>` : ''}${ok && this.combo > 2 && !s.review ? `<em class="comb">${esc(t('oCombo', { n: this.combo }))}</em>` : ''}</div><button class="btn ${ok ? 'green' : 'red'}" id="lcheck">${esc(t('cont'))}</button></div>${this.count(1)}`; applyDir(); $('#lcheck').focus({ preventScroll: true });
  },
  next() { if (this.seg.k === 'new') this.last = performance.now(); this.i++; Voice.stop(); this.show(); },
  async quit() {
    const y = await (this.chal ? ask(`<div class="alarm">${ICON.warn}</div><h2>${esc(t('chalQuit'))}</h2><p>${esc(t('chalMsg'))}</p>`, [[t('stay'), 'go', 0], [t('chalLeave'), 'red', 1]], m => { $('.box', m).classList.add('danger'); Sound.play('thunder'); }) : ask(`<h2>${esc(t('quit'))}</h2><p>${esc(t('quitMsg'))}</p>`, [[t('stay'), 'go', 0], [t('leave'), 'ghost redtext', 1]])); if (y) this.leave();
  },
  async leave() { this.stop(); await toWhite(() => { $('#lesson').hidden = true; $('#lesson').innerHTML = ''; $('#nav').classList.add('up'); World.clouds(World.mode === 'cont' ? 'close' : 'hide'); World.jump(World.frame()); World.dropPins(); World.challenge(); }); },
  stop() { this.on = false; clearInterval(this.clock); Voice.stop(); },
  finish() {
    this.stop(); const st = this.stars, secs = Math.round(this.used), won = this.goals.filter(g => g.k === 'gCombo' ? this.goalState(g.k) > 0 : this.goalState(g.k) >= 0);
    // XP: 2 for each right answer, times the stars, plus 10 for every star, plus what is left on the timer. A challenge doubles all of it.
    const time = this.limit ? Math.round(Math.max(0, 1 - this.used / this.limit) * 25 * st) + (this.used <= this.limit ? 5 * st : 0) : 0, base = this.right * 2, off = this.wrong * st, twice = this.chal ? 2 : 1, sum = Math.max(5 * st, base * st + st * 10 + time - off), hard = sum - base - time + off, xp = sum * twice, coins = won.length * 3 * twice;
    const x = S.st, before = passLevel(S.pass), today = dayNo(), old = S.streak;
    S.xp += xp; S.passes[S.pass].xp += xp; addCoins(coins); this.prog.n++; this.prog.xp = (this.prog.xp || 0) + xp; this.prog.c = (this.prog.c || 0) + coins; x.levels++; x.conts[this.cont] = 1; const p = this.prog.s, bump = (o, k, n = 1) => { o[k] += n; }, both = f => { f(x); f(p); }; // counted for the player and for the language
    both(o => { o.star[st - 1]++; bump(o, 'obj', won.length); if (!this.wrong) { bump(o, 'perfect'); if (st === 4) bump(o, 'perf4'); } if (won.some(g => g.k === 'gTime')) bump(o, 'time'); if (won.length === this.goals.length) bump(o, 'allobj'); o.combo = Math.max(o.combo, this.best); });
    x.talk += this.talked || 0; this.talked = 0; for (const w of this.learned) this.prog.w[w] = (this.prog.w[w] || 0) + 1;
    if (old.day !== today) S.streak = { day: today, n: old.day === today - 1 ? old.n + 1 : 1 }; x.best = Math.max(x.best, S.streak.n); if (p.streak.day !== today) p.streak = { day: today, n: p.streak.day === today - 1 ? p.streak.n + 1 : 1 }; p.best = Math.max(p.best, p.streak.n); if (!this.chal && !S.chal && Math.random() < .4) { S.chal = { s: pick(['ship', 'ship2', 'sailboat', 'plane', 'plane2']), end: Date.now() + 300000, lang: this.lang, cont: this.cont }; setTimeout(() => toast(ICON[S && S.chal && S.chal.s.startsWith('plane') ? 'plane' : 'boat'], t('chalOn')), 2200); } save(); badge();
    const line = (l, n, c = '') => n ? `<div class="${c}"><span>${l}</span><b dir="ltr">${n > 0 ? '+' : '−'}${Math.abs(n)}</b></div>` : '';
    const after = passLevel(S.pass), P = PASS[S.pass], inTier = after >= P.n ? 1 : (S.passes[S.pass].xp % TIER_XP) / TIER_XP, acc = Math.round(100 * this.right / Math.max(1, this.right + this.wrong));
    $('#lesson').innerHTML = `${this.chal ? ENV[this.chal] : ''}<main class="results"><h1 data-ui>${esc(t(this.chal ? 'chalTitle' : 'complete'))}</h1><div class="rstars">${'<i>★</i>'.repeat(st)}</div><div class="scene two win"><div class="side you">${avatar(S.av, { cls: 'party' })}</div><div class="side them">${avatar(this.who, { cls: 'party' })}</div></div>
<div class="rxp"><b data-count="${xp}">0</b> XP</div><div class="rlines" data-ui>${line(esc(t('xRight')), base)}${line(esc(t('xHard')) + ` <i>${'★'.repeat(st)}</i>`, hard, 'hard')}${line(esc(t('xTime')), time)}${line(esc(t('xWrong')), -off, 'off')}${this.chal ? `<div class="hard"><span>${esc(t('xDouble'))}</span><b>×2</b></div>` : ''}</div><div class="stats three" data-ui><div><b class="g">${this.right}</b>${esc(t('right'))}</div><div><b class="r">${this.wrong}</b>${esc(t('wrongN'))}</div><div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b>${esc(t('time'))}</div></div>
<div class="rgoals" data-ui><h3>${esc(t('bonus'))}</h3>${this.goals.map(g => `<div class="${won.includes(g) ? 'won' : 'lost'}">${ICON[g.k]}<span>${esc(g.text)}</span>${won.includes(g) ? `<b class="coin">+${3 * twice} ${ICON.coin}</b>` : ICON.cross}</div>`).join('')}</div>
<div class="rpass" data-ui><span>${esc(t(P.nm))}</span><div class="bar"><i style="width:${inTier * 100}%"></i></div>${after > before ? `<b>${esc(t('newReward'))} ×${after - before}</b>` : `<b>${after}/${P.n}</b>`}</div></main><footer id="lfoot"><div class="inner">${this.chal ? `<button class="btn go wide" id="rmap">${esc(t('backMap'))}</button>` : `<button class="btn ghost" id="rmap">${esc(t('backMap'))}</button><button class="btn go" id="ragain">${esc(t('another'))}</button>`}</div></footer>`;
    applyDir(); Sound.play('win'); confetti(); const n = $('[data-count]'), t0 = performance.now(), roll = () => { const p = animOn() ? clamp((performance.now() - t0) / 1100, 0, 1) : 1; n.textContent = Math.round(xp * p); if (p < 1) requestAnimationFrame(roll); }; roll(); if (coins) setTimeout(() => Sound.play('coin'), 1300);
    $('#rmap').onclick = () => this.leave(); if ($('#ragain')) $('#ragain').onclick = () => { const o = { lang: this.lang, stars: st, cont: this.cont }; toWhite(() => this.start(o)); }; setTimeout(checkAch, 900); this.acc = acc;
  },
};
async function startPin([x, y, stars]) {
  if (World.busy) return; Sound.play('whoosh'); $('#nav').classList.remove('up'); World.clouds('part'); const o = { lang: S.learn.lang, stars, cont: World.cont };
  try { await loadLang(o.lang); } catch { $('#nav').classList.add('up'); World.clouds('close'); return toast(ICON.cross, t('netErr')); }
  const f = World.fly({ x, y: y - 6, z: Math.max(World.cam.z * 2.5, 9) }, 1150); await wait(620); await toWhite(async () => { await f; await Lesson.start(o); });
}
// Into the boat or plane with the yellow outline. The challenge is used up as soon as it starts.
async function startChallenge(spr) {
  const c = S.chal; if (World.busy || !c || c.end <= Date.now()) return; Sound.play('whoosh'); try { await Promise.all([loadLang(c.lang), loadLang(S.lang)]); } catch { return toast(ICON.cross, t('netErr')); } if (S.chal !== c) return;
  $('#nav').classList.remove('up'); World.clouds('part'); spr.style.animationPlayState = 'paused'; S.chal = null; save(); const r = $('svg', spr).getBoundingClientRect(), z = World.cam.z;
  const f = World.fly({ x: (r.left + r.width / 2 - innerWidth / 2) / z + World.cam.x, y: (r.top + r.height / 2 - innerHeight / 2) / z + World.cam.y, z: Math.min(z * 9, innerWidth / (r.width / z) * 1.1) }, 1500); await wait(950);
  await toWhite(async () => { await f; spr.style.animationPlayState = ''; await Lesson.start({ lang: c.lang, stars: 4, cont: c.cont, chal: c.s.startsWith('plane') ? 'air' : 'sea' }); });
}
async function toWhite(mid) { const w = $('#white'); w.classList.add('on'); await wait(480); await mid(); await wait(120); w.classList.remove('on'); }
document.addEventListener('click', e => { if (Lesson.on && e.target.closest('#lesson')) Lesson.click(e); });
document.addEventListener('keydown', e => {
  if (!Lesson.on || $('#modal.open')) return; if (e.key === 'Enter' && e.target === document.body) { e.preventDefault(); const b = $('#lcheck'); if (b && !b.disabled) b.click(); }
  else if (/^[1-4]$/.test(e.key)) $$('#lbody .opts .opt')[e.key - 1]?.click();
});
