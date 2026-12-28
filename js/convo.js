// Whole conversations with slang, a question in levels with four stars or more, timed bonus levels, endless mode and quizzes.
// The player builds each reply from words. What the other one says next depends on it, and good replies count more.
'use strict';
// The same for every language: where it happens, what the other one holds, how many turns it has, and the timed bonus levels it suits.
// The text is DATA[lang].cv, with keys like "friend.0.ask": conversation, turn from 0, and a part of Levels.PARTS. See LV in js/core.js.
const CONVOS = [
  { id: 'friend', at: 'street', them: 'phone', turns: 4, chal: [] },
  { id: 'food', at: 'diner', them: 'plate', turns: 4, chal: [] },
  { id: 'trip', at: 'station', them: 'suitcase', turns: 4, chal: ['air', 'port'] },
  { id: 'hotel', at: 'hotel', them: 'key', turns: 4, chal: ['hotel'] },
  { id: 'beach', at: 'beach', them: 'ring', turns: 4, chal: ['sea'] },
  { id: 'party', at: 'party', them: 'gift', turns: 4, chal: [] },
];
const REPLY = ['bad', 'ok', 'good']; // by points: 0, 1 and 2
// The conversations that can be played right now: switched on, and with all of their text in both languages.
const convosFor = (L = Lesson) => CONVOS.filter(c => !c.off && [L.T, L.N].every(X => X.cv && [...Array(c.turns).keys()].every(i => Levels.PARTS.every(p => X.cv[`${c.id}.${i}.${p}`]))));
Object.assign(Lesson, {
  // Some conversations for a level: the ones that were played least come first, and a timed bonus level takes one that suits it.
  pickConvos(n) { const v = this.prog.v || {}, had = c => v[c.id]?.[1] || 0, l = shuffle(convosFor(this)).sort((a, b) => (this.chal ? b.chal.includes(this.chal) - a.chal.includes(this.chal) : 0) || had(a) - had(b)); return l.slice(0, n).map(c => ({ k: 'convo', c: c.id })); },
  cvText(part, X = this.T) { return X.cv[`${this.cv.c.id}.${this.cv.turn}.${part}`]; },
  // Replies are written with spaces between the words, also in languages that don't use them.
  unspaced(s, code) { return LANGS[code].join === '' ? s.replace(/ /g, '') : s; },
  convoHtml(s) {
    const c = CONVOS.find(x => x.id === s.c); if (!c || !convosFor(this).includes(c)) return ''; this.who = this.chal ? CREW[this.chal]() : Npcs.pick();
    this.cv = { c, turn: 0, pts: 0, miss: 0, marks: [], busy: false, before: '', beforeN: '' }; const solid = Model.start(), them = solid ? { rig: 1, hold: { L: c.them } } : { left: PROPS[c.them] }, mine = solid ? { rig: 1, hold: {} } : {};
    return `<div class="scene two ${solid ? 'deep' : ''}">${solid ? '' : `<svg class="place" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${PLACES[c.at]}</svg>`}<div class="cdots" aria-hidden="true">${'<i></i>'.repeat(c.turns)}</div><div class="side you">${avatar(S.av, { cls: 'idle', ...mine })}<div class="bub mine" hidden></div></div><div class="side them">${avatar(this.who, { cls: 'idle', ...them })}<div class="bub" aria-live="polite">${this.convoSays()}</div></div></div>${this.convoTray()}`;
  },
  // What the other one says: the answer to the last reply, and then the next question.
  convoSays(end = false) {
    const c = this.cv, join = (a, b, code) => [a, b].filter(Boolean).join(['zh', 'ja', 'yue'].includes(code) ? '' : ' '), nat = this.own ? this.lang : S.lang; c.now = join(c.before, end ? '' : this.cvText('ask'), this.lang); const means = join(c.beforeN, end ? '' : this.cvText('ask', this.N), nat);
    return `${Voice.can(this.lang) ? this.sayBtn() : ''}<div>${tx(c.now, this.lang, 'big')}${this.own ? '' : `<small class="means">${tx(means, nat)}</small>`}</div>`;
  },
  // The words of all three replies, and on harder levels some that belong to none. What the replies mean stands above them.
  convoTray() {
    const c = this.cv, tk = REPLY.map(k => this.cvText(k).split(' ').filter(Boolean)), out = []; c.replies = tk; this.want = tk[2]; this.answer = tk[2].join('\u0001');
    for (const l of tk) { const left = [...out]; for (const x of l) { const i = left.indexOf(x); if (i < 0) out.push(x); else left.splice(i, 1); } }
    const more = this.quiz ? 0 : Math.max(0, this.stars - 4) * 2, others = shuffle([...Array(c.c.turns).keys()].filter(i => i !== c.turn).flatMap(i => REPLY.flatMap(k => this.T.cv[`${c.c.id}.${i}.${k}`].split(' ')))).filter(x => /\p{L}/u.test(x) && !out.some(y => bare(y) === bare(x)));
    const ideas = this.own ? '' : `<div class="ideas" dir="auto"><b>${esc(t('convoSay'))}</b>${this.scatter(2, [1, 0], 'ideaSpot').map(i => `<span data-idea="${i}">${tx(this.unspaced(this.cvText(REPLY[i], this.N), S.lang), S.lang)}</span>`).join('')}</div>`;
    return this.tray(out.concat([...new Set(others)].slice(0, more)), this.lang, 'words').replace(/(<div class="tiles[^>]*>)/, (m, a) => a + ideas);
  },
  // Which of the three replies was meant. Small slips are understood too, but count as one point at most.
  convoMatch(words) {
    const a = words.map(bare).filter(Boolean), all = this.cv.replies.map(r => r.map(bare).filter(Boolean)), same = all.findLastIndex(r => r.join('') === a.join('')); if (same >= 0) return { i: same, pts: same };
    const lcs = (x, y) => { let p = Array(y.length + 1).fill(0); for (const u of x) { const q = [0]; y.forEach((v, j) => q.push(u === v ? p[j] + 1 : Math.max(p[j + 1], q[j]))); p = q; } return p.at(-1); };
    const near = all.map((r, i) => ({ i, n: [...r].sort().join() === [...a].sort().join() ? 1 : 2 * lcs(r, a) / (r.length + a.length) })).sort((x, y) => y.n - x.n || y.i - x.i)[0];
    return near.n >= .65 ? { i: near.i, pts: Math.min(1, near.i), slip: true } : null;
  },
  async convoSend() {
    const s = this.seg, c = this.cv, words = $$('.slots .tile').map(e => e.dataset.x); if (c.busy || !words.length) return; c.busy = true; const here = () => this.on && this.seg === s && this.cv === c && !this.waiting;
    // Time to hear or read what was said. It holds while a question like "quit?" is open.
    const rest = async (text, max) => { let ms = clamp(600 + text.length * (Voice.can(this.lang) ? 70 : 32), 1100, max); while (ms > 0 && here()) { await wait(100); if (!$('#modal.open') && !document.hidden) ms -= 100; } };
    const got = this.convoMatch(words), L = this.lang, said = this.unspaced(words.join(' '), L), mine = $('.mine'), them = $('.them .bub'), body = $('#lbody'); $('#lcheck').disabled = true; if ($('#lhint')) $('#lhint').disabled = true; $$('.seg .tile').forEach(x => x.disabled = true);
    mine.innerHTML = `<div>${tx(said, L, 'big')}${got?.slip && !this.quiz ? `<small class="slip">${ICON.pencil}${tx(this.unspaced(this.cvText(REPLY[got.i]), L), L)}</small>` : ''}</div>`; mine.hidden = false; them.hidden = true; body.scrollTop = 0; Sound.play('tile'); this.talk('.you', said); await rest(said, 3200); if (!here()) return;
    const last = c.turn === c.c.turns - 1, speak = end => { mine.hidden = true; them.hidden = false; them.innerHTML = this.convoSays(end); this.talk('.them', c.now); };
    if (!got && !c.miss) { // not understood: one more try with the same words
      c.miss = 1; c.before = this.T.cv.huh1; c.beforeN = this.N.cv.huh1; this.react($('.them .av'), false); speak(); c.busy = false; $$('.seg .tile').forEach(x => x.disabled = !!x.dataset.out); this.ready(); if ($('#lhint')) $('#lhint').disabled = s.helped > 1 || !(this.hints > 0); return;
    }
    const pts = got ? c.told ? Math.min(1, got.pts) : c.miss ? Math.min(1, got.pts) : got.pts : 0; c.pts += pts; c.marks.push(pts); if (!this.quiz) $$('.cdots i')[c.turn].className = 'd' + pts;
    c.before = got ? this.cvText(REPLY[got.i] + 'A') : this.T.cv.huh2; c.beforeN = got ? this.cvText(REPLY[got.i] + 'A', this.N) : this.N.cv.huh2; this.react($('.them .av'), !!got && got.i > 0); c.miss = 0; c.told = false; s.helped = 0;
    if (last) { speak(true); $('.seg').classList.add('over'); this.layout(); await rest(c.now, 3200); if (here()) this.convoEnd(); return; }
    c.turn++; $('.seg').classList.toggle('hinted', false); speak(); const box = document.createElement('div'); box.innerHTML = this.convoTray(); $('.slots').replaceWith(box.children[0]); $('.tiles').replaceWith(box.children[0]); if (this.endless) this.left = s.time; c.busy = false; this.foot(); applyDir();
  },
  // Half of the points are enough to get through. Every point is worth a bit of XP.
  convoEnd() {
    const s = this.seg, c = this.cv, pc = Math.round(100 * c.pts / (2 * c.c.turns)), ok = pc >= 50; s.pts = c.pts; s.max = 2 * c.c.turns; s.pc = pc; if (ok) this.react($('.them .av'), true, true);
    if (!this.test) { const v = (this.prog.v ||= {})[s.c] ||= [0, 0]; v[0] = Math.max(v[0], pc); v[1]++; if (!s.review) this.charm = (this.charm || 0) + c.pts; }
    this.result(ok, null, t('convo0'));
  },
  // The first hint tells what was said and which reply is best. The next one says it with the first words, and then with all of them.
  convoHint() {
    const s = this.seg, c = this.cv, btn = $('#lhint'); if (c.busy || !(this.hints > 0)) return; this.hinted = true; this.hints--; Sound.play('star'); this.goalsDraw(); s.helped = (s.helped || 0) + 1; const step = s.helped + (this.own ? 1 : 0);
    if (step === 1) { $('.seg').classList.add('hinted'); $('[data-idea="2"]').classList.add('shine'); this.layout(); }
    else {
      const put = $$('.slots .tile').map(x => x.dataset.x), n = this.want.length; let ok = 0; while (ok < put.length && put[ok] === this.want[ok]) ok++; $$('.slots .tile').slice(ok).reverse().forEach(x => x.click());
      const to = step === 2 && ok < Math.ceil(n / 2) ? Math.ceil(n / 2) : n; for (const w of this.want.slice(ok, to)) $$('.tiles .tile').find(x => x.dataset.x === w)?.click(); if (to === n) c.told = true;
    }
    const left = $('.hleft', btn); if (left) left.textContent = this.hints; btn.disabled = c.told || !(this.hints > 0);
  },
});
