// "On the go": a second arrangement of the whole app, made for phones. A bar on top, everything that is tapped often at the bottom,
// long pages split into sections, and sheets that rise from below. How it looks is in css/go.css. The choice is kept per device, in Settings.
'use strict';
// The pages of the app in the order of the bar. `show` can keep a page away from players it is not for.
const TABS = [{ k: 'quiz' }, { k: 'map' }, { k: 'profile' }, { k: 'rewards' }, { k: 'shop' }, { k: 'settings' }, { k: 'admin', show: () => isAdmin }, { k: 'creator', show: () => isAdmin }];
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
  // Phones start with "On the go", computers and tablets with Classic, until the player picks one.
  set() { document.body.dataset.mode = S && (Device.get().ui || (Start.phone ? 'go' : 'classic')) === 'go' ? 'go' : 'classic'; },
  // After a change of the arrangement, everything outside the open page is drawn again.
  fit() { if (!$('#gobar')) this.build(); if (S) nav(); badge(); this.bar(); this.levels(); Social.dots(); },
  build() {
    const bar = document.createElement('header'), dock = document.createElement('div'), rope = document.createElement('div'); rope.id = 'gorope'; rope.innerHTML = '<canvas></canvas>'; bar.id = 'gobar'; bar.setAttribute('data-ui', ''); dock.id = 'dock'; dock.setAttribute('data-ui', ''); $('#nav').before(bar, rope, dock);
    bar.innerHTML = '<button class="gome"></button><b class="gotitle"></b><button class="mycoins"></button>';
    $('.gome', bar).onclick = () => { if (tabNow === 'profile' || World.busy) return; Sound.play('whoosh'); open('profile'); }; $('.mycoins', bar).onclick = () => { if (tabNow === 'shop' || World.busy) return; Sound.play('whoosh'); open('shop'); };
    // The levels of a continent, for the thumb. They do the same as the pins on the map.
    dock.onclick = e => { const b = e.target.closest('[data-l]'); if (b) $(`#pins [data-pin="${b.dataset.l}"]`)?.click(); };
  },
  /* ---------- The signs on the map hang from a rope across the screen, the lower ones from the upper ones ---------- */
  // Where every sign hangs when nothing moves. Its wood is drawn in its real size, so that nothing is stretched.
  rig() {
    const W = View.w, dock = $('#dock'), box = (e, x = 0, y = 0) => ({ e, x: e.offsetLeft + x, y: e.offsetTop + y, w: e.offsetWidth, h: e.offsetHeight }), view = document.body.dataset.view, l = (view === 'cont' ? ['#langBtn', '#diffBtn'] : ['#langBtn', '#diffBtn', '#boardBtn']).map(q => box($(q)));
    for (const s of l) { const key = s.w + ',' + s.h, old = $('.sign', s.e); if (old.dataset.size !== key) { (this.wood ||= new Map()).has(s.e) || this.wood.set(s.e, old.outerHTML); old.insertAdjacentHTML('beforebegin', woodSign(s.w, s.h - 4)); old.remove(); $('.sign', s.e).dataset.size = key; } }
    if (view === 'cont') for (const e of dock.children) l.push(box(e, dock.offsetLeft, dock.offsetTop));
    const top = Math.min(...l.map(s => s.y)), rope = top - 27, sag = x => rope + 36 * x / W * (1 - x / W); // the big rope hangs through a little
    l.forEach((s, i) => { const up = l.filter(p => p.y + p.h <= s.y + 2); s.i = i; s.a = i * 2.1; s.nails = [.2, .8].map(k => { const x = s.x + s.w * k, on = up.sort((a, b) => Math.abs(a.x + a.w / 2 - x) - Math.abs(b.x + b.w / 2 - x))[0]; return { k, on, x: on ? clamp(x, on.x + 9, on.x + on.w - 9) : x }; }); });
    l.sort((a, b) => a.y - b.y); const low = Math.max(...l.map(s => s.y)) + 12, c = $('#gorope canvas'), y0 = rope - 8, q = Paint.full || 2, h = low - y0; c.width = Math.round(W * q); c.height = Math.round(h * q); c.style.cssText = `width:${W}px;height:${h}px`; $('#gorope').style.top = y0 + 'px'; return this.hung = { l, sag, y0, q, W, h, c };
  },
  // A twisted rope along a line of points: a dark edge, the light rope, and its strands.
  cord(g, pts, w) {
    g.lineCap = 'butt'; g.lineJoin = 'round'; for (const [c, t] of [['#5e4120', w + 2.2], ['#d9b478', w]]) { g.strokeStyle = c; g.lineWidth = t; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
    const step = w * 1.15; let left = step / 2; for (const [c, lw, at] of [['#8a6231', 1.3, 0], ['#f6dcaa', 1, .45]]) { left = step / 2 + at * step; g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let i = 1; i < pts.length; i++) { const [x, y] = pts[i - 1], dx = pts[i][0] - x, dy = pts[i][1] - y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, s = w * .46; while (left <= len) { const px = x + ux * left, py = y + uy * left; g.moveTo(px - uy * s - ux * s * .8, py + ux * s - uy * s * .8); g.lineTo(px + uy * s + ux * s * .8, py - ux * s + uy * s * .8); left += step; } left -= len; } g.stroke(); }
  },
  // Moves the signs and draws the ropes between them for this moment. Every string goes from its knot to its nail, wherever the sign is. T is null when nothing should move.
  hang(T, dt) {
    if (!this.go) { if (this.wood) for (const [e, html] of this.wood) { e.style.transform = ''; $('.sign', e).outerHTML = html; } this.wood = this.hung = null; return; } // Classic has its own signs
    if (!document.body.dataset.view) return; if (tabNow !== 'map') return;
    const fresh = !this.hung, H = this.hung || this.rig(); if (T == null && !fresh && !this.moving) return; this.moving = T != null; const g = H.c.getContext('2d'), swing = T == null ? 0 : (World.swing?.find(b => b.e.id === 'langBtn')?.x || 0);
    this.pull = T == null ? 0 : (this.pull || 0) + (swing * .3 - (this.pull || 0)) * Math.min(1, dt * 7); // soft: a sign follows the map a moment later
    for (const s of H.l) {
      const up = s.nails[0].on, own = T == null ? 0 : Math.sin(T * 1.15 + s.a) * 1.5 + this.pull * (up ? .6 : 1), x = s.dx = (up ? up.dx * .8 : 0) + own; s.turn = T == null ? 0 : own * .09 * Math.min(1, 150 / s.w) + Math.sin(T * .9 + s.a * 1.7) * .22 * Math.min(1, 150 / s.w); s.dy = (up ? up.dy : 0) - own * own / 36;
      s.at = (k, y) => { const a = s.turn * Math.PI / 180, px = (k - .5) * s.w; return [s.x + s.w / 2 + x + px * Math.cos(a) - y * Math.sin(a), s.y + s.dy + px * Math.sin(a) + y * Math.cos(a)]; }; s.e.style.transform = `translate(${x.toFixed(2)}px,${s.dy.toFixed(2)}px) rotate(${s.turn.toFixed(3)}deg)`;
    }
    g.setTransform(H.q, 0, 0, H.q, 0, -H.y0 * H.q); g.clearRect(0, H.y0, H.W, H.h);
    for (const s of H.l) for (const n of s.nails) this.cord(g, [n.on ? n.on.at((n.x - n.on.x) / n.on.w, n.on.h - 9) : [n.x, H.sag(n.x)], s.at(n.k, 10)], 3.4);
    this.cord(g, H.line ||= Array.from({ length: 41 }, (_, i) => { const x = -8 + (H.W + 16) * i / 40; return [x, H.sag(x)]; }), 5); for (const s of H.l) for (const n of s.nails) if (!n.on) { const y = H.sag(n.x); g.fillStyle = '#5e4120'; g.beginPath(); g.ellipse(n.x, y, 5, 5.4, 0, 0, 7); g.fill(); g.fillStyle = '#d9b478'; g.beginPath(); g.ellipse(n.x, y, 3.8, 4.2, 0, 0, 7); g.fill(); this.cord(g, [[n.x - 3, y + 1.6], [n.x + 3, y - 1.6]], 1.6); }
  },
  // The bar on top: who plays or the way back, where we are, and the coins.
  bar() {
    if (!this.go || !S || !$('#gobar')) return; const l = World.lang(), map = tabNow === 'map', deep = tabNow === 'rewards' && this.shelf, title = deep ? this.pass ? passName(PASS[this.pass]) : this.tierName(deep) : !map ? t(PAGENAME[tabNow] || tabNow) : l ? langName(l) : S.name;
    document.body.toggleAttribute('data-deep', !!deep); const me = $('.gome'), look = JSON.stringify(S.av); if (me.dataset.look !== look) { me.dataset.look = look; me.innerHTML = avatar({ ...S.av }, { view: 'head' }); } me.setAttribute('aria-label', t('profile')); $('.gotitle').innerHTML = (map && !l ? staffMark(S.uid) : '') + esc(title); $('#gobar .mycoins').setAttribute('aria-label', `${t('coins')}: ${S.coins}. ${t('shop')}`);
  },
  levels() {
    const d = $('#dock'); if (!d) return; this.hung = null; Paint.dirty = true; const l = this.go && S && World.mode === 'cont' ? World.pins() : [];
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
    if (k === 'settings') l = [['sAcct', 'sAcct'], ['sGen', 'sGen,sMove,help'], ['tabUi', 'dark,uiMode,size']].map(([n, ks]) => [t(n), ks.split(',').map(x => $(`[data-s=${x}]`, b))]);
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
    if (this.pass && Live.off(this.pass) && !Admin.on) this.pass = null; if (!this.go || this.pass && PASS[this.pass]) return false; const q = Find.text('rewards'); if (this.shelf && !inTier(this.shelf).length) this.shelf = null;
    const ends = Object.fromEntries(limitedNow().map(x => [x.p.id, x.end])), look = p => `style="--p1:#${p.bg[0]};--p2:#${p.bg[1]}"`, news = p => S.passes[p.id] && claimable(p.id).length;
    if (!this.shelf && !q) {
      b.innerHTML = `<div class="shelf">${['owned', 'basic', 'cool', 'awesome', 'legendary', 'limited'].map(k => [k, inTier(k)]).filter(([k, l]) => l.length).map(([k, l], i) => `<button class="t-${k}" data-shelf="${k}" style="--i:${i}"><b>${esc(this.tierName(k))}</b><span class="many">${ICON.rewards}${l.length}</span><span class="fan">${l.slice(0, 3).map(p => `<i ${look(p)}>${itemArt(passFace(p))}</i>`).join('')}</span>${k === 'owned' && passClaims() ? '<i class="new"></i>' : ''}</button>`).join('')}</div>`;
      $$('[data-shelf]', b).forEach(x => x.onclick = () => { this.shelf = passTab = x.dataset.shelf; this.turn('whoosh'); }); return true;
    }
    const l = passSort(q ? foundPasses(q) : inTier(this.shelf)); if (!l.length) { b.innerHTML = Find.none(); return true; }
    b.innerHTML = `${this.shelf === 'limited' && !q ? `<p class="sub limnote">${esc(t('limNote'))}</p>` : ''}<div class="pgrid">${l.map((p, i) => { const o = S.passes[p.id]; return `<button class="pcard ${Live.off(p.id) ? 'adoff' : ''}" data-pass="${p.id}" ${look(p).slice(0, -1)};--i:${i}">${ends[p.id] ? `<em class="ends">${ICON.gTime}<span data-left="${ends[p.id]}">${esc(left(ends[p.id] - Date.now()))}</span></em>` : ''}${itemArt(passFace(p))}<b>${esc(passName(p))}</b><span>${p.id === passNow() ? ICON.tick + esc(t('active')) : o ? `${passLevel(p.id)}/${p.n}` : ICON.coin + p.cost}</span>${news(p) ? '<i class="new"></i>' : ''}</button>`; }).join('')}</div>`;
    $$('[data-pass]', b).forEach(x => x.onclick = () => { this.pass = passView = x.dataset.pass; this.shelf ||= passTab = S.passes[this.pass] ? 'owned' : PASS[this.pass].tier; this.turn('whoosh'); }); return true;
  },
  turn(snd) { Sound.play(snd); open('rewards'); Place.at(0); },
  // One step back, or all the way to the catalogues.
  up(all) { if (all || !this.pass) { this.shelf = null; Find.q.rewards = ''; } this.pass = null; this.turn('whoosh'); },
  // The two choices in Settings.
  card() {
    const now = this.go ? 'go' : 'classic', pic = go => `<svg viewBox="0 0 40 64" aria-hidden="true"><rect x="2" y="2" width="36" height="60" rx="7" fill="var(--bg)" stroke="var(--selb)" stroke-width="3"/>${go ? '<path d="M6 7H34V13H6Z" fill="var(--selb)"/><rect x="7" y="35" width="26" height="7" rx="3" fill="var(--go)"/><path d="M4 48H36V56Q36 60 32 60H8Q4 60 4 56Z" fill="var(--selb)"/>' : '<path d="M8 4V12M16 4V12" stroke="#8a5a34" stroke-width="1.500"/><rect x="6" y="11" width="12" height="7" rx="1.500" fill="#c98a4b"/><rect x="21" y="11" width="13" height="7" rx="1.500" fill="#c98a4b"/><rect x="8" y="49" width="24" height="7" rx="3.500" fill="var(--selb)"/>'}</svg>`;
    return `<div class="card-s modes">${[['classic', 'uiClassic', 'uiClassicT'], ['go', 'uiGo', 'uiGoT']].map(([k, n, d]) => `<button data-mode-to="${k}" aria-pressed="${k === now}">${pic(k === 'go')}<b>${esc(t(n))}</b><small>${esc(t(d))}</small></button>`).join('')}</div>`;
  },
  wire(b) { $$('[data-mode-to]', b).forEach(x => x.onclick = () => { if ((x.dataset.modeTo === 'go') === this.go) return; Device.set({ ui: x.dataset.modeTo }); this.left = null; this.part.settings = 2; // the tab with this choice
     Device.fit(); Sound.play('whoosh'); const card = () => $('.modes', b).getBoundingClientRect().top; open('settings'); if (this.go) Place.at(0); else Place.at(b.scrollTop + (card() - 90) / View.k); }); },
};
const PAGENAME = { chat: 'chatT', rewards: 'passes', user: 'profile', aduser: 'admin' };
