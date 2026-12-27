// The quiz: questions about words and sentences the player has already learned. No hints, and right or wrong is only told at the end.
'use strict';
// The amounts of questions. A longer one opens once half as many words were met, see quizOpen.
const QUIZ_SIZES = [10, 20, 40, 60, 80, 100], QUIZ_TOP = 100, QUIZ_MAX = 6;
let quizLang = null, quizSize = 10;
// What can be asked in a language: the words met in levels, and the sentences that were answered right at least once.
const quizWords = l => S.prog[l] ? Object.keys(S.prog[l].w).map(Number) : [];
const quizOpen = n => Live.quiz.filter((x, i) => !i || n * 2 >= x);
function panelQuiz(b) {
  const mine = Object.keys(S.prog).filter(l => quizWords(l).length > 3).sort((x, y) => S.prog[y].n - S.prog[x].n); if (!mine.includes(quizLang)) quizLang = S.learn && mine.includes(S.learn.lang) ? S.learn.lang : mine[0] || null;
  const n = quizLang ? quizWords(quizLang).length : 0, sizes = quizOpen(n), next = Live.quiz[sizes.length], best = quizLang && progOf(quizLang).s.quiz; if (quizLang && !sizes.includes(quizSize)) quizSize = sizes.at(-1);
  b.innerHTML = `${headRow('quiz')}<div class="hero short">${sceneBg(S.av)}${model(S.av)}</div>` + (quizLang ? `<p class="qtext">${esc(t('quizT'))} ${esc(t('quizMix'))}</p>${mine.length > 1 ? langTabs(mine, quizLang) : `<p class="sub">${esc(langName(quizLang))}</p>`}
<div class="card-s qcard"><div class="qrow"><b>${n} ${esc(t('words'))}</b>${best != null ? `<span class="record old">${ICON.trophy}${esc(t('best', { n: best + '%' }))}</span>` : ''}</div><div class="qsizes" role="radiogroup" aria-label="${esc(t('quiz'))}">${sizes.map(x => `<button role="radio" data-q="${x}" aria-checked="${x === quizSize}">${esc(t('quizN', { n: x }))}</button>`).join('')}</div>${next ? `<p class="note">${esc(t('qMore', { n: next, w: Math.ceil(next / 2) }))}</p>` : ''}<button class="btn go wide" id="qgo">${esc(t('start'))}</button></div>`
    : `<div class="card-s qcard"><p class="empty">${ICON.quiz}${esc(t('quizNone'))}</p><button class="btn go wide" id="qmap">${esc(t('map'))}</button></div>`);
  $$('[data-ml]', b).forEach(x => x.onclick = () => { quizLang = x.dataset.ml; Sound.play('tap'); open('quiz'); }); $$('[data-q]', b).forEach(x => x.onclick = () => { quizSize = +x.dataset.q; Sound.play('pop'); $$('[data-q]', b).forEach(y => y.setAttribute('aria-checked', y === x)); });
  Admin.quiz(b);
  if ($('#qmap')) $('#qmap').onclick = () => { Sound.play('down'); open('map'); }; if ($('#qgo')) $('#qgo').onclick = () => startQuiz();
}
async function startQuiz() {
  const o = { lang: quizLang, stars: 3, cont: World.cont || '', quiz: quizSize }; Sound.play('whoosh'); try { await Promise.all([loadLang(o.lang), loadLang(S.lang)]); } catch { return toast(ICON.cross, t('netErr')); }
  if (!Lesson.on) await toWhite(() => Lesson.start(o));
}
Object.assign(Lesson, {
  planQuiz() {
    const T = this.T, N = this.N, x = this.prog.x, hear = Voice.can(this.lang), all = quizWords(this.lang).filter(w => T.w[w] && N.w[w] && !Levels.item('w', w).off), ask = all.filter(w => this.own ? PICS[w] !== '-' : bare(T.w[w]) !== bare(N.w[w])); this.known = all;
    // Words that went wrong lately come first, then the rest in any order. Longer quizzes ask for a word a second time, but in another way.
    const pool = shuffle(ask.length ? ask : all).sort((a, b) => (x[b] ? 1 : 0) - (x[a] ? 1 : 0)), lines = shuffle(Object.keys(this.prog.f || {}).map(Number).filter(i => T.p[i] && N.p[i] && !Levels.item('p', i).off)); this.words = pool; this.phrases = phrasesFor(this.stars);
    // People to talk to are always part of it: lines that were answered well before, or easy ones. Conversations with slang join in once a level had them.
    const P = this.prog, done = P.t || {}, chat = shuffle(Levels.chats().filter(c => !c.hard).flatMap(c => c.say.map(x => ({ x, at: x[4] || c.at })))).sort((a, b) => (done[b.x[0] + '-' + b.x[1]] || 0) - (done[a.x[0] + '-' + a.x[1]] || 0) || HARD[a.x[0]] - HARD[b.x[0]]), v = P.v || {};
    const out = chat.slice(0, Math.max(1, Math.round(this.quiz * .12))).map(c => ({ k: 'talk', ...c, chat: {} })); if (P.v || P.s.star.slice(3).some(n => n)) out.push(...shuffle(convosFor(this)).sort((a, b) => (v[b.id]?.[0] >= 50) - (v[a.id]?.[0] >= 50)).slice(0, this.quiz < 40 ? 1 : 2).map(c => ({ k: 'convo', c: c.id })));
    // Everything else is made of the kinds of questions that went well in levels. Before anything was counted, it is the plain ones.
    const plain = [...(this.own ? [] : ['choose', 'back']), 'pic', ...(hear ? ['listen'] : []), ...(hear || !this.own ? ['build'] : []), ...(P.s.star.slice(2).some(n => n) ? ['spell'] : [])], may = k => k !== 'talk' && k !== 'convo' && !(this.own && (k === 'choose' || k === 'back')) && (hear || k !== 'listen' && !(this.own && (k === 'blank' || k === 'build')));
    const K = P.k || {}, well = Object.keys(K).filter(k => Object.hasOwn(SECS, k) && may(k) && K[k][0] / K[k][1] >= .6), kinds = well.length > 1 ? well : [...new Set([...well, ...plain])], used = {}, fresh = (k, w) => !(used[w] ||= []).includes(k);
    // Finds something to ask for a kind of question, or nothing where that is not possible.
    const W = f => { const i = pool.findIndex(f); return i < 0 ? null : pool.splice(i, 1).map(w => (pool.push(w), w))[0]; }, make = (k, again) => {
      const free = w => again || fresh(k, w), P = n => { const i = lines.findIndex(p => this.tokens(p).length >= n && Levels.asks(k, 'p', p)); return i < 0 ? null : lines.splice(i, 1)[0]; };
      if (k === 'match') { const ws = []; for (let i = 0; i < 4; i++) { const w = W(w => !ws.includes(w) && (!this.own || PICS[w] !== '-') && Levels.asks(k, 'w', w)); if (w != null) ws.push(w); } return ws.length > 3 ? { k, ws } : null; }
      if (k === 'build' || k === 'blank') { const p = P(k === 'build' ? 2 : 3); return p == null ? null : { k, p }; }
      if (['choose', 'back', 'listen'].includes(k) && Math.random() < .25) { const p = P(1); if (p != null) return { k, p }; }
      const w = W(w => free(w) && Levels.asks(k, 'w', w) && (k === 'pic' ? PICS[w] !== '-' : k === 'spell' ? this.spells(w) : k === 'hang' ? this.hangs(w) : true)); if (w == null) return null; (used[w] ||= []).push(k); return { k, w };
    };
    for (let i = 0, bag = []; out.length < this.quiz; i++) { if (!bag.length) bag = shuffle(kinds); const s = make(bag.pop(), i > this.quiz) || (i > this.quiz * 3 ? make(this.own ? 'pic' : 'back', true) || { k: this.own ? 'pic' : 'back', w: pool[i % pool.length] } : null); if (s) out.push(s); }
    return shuffle(out.slice(0, this.quiz));
  },
  // Keeps the answer and goes on, without a word about whether it was right.
  quizAnswer(v) {
    const s = this.seg, L = this.lang, name = (code, x) => s.p != null ? showP(code, +x) : (code === L ? this.T : this.N).w[+x], join = LANGS[L].join === '' ? '' : ' ';
    if (s.k === 'talk') { s.said = showP(L, +v); s.want = showP(L, s.x[1]); s.asked = showP(L, s.x[0]); s.ask = L; }
    else {
      s.said = s.k === 'spell' || s.k === 'blank' ? v : s.k === 'build' ? v.split('\u0001').join(join) : name(s.k === 'choose' ? S.lang : L, v);
      // A sentence counts in any order of equal words, and a word counts when another word is written the same way.
      s.want = s.k === 'choose' ? name(S.lang, s.p ?? s.w) : s.p != null ? showP(L, s.p) : this.T.w[s.w]; s.asked = s.k === 'choose' ? name(L, s.p ?? s.w) : this.own ? '' : name(S.lang, s.p ?? s.w); s.ask = s.k === 'choose' ? L : S.lang;
    }
    s.ok = v === this.answer; Sound.play('tile'); this.tally(s.k, s.ok); this.next();
  },
  // Pairs, hangman and conversations tell by themselves when they are over.
  quizMark(ok) {
    const s = this.seg, L = this.lang; this.waiting = true; s.ok = ok; this.tally(s.k, ok); s.ask = L;
    if (s.k === 'convo') { s.asked = this.T.cv[s.c + '.0.ask']; s.want = `${s.pts}/${s.max}`; } else if (s.k === 'match') s.want = s.ws.map(w => this.T.w[w]).join(', '); else { s.want = this.T.w[s.w]; s.asked = this.own ? '' : this.N.w[s.w]; s.ask = S.lang; }
    setTimeout(() => { if (this.on && this.seg === s) this.next(); }, s.k === 'match' ? 350 : 1100);
  },
  quizDone() {
    this.stop(); const q = this.segs, n = q.length, ok = q.filter(s => s.ok).length, pc = Math.round(100 * ok / n), p = this.prog, before = passLevel(passNow()), record = pc > (p.s.quiz ?? 0), xp = ok * 2 + (ok === n ? 10 : 0), secs = Math.round(this.used);
    for (const s of q) { const ws = s.ws || (s.w != null ? [s.w] : []); if (s.ok) for (const w of ws) { if (p.x[w] && --p.x[w] <= 0) delete p.x[w]; } else ws.forEach(w => this.missed(w)); } for (const w of new Set(q.filter(s => s.ok).flatMap(s => s.ws || (s.w != null ? [s.w] : [])))) p.w[w] = (p.w[w] || 0) + 1;
    p.s.quiz = Math.max(p.s.quiz ?? 0, pc); S.st.quiz = (S.st.quiz || 0) + 1; if (ok === n) S.st.quizOk = 1; S.xp += xp; passXp(xp); p.xp = (p.xp || 0) + xp; if (ok) this.streaks(); save(); badge();
    const main = $('#lesson'); main.innerHTML = `<main class="results"><h1 data-ui>${esc(t('quiz'))}</h1><div class="scene two win"><div class="side you">${avatar(S.av, { cls: pc >= 50 ? emoteCls(S.av) : 'idle' })}</div></div>
<div class="rxp"><b data-count="${ok}">0</b><b>/${n}</b></div>${record ? `<p class="record">${ICON.trophy}${esc(t('record'))}</p>` : `<p class="record old">${esc(t('best', { n: p.s.quiz + '%' }))}</p>`}<div class="stats three" data-ui><div><b class="g">${pc}%</b>${esc(t('right'))}</div><div><b>+${xp}</b>XP</div><div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b>${esc(t('time'))}</div></div>
<ol class="qlist" data-ui>${q.map(s => `<li class="${s.ok ? 'ok' : 'bad'}">${s.ok ? ICON.tick : ICON.cross}<div>${s.asked ? `<span class="qa">${tx(s.asked, s.ask)}</span>` : s.w != null ? `<span class="pic">${picHtml(s.w)}</span>` : ''}<b>${tx(s.want, s.k === 'choose' ? S.lang : this.lang)}</b>${s.ok || !s.said ? '' : `<small>${esc(t('quizYou'))}: ${tx(s.said, s.k === 'choose' ? S.lang : this.lang)}</small>`}</div></li>`).join('')}</ol>
${this.passBar(before)}</main><footer id="lfoot"><div class="inner"><button class="btn ghost" id="rmap">${esc(t('back'))}</button><button class="btn go" id="ragain">${esc(t('start'))}</button></div></footer>`;
    applyDir(); Sound.play('win'); if (pc >= 80) confetti(); this.roll(ok);
    $('#rmap').onclick = () => this.leave(); $('#ragain').onclick = () => { const o = { lang: this.lang, stars: 3, cont: this.cont, quiz: this.quiz }; toWhite(() => this.start(o)); }; setTimeout(checkAch, 900);
  },
});
