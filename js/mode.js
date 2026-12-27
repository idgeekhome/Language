// "On the go": a second arrangement of the whole app, made for phones. A bar on top, everything that is tapped often at the bottom,
// long pages split into sections, and sheets that rise from below. How it looks is in css/go.css. The choice is kept per device, in Settings.
'use strict';
// The pages of the app in the order of the bar. `show` can keep a page away from players it is not for.
const TABS = [{ k: 'quiz' }, { k: 'map' }, { k: 'profile' }, { k: 'rewards' }, { k: 'shop' }, { k: 'settings' }, { k: 'admin', show: () => isAdmin }];
const Mode = {
  MAIN: ['quiz', 'rewards', 'map', 'shop'], // these stay in the bar, all other pages are behind "More"
  part: {}, // the open section of every page
  get go() { return document.body.dataset.mode === 'go'; },
  // How much of the map is behind the buttons and the tabs.
  get low() { return View.h > 500 ? 222 : 128; },
  shelf: null, pass: null, // the open catalogue and the open pass on the Passes page
  pages() { return TABS.filter(x => !x.show || x.show()).map(x => x.k); },
  // The buttons of the bar.
  tabs() { return this.go ? [...this.MAIN, 'more'] : this.pages(); },
  on(k) { return k === tabNow || k === 'more' && !this.MAIN.includes(tabNow); },
  set() { document.body.dataset.mode = S && Device.get().ui === 'go' ? 'go' : 'classic'; },
  // After a change of the arrangement, everything outside the open page is drawn again.
  fit() { if (!$('#gobar')) this.build(); if (S) nav(); badge(); this.bar(); this.levels(); Social.dots(); },
  build() {
    const bar = document.createElement('header'), dock = document.createElement('div'), rope = document.createElement('div'); rope.id = 'gorope'; rope.innerHTML = '<svg viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true" fill="none"><path d="M-4 3Q200 22 404 3" stroke="#7a5a35" stroke-width="5"/><path d="M-4 3Q200 22 404 3" stroke="#e3c48f" stroke-width="2.800" stroke-dasharray="6 3"/></svg>'; bar.id = 'gobar'; bar.setAttribute('data-ui', ''); dock.id = 'dock'; dock.setAttribute('data-ui', ''); $('#nav').before(bar, rope, dock);
    bar.innerHTML = '<button class="gome"></button><b class="gotitle"></b><button class="mycoins"></button>';
    $('.gome', bar).onclick = () => { if (tabNow === 'profile' || World.busy) return; Sound.play('whoosh'); open('profile'); }; $('.mycoins', bar).onclick = () => { if (tabNow === 'shop' || World.busy) return; Sound.play('whoosh'); open('shop'); };
    // The levels of a continent, for the thumb. They do the same as the pins on the map.
    dock.onclick = e => { const b = e.target.closest('[data-l]'); if (b) $(`#pins [data-pin="${b.dataset.l}"]`)?.click(); };
  },
  // The bar on top: who plays or the way back, where we are, and the coins.
  bar() {
    if (!this.go || !S || !$('#gobar')) return; const l = World.lang(), map = tabNow === 'map', deep = tabNow === 'rewards' && this.shelf, title = deep ? this.pass ? passName(PASS[this.pass]) : this.tierName(deep) : !map ? t(PAGENAME[tabNow] || tabNow) : l ? langName(l) : S.name;
    document.body.toggleAttribute('data-deep', !!deep); const me = $('.gome'), look = JSON.stringify(S.av); if (me.dataset.look !== look) { me.dataset.look = look; me.innerHTML = avatar({ ...S.av }, { view: 'head' }); } me.setAttribute('aria-label', t('profile')); $('.gotitle').textContent = title; $('#gobar .mycoins').setAttribute('aria-label', `${t('coins')}: ${S.coins}. ${t('shop')}`);
  },
  levels() {
    const d = $('#dock'); if (!d) return; const l = this.go && S && World.mode === 'cont' ? World.pins() : [];
    d.innerHTML = l.map(([, , s], i) => `<button data-l="${i}" class="${s ? '' : 'gold'}" aria-label="${s ? s + '★' : esc(t('endless'))}">${woodSign(Math.round((Math.min(View.w, 620) - 24) / l.length - 8), 50)}${s ? `<b>${s}</b><span>★</span>` : '<b>?</b>'}</button>`).join(''); d.dataset.n = l.length;
  },
  // Pages that are not in the bar.
  async more() {
    Sound.play('tap'); let to = null; const rest = this.pages().filter(k => !this.MAIN.includes(k)), at = rest.indexOf('settings'), list = [...rest.slice(0, at), 'friends', 'board', ...rest.slice(at)], n = Social.news;
    await ask(`<h2>${esc(t('more'))}</h2><div class="gomore">${list.map(k => `<button data-go="${k}" class="${k === tabNow ? 'on' : ''}">${k === 'board' ? ICON.trophy : ICON[k]}<span>${esc(t(PAGENAME[k] || k))}</span>${k === 'friends' && n ? `<i class="count">${n}</i>` : ''}</button>`).join('')}</div>`, [[t('cancel'), 'ghost', 0]], m => { $$('[data-go]', m).forEach(b => b.onclick = () => { to = b.dataset.go; $('[data-b]', m).click(); }); });
    if (to && to !== tabNow && S) { Sound.play('whoosh'); open(to); }
  },
  // Splits a long page into sections, with a row of buttons on top to choose one.
  split(k, b) {
    if (!this.go) return; let l = [];
    if (k === 'settings') l = [['sAcct', 'sAcct'], ['sGen', 'sGen,sMove,help'], ['tabUi', 'uiMode,size']].map(([n, ks]) => [t(n), ks.split(',').map(x => $(`[data-s=${x}]`, b))]);
    else if (k === 'admin') { const all = $$('.sset', b), edit = e => !!$('#adon,.adform', e); l = [[t('sGen'), all.filter(e => !edit(e))], [t('adEdit'), all.filter(edit)]]; }
    else if (k === 'profile') { const all = [...b.children].filter(e => !e.matches('.phead,.sbar')), a = all.findIndex(e => e.matches('.ptitle')), z = all.findIndex(e => e.matches('.achwrap')); l = [[t('me'), all.slice(0, a)], [t('learned'), all.slice(a, z)], [t('achievements'), all.slice(z)]]; }
    if (l.length < 2) return; const now = Math.min(this.part[k] || 0, l.length - 1), row = document.createElement('div'), was = this.left?.[0] === k ? this.left[1] : null;
    row.className = 'gochips'; row.setAttribute('role', 'tablist'); row.innerHTML = l.map(([x], i) => `<button role="tab" data-part="${i}" aria-selected="${i === now}">${esc(x)}</button>`).join(''); b.prepend(row);
    l.forEach(([, es], i) => es.forEach(e => e.classList.toggle('gohide', i !== now))); if (was != null) row.scrollLeft = was; else { const on = $('[aria-selected=true]', row); row.scrollLeft += View.rect(on).left - View.rect(row).left - (row.clientWidth - on.offsetWidth) / 2; }
    this.left = [k, row.scrollLeft]; row.onscroll = () => { this.left = [k, row.scrollLeft]; };
    $$('[data-part]', row).forEach(x => x.onclick = () => { const n = this.part[k] = +x.dataset.part; Sound.play('tap'); $$('[data-part]', row).forEach(y => y.setAttribute('aria-selected', y === x)); l.forEach(([, es], i) => es.forEach(e => e.classList.toggle('gohide', i !== n))); Place.at(0); placeBars(); });
  },
  /* ---------- Passes: a shelf of catalogues, then the passes in one of them, then the pass ---------- */
  tierName: k => t(k === 'owned' ? 'owned' : k === 'legendary' ? 'tierLegendary' : RNAME[k]),
  // Draws the first two steps. The pass itself is the same page as in Classic, so then this says false.
  passes(b) {
    if (this.pass && Live.off(this.pass) && !Admin.on) this.pass = null; if (!this.go || this.pass && PASS[this.pass]) return false; if (this.shelf && !inTier(this.shelf).length) this.shelf = null;
    const ends = Object.fromEntries(limitedNow().map(x => [x.p.id, x.end])), look = p => `style="--p1:#${p.bg[0]};--p2:#${p.bg[1]}"`, news = p => S.passes[p.id] && claimable(p.id).length;
    if (!this.shelf) {
      b.innerHTML = `<div class="shelf">${['owned', 'basic', 'cool', 'awesome', 'legendary', 'limited'].map(k => [k, inTier(k)]).filter(([k, l]) => l.length).map(([k, l], i) => `<button class="t-${k}" data-shelf="${k}" style="--i:${i}"><b>${esc(this.tierName(k))}</b><span class="many">${ICON.rewards}${l.length}</span><span class="fan">${l.slice(0, 3).map(p => `<i ${look(p)}>${itemArt(passFace(p))}</i>`).join('')}</span>${k === 'owned' && passClaims() ? '<i class="new"></i>' : ''}</button>`).join('')}</div>`;
      $$('[data-shelf]', b).forEach(x => x.onclick = () => { this.shelf = passTab = x.dataset.shelf; this.turn('whoosh'); }); return true;
    }
    b.innerHTML = `${this.shelf === 'limited' ? `<p class="sub limnote">${esc(t('limNote'))}</p>` : ''}<div class="pgrid">${inTier(this.shelf).map((p, i) => { const o = S.passes[p.id]; return `<button class="pcard ${Live.off(p.id) ? 'adoff' : ''}" data-pass="${p.id}" ${look(p).slice(0, -1)};--i:${i}">${ends[p.id] ? `<em class="ends">${ICON.gTime}<span data-left="${ends[p.id]}">${esc(left(ends[p.id] - Date.now()))}</span></em>` : ''}${itemArt(passFace(p))}<b>${esc(passName(p))}</b><span>${p.id === passNow() ? ICON.tick + esc(t('active')) : o ? `${passLevel(p.id)}/${p.n}` : ICON.coin + p.cost}</span>${news(p) ? '<i class="new"></i>' : ''}</button>`; }).join('')}</div>`;
    $$('[data-pass]', b).forEach(x => x.onclick = () => { this.pass = passView = x.dataset.pass; this.turn('whoosh'); }); return true;
  },
  turn(snd) { Sound.play(snd); open('rewards'); Place.at(0); },
  // One step back, or all the way to the catalogues.
  up(all) { if (all || !this.pass) this.shelf = null; this.pass = null; this.turn('whoosh'); },
  // The two choices in Settings.
  card() {
    const now = this.go ? 'go' : 'classic', pic = go => `<svg viewBox="0 0 40 64" aria-hidden="true"><rect x="2" y="2" width="36" height="60" rx="7" fill="var(--bg)" stroke="var(--selb)" stroke-width="3"/>${go ? '<path d="M6 7H34V13H6Z" fill="var(--selb)"/><rect x="7" y="35" width="26" height="7" rx="3" fill="var(--go)"/><path d="M4 48H36V56Q36 60 32 60H8Q4 60 4 56Z" fill="var(--selb)"/>' : '<path d="M8 4V12M16 4V12" stroke="#8a5a34" stroke-width="1.500"/><rect x="6" y="11" width="12" height="7" rx="1.500" fill="#c98a4b"/><rect x="21" y="11" width="13" height="7" rx="1.500" fill="#c98a4b"/><rect x="8" y="49" width="24" height="7" rx="3.500" fill="var(--selb)"/>'}</svg>`;
    return `<div class="card-s modes">${[['classic', 'uiClassic', 'uiClassicT'], ['go', 'uiGo', 'uiGoT']].map(([k, n, d]) => `<button data-mode-to="${k}" aria-pressed="${k === now}">${pic(k === 'go')}<b>${esc(t(n))}</b><small>${esc(t(d))}</small></button>`).join('')}</div>`;
  },
  wire(b) { $$('[data-mode-to]', b).forEach(x => x.onclick = () => { if ((x.dataset.modeTo === 'go') === this.go) return; Device.set({ ui: x.dataset.modeTo }); this.left = null; this.part.settings = 2; // the tab with this choice
     Device.fit(); Sound.play('whoosh'); const card = () => $('.modes', b).getBoundingClientRect().top; open('settings'); if (this.go) Place.at(0); else Place.at(b.scrollTop + (card() - 90) / View.k); }); },
};
const PAGENAME = { chat: 'chatT', rewards: 'passes', user: 'profile', aduser: 'admin' };
