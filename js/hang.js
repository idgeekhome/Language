// Hangman, a question in levels with three stars or more. The player sees a picture and spells its word with letters to tap.
// Every wrong letter, and every time the clock runs out, makes the player's own character draw the next part on the board. When the drawing is finished, the word is lost.
'use strict';
const HANG_PARTS = ['M22 226H112M44 226V20', 'M42 22H136M46 54 78 22', 'M132 22V56', 'M132 56a21 21 0 1 0 .1 0', 'M132 98V156', 'M132 112 106 136M132 112 158 136', 'M132 156 110 194M132 156 154 194'];
// By stars: how many parts are on the board from the start, seconds for each part, and letters that are not in the word. Harder and Insane have a shorter clock (DIFF in js/map.js).
const HANG = { 3: [0, 16, 5], 4: [1, 14, 6], 5: [1, 12, 7], 6: [2, 10, 8] };
Object.assign(Lesson, {
  hangKey(c) { return c.toLocaleLowerCase(LANGS[this.lang].tts); },
  isLetter: c => /[\p{L}\p{N}]/u.test(c),
  // A word for hangman has a real picture, not a number, and at least two different letters.
  hangs(w) { return this.spells(w) && !picHtml(w).includes('num') && new Set(graphemes(this.T.w[w]).filter(this.isLetter)).size > 1; },
  hangHtml(s) {
    const L = this.lang, word = graphemes(this.T.w[s.w]), [drawn, base, room] = HANG[clamp(this.stars, 3, 6)], secs = Math.round(base * (this.diff.clock || 1)), need = [...new Set(word.filter(this.isLetter).map(c => this.hangKey(c)))], more = [];
    for (const c of shuffle(shuffle(this.near(s.w)).slice(0, 14).flatMap(x => graphemes(this.T.w[x]))).map(x => this.hangKey(x))) if (more.length < Math.min(room, Math.max(4, 14 - need.length)) && this.isLetter(c) && !need.includes(c) && !more.includes(c)) more.push(c);
    this.hang = { word, need: new Set(need), drawn, secs, left: secs, slips: 0 }; this.speak = this.T.w[s.w]; const dir = LANGS[L].rtl ? 'rtl' : 'ltr';
    return `<div class="scene one you hang"><div class="hboard"><svg viewBox="0 0 190 244" aria-hidden="true">${HANG_PARTS.map((d, i) => `<path pathLength="1" class="${i < drawn ? 'on' : ''}" d="${d}"/>`).join('')}<g class="hface"><path d="M124 73V79M140 73V79"/><path class="hm" d="M125 88Q132 83 139 88"/></g></svg><div class="hclock" role="timer"><i></i></div></div><div class="hwho"><span class="pic">${picHtml(s.w)}</span>${avatar(S.av, { cls: 'idle', rig: 1 })}</div></div>
<div class="hword" lang="${L}" dir="${dir}">${word.map(c => this.isLetter(c) ? `<u data-c="${esc(this.hangKey(c))}" data-x="${esc(c)}"></u>` : `<s>${esc(c)}</s>`).join('')}</div>
<div class="tiles letters htiles" dir="${dir}" lang="${L}">${need.concat(more).sort((a, b) => a.localeCompare(b, LANGS[L].tts)).map(c => `<button class="tile" data-h="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
  },
  // A letter was tapped.
  hangTap(b) {
    const h = this.hang, c = b.dataset.h; b.disabled = true; if (!h.need.has(c)) { b.classList.add('no'); h.slips++; Sound.play('off'); return this.hangDraw(); }
    b.classList.add('yes'); this.hangShow(c); Sound.play('tile', 6 - h.need.size); if (h.need.size) return;
    const x = S.st; if (!this.test) { x.hang = (x.hang || 0) + 1; if (!h.slips) x.hangOk = (x.hangOk || 0) + 1; } this.say(this.speak); this.react($('.hang .av'), true); this.result(true, null);
  },
  hangShow(c, late) { this.hang.need.delete(c); $$('.hword u').forEach(u => { if (u.dataset.c === c) { u.textContent = u.dataset.x; u.classList.add(late ? 'late' : 'on'); } }); },
  // The character draws the next part. A new part starts the clock again.
  hangDraw() {
    const h = this.hang, all = $$('.hboard svg>path'), a = $('.hang .av'); all[h.drawn++].classList.add('on'); h.left = h.secs; if (a.classList.contains('rig')) Rig.act(a, 'draw'); Sound.play('chalk');
    if (h.drawn > 3) $('.hface').classList.add('on'); if (h.drawn < all.length) return;
    $('.hboard').classList.add('lost'); for (const c of [...h.need]) this.hangShow(c, true); this.missed(this.seg.w); this.say(this.speak); setTimeout(() => this.react(a, false), 900); this.result(false, this.speak);
  },
  hangTick(d) {
    const h = this.hang, was = Math.ceil(h.left); h.left -= d; const now = Math.ceil(h.left), e = $('.hclock'); if (!e) return; e.firstChild.style.width = 100 * Math.max(0, h.left / h.secs) + '%'; e.classList.toggle('low', h.left < 4);
    if (now < 4 && now > 0 && now !== was) Sound.play('tick'); if (h.left <= 0) { h.slips++; this.hangDraw(); }
  },
  // A hint puts in the next missing letter, and the first one also takes away half of the letters that do not belong.
  hangHint(first) {
    const h = this.hang, u = $$('.hword u').find(x => h.need.has(x.dataset.c)); if (!u) return true; const b = $$('.htiles .tile').find(x => x.dataset.h === u.dataset.c), last = h.need.size === 1;
    if (first) shuffle($$('.htiles .tile').filter(x => !x.disabled && !h.need.has(x.dataset.h))).filter((_, i) => i % 2 === 0).forEach(x => x.disabled = true);
    h.left = h.secs; h.slips++; if (last) this.seg.shown = 1; this.hangTap(b); return last;
  },
});
