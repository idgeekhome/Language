// The tutorial: the player's own character walks through the app, with a spotlight on what it is talking about.
'use strict';
const Tour = {
  on: false, at: 0, run: 0,
  // What each step says, the screen it is on, what the spotlight is on, and what else the bubble holds.
  steps: [
    { say: 'tut1' }, { say: 'tut2', look: '#langBtn' }, { say: 'tut3', more: 'pins' }, { say: 'tut4', more: 'quiz' },
    { say: 'quizT', tab: 'quiz', look: '#nav [data-tab=quiz]' }, { say: 'tut5', tab: 'rewards', look: '#nav [data-tab=rewards]' }, { say: 'tut6', tab: 'shop', look: '#nav [data-tab=shop]' }, { say: 'tut7', tab: 'profile', look: '#nav [data-tab=profile]' },
    { say: 'tut8', look: '#diffBtn' }, { say: 'tut9', tab: 'settings', look: '#nav [data-tab=settings]' },
  ],
  behind: ['#map', '#backBtn', '#langBtn', '#boardBtn', '#diffBtn', '#panel', '#nav', '#gobar', '#dock'],
  async start() {
    if (this.on || !S || Lesson.on) return; this.on = true; this.at = 0; const el = $('#tour');
    if (tabNow !== 'map') open('map'); while (World.busy) await wait(100); if (World.mode === 'cont') await World.toWorld(true); if (!this.on) return;
    el.innerHTML = `<div class="spot"></div><div class="guide"><span class="gme"></span><div class="gsay card-s" data-ui><p></p><div class="gmore"></div><div class="gdots" aria-hidden="true">${this.steps.map(() => '<i></i>').join('')}</div><div class="acts"></div><button class="link" data-t="skip"></button></div></div>`;
    el.hidden = false; for (const x of this.behind) $(x).inert = true; el.onclick = e => this.tap(e); this.key = e => { if (e.key === 'Escape') this.end(); }; addEventListener('keydown', this.key); this.fit = () => this.place(); addEventListener('resize', this.fit);
    this.show();
  },
  async show() {
    const s = this.steps[this.at], n = ++this.run, el = $('#tour'), last = this.at === this.steps.length - 1; let more = '';
    if (s.more === 'pins') more = [1, 2, 3].map(k => `<span class="tpin"><svg viewBox="0 0 48 64"><path d="M24 2C11 2 2 12 2 24 2 38 24 60 24 60S46 38 46 24C46 12 37 2 24 2Z" fill="#e8112d" stroke="#1d2340" stroke-width="3"/><circle cx="24" cy="23" r="10" fill="#fff" stroke="#1d2340" stroke-width="3"/></svg><b>${'★'.repeat(k)}</b></span>`).join('');
    if (s.more === 'quiz') more = await this.quiz(); if (n !== this.run || !this.on) return;
    if (tabNow !== (s.tab || 'map')) open(s.tab || 'map');
    $('.gsay p', el).textContent = t(s.say); $('.gmore', el).innerHTML = more; $('.gmore', el).className = 'gmore ' + (s.more || ''); $$('.gdots i', el).forEach((d, i) => d.classList.toggle('on', i === this.at));
    $('.acts', el).innerHTML = `${this.at ? `<button class="btn ghost" data-t="back">${esc(t('back'))}</button>` : ''}<button class="btn go" data-t="next" ${s.more === 'quiz' ? 'disabled' : ''}>${esc(t(last ? 'done' : 'cont'))}</button>`;
    const skip = $('[data-t=skip]', el); skip.textContent = t('tutSkip'); skip.hidden = last;
    const me = $('.gme', el); me.innerHTML = avatar(S.av, { view: 'head', cls: 'idle' }); const a = $('.av', me); a.classList.add('talking'); setTimeout(() => a.classList.remove('talking'), Math.min(3200, 700 + t(s.say).length * 22));
    applyDir(); Sound.play('talk'); this.place(); for (const ms of [200, 420, 800]) setTimeout(() => { if (n === this.run) this.place(); }, ms); // tabs grow when they open
    $(s.more === 'quiz' ? '.opt' : '[data-t=next]', el).focus({ preventScroll: true });
  },
  // A question like the ones in levels: a word in another language, and three answers in the player's own.
  async quiz() {
    const code = S.lang === 'es' ? 'fr' : 'es'; await loadLang(code).catch(() => { }); const from = DATA[code] ? code : 'en', mine = DATA[S.lang].w; this.right = 12;
    return `<div class="tword"><small>${esc(langName(from))}</small><b lang="${from}" dir="auto">${esc(DATA[from].w[12])}</b></div><div class="topts">${shuffle([12, 13, 2]).map(i => `<button class="opt" data-w="${i}">${esc(mine[i])}</button>`).join('')}</div>`;
  },
  // Puts the spotlight around its target and the bubble on the free side of the screen.
  place() {
    const el = $('#tour'), g = $('.guide', el), spot = $('.spot', el), s = this.steps[this.at], x = s.look && ($(s.look) || $('#nav [data-tab=more]')); if (!g) return;
    const dock = !!x && Mode.go && !x.closest('#nav'); g.classList.toggle('dock', dock); g.classList.toggle('low', !!x && !dock && !x.closest('#nav')); g.classList.toggle('high', !!x && !!x.closest('#nav')); spot.classList.toggle('none', !x); if (!x) return;
    // Signs swing and tabs grow, so the box is taken from their layout, not from how they look at this moment.
    const p = x.closest('#nav') ? View.rect($('#nav')) : null, r = p ? { left: p.left + x.offsetLeft, top: p.top + x.offsetTop, width: x.offsetWidth, height: x.offsetHeight } : View.rect(x), m = p ? 5 : 9;
    Object.assign(spot.style, { left: r.left - m + 'px', top: r.top - m + 'px', width: r.width + m * 2 + 'px', height: r.height + m * 2 + 'px' });
  },
  tap(e) {
    const b = e.target.closest('button'); if (!b) return; const w = b.dataset.w, k = b.dataset.t;
    if (w) {
      const ok = +w === this.right; b.classList.add(ok ? 'yes' : 'no'); Sound.play(ok ? 'right' : 'wrong'); if (!ok) return void (b.disabled = true);
      $$('.topts .opt').forEach(o => o.disabled = true); const n = $('#tour [data-t=next]'); n.disabled = false; n.focus({ preventScroll: true }); return;
    }
    if (k === 'back') { Sound.play('tap'); this.at--; this.show(); } else if (k === 'skip') { Sound.play('tap'); this.end(); }
    else if (k === 'next') { if (this.at < this.steps.length - 1) { Sound.play('tap'); this.at++; this.show(); } else this.end(true); }
  },
  // Finished or skipped: it does not come back by itself. At the end the player picks a language.
  end(all) {
    if (!this.on) return; this.on = false; this.run++; const el = $('#tour'); el.hidden = true; el.innerHTML = ''; for (const x of this.behind) $(x).inert = false; removeEventListener('keydown', this.key); removeEventListener('resize', this.fit);
    if (!S) return; delete S.tut; save(); if (tabNow !== 'map') open('map'); if (all) { confetti(); Sound.play('win'); setTimeout(() => { if (S && tabNow === 'map' && !Lesson.on) pickLanguage(); }, animOn() ? 1100 : 0); }
  },
};
