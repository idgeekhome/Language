// Gifts: a player buys something in the shop for a friend, picks the paper, and the friend unwraps it.
'use strict';
// The papers: two colors, a pattern or a small emblem, and the ribbon. Only their number is stored, so this order must stay the same; add new ones at the end.
const WRAPS = [
  ['e6334a', 'ffffff', 'dots', 'ffd23f'], ['1c7fe0', 'bfe6ff', 'stripes', 'ffffff'], ['1f9a4a', 'ffffff', 'tree', 'e6334a'], ['7a3fd8', 'ffd23f', 'star', 'ffd23f'],
  ['ff8fc4', 'ffffff', 'heart', 'e0337a'], ['ffc928', 'ff7a1a', 'zig', '7a3fd8'], ['23304a', '9fe8ff', 'snow', 'c3ccd6'], ['12b5b0', 'fff3c4', 'plaid', 'ff7a6b'],
];
// A wrapped box, 200 by 200. The lid is a group of its own, so it can fly off.
function giftBox(n) {
  const [a, b, pat, rib] = WRAPS[n] || WRAPS[0], [d, f] = paint(isEmblem(pat) ? 'plain' : pat, a, b), R = '#' + rib, dk = shade(rib, -.18), id = 'gw' + ++uid;
  const deco = (x0, y0, w, h) => isEmblem(pat) ? Array.from({ length: 12 }, (_, i) => [x0 + 18 + i % 4 * (w - 24) / 3.4, y0 + 18 + Math.floor(i / 4) * 34 + i % 2 * 10]).filter(([, y]) => y < y0 + h - 8).map(([x, y]) => emblem(pat, x, y, .95, b)).join('') : '';
  return `<svg class="giftbox" viewBox="0 0 200 200" aria-hidden="true"><defs>${d}<clipPath id="${id}"><rect x="34" y="88" width="132" height="96" rx="8"/></clipPath></defs><ellipse cx="100" cy="186" rx="78" ry="8" opacity=".15"/><g clip-path="url(#${id})"><rect x="34" y="88" width="132" height="96" fill="${f}"/>${deco(34, 88, 132, 96)}<rect x="34" y="88" width="132" height="10" opacity=".14"/><rect x="88" y="88" width="24" height="96" fill="${R}"/></g>
<g class="lid"><rect x="26" y="62" width="148" height="32" rx="8" fill="${f}"/><rect x="26" y="62" width="148" height="32" rx="8" fill="#fff" opacity=".14"/><rect x="88" y="62" width="24" height="32" fill="${R}"/><path d="M100 62Q58 62 50 40 52 18 74 24 94 32 100 62ZM100 62Q142 62 150 40 148 18 126 24 106 32 100 62Z" fill="${R}"/><path d="M96 56Q74 54 66 40 72 30 82 38ZM104 56Q126 54 134 40 128 30 118 38Z" fill="${dk}"/><rect x="88" y="46" width="24" height="20" rx="8" fill="${dk}"/></g></svg>`;
}
const Gifts = {
  busy: false, wrap: 0,
  // Who it is for, then the paper, then the coins. `part` is how much of the full price is paid: bundles are cheaper.
  async send(items, part) {
    if (this.busy) return; this.busy = true;
    try {
      let to = null, l = []; if (!Social.ready) { try { Social.ready = await Social.load(); } catch { return toast(ICON.cross, t('netErr')); } }
      try { l = await Social.people(Social.friends); } catch { return toast(ICON.cross, t('netErr')); } l.sort((x, y) => x.name.localeCompare(y.name));
      const needs = u => items.filter(x => !u.own.includes(x.id) && !FREE_IDS.has(x.id)), price = u => Math.round(needs(u).reduce((n, x) => n + x.cost, 0) * part);
      if (!l.length) { if (await ask(`<h2>${esc(t('gift'))}</h2><div class="gpic">${giftBox(0)}</div><p>${esc(t('giftNone'))}</p>`, [[t('cancel'), 'ghost', 0], [t('friends'), 'go', 1]])) open('friends'); return; }
      await ask(`<h2>${esc(t('giftWho'))}</h2><div class="gwho">${l.map((u, i) => { const n = needs(u).length; return `<button class="brow bopen" data-g="${i}" ${n ? '' : 'disabled'}>${faceName(u)}<span class="gcost">${n ? ICON.coin + price(u) : esc(t('owned'))}</span></button>`; }).join('')}</div>`, [[t('cancel'), 'ghost', 0]], m => $$('[data-g]', m).forEach(x => x.onclick = () => { to = l[x.dataset.g]; Sound.play('pop'); $('[data-b]', m).click(); }));
      if (!to) return; const what = needs(to), cost = price(to); let y;
      y = await ask(`<h2>${esc(t('giftWrap'))}</h2><div class="gpic">${giftBox(this.wrap)}</div><div class="gwraps">${WRAPS.map((_, i) => `<button data-w="${i}" aria-label="${esc(t('giftWrap'))} ${i + 1}" class="${i === this.wrap ? 'on' : ''}">${giftBox(i)}</button>`).join('')}</div><div class="haul">${what.map(x => `<span class="${rClass(x.id)}" title="${esc(itemName(x.id))}">${itemArt(x.id)}</span>`).join('')}</div><p dir="ltr"><b>${esc(to.name)}</b> <small>#${esc(to.tag)}</small></p><p class="price">${coinTag(cost.toLocaleString())}</p>`, [[t('cancel'), 'ghost', 0], [t('giftSend'), 'go', 1]], m => $$('[data-w]', m).forEach(x => x.onclick = () => { this.wrap = +x.dataset.w; Sound.play('pop'); $('.gpic', m).innerHTML = giftBox(this.wrap); $$('[data-w]', m).forEach(q => q.classList.toggle('on', q === x)); }));
      if (!y) return; if (S.coins < cost) { Sound.play('wrong'); return toast(ICON.coin, t('notEnough')); }
      const who = S; S.coins -= cost; try { await Social.store.gift(to.uid, { items: what.map(x => x.id + '|' + x.cost), wrap: this.wrap }); } catch (e) { if (S === who) S.coins += cost; Sound.play('wrong'); return toast(ICON.cross, t(e.message === 'HTTP403' ? 'fCant' : 'netErr')); }
      if (S !== who) return; S.st.buy += what.length; save(); badge(); checkAch(); Sound.play('whoosh'); confetti(); toast(ICON.gift, t('giftSent', { x: to.name }), 3000); if (tabNow === 'shop') open('shop');
    } finally { this.busy = false; }
  },
  // A gift that arrived, wrapped, as soon as nothing else is going on. The next one follows after it.
  async show() {
    if (this.busy || !S || !Social.gifts.length || Lesson.on || Tour.on || World.busy || $('#modal.open') || document.hidden) return; this.busy = true; const me = S, g = Social.gifts[0];
    try {
      const ok = v => { const [x, c] = String(v).split('|'), id = unbadge(x); return itemOk(id) ? { id, cost: Math.max(1, Math.min(1000, Math.floor(+c) || 1)) } : null; }, items = (Array.isArray(g.items) ? g.items : []).slice(0, 6).map(ok).filter(Boolean);
      let from; try { [from] = await Social.people([g.from]); } catch { return; } if (S !== me || Lesson.on || $('#modal.open')) return;
      if (items.length) {
        Sound.play('claim'); let opened = false; const x = from ? from.name : '?';
        await ask(`<h2>${esc(t('giftFrom', { x }))}</h2><button class="gpic big" id="gopen" aria-label="${esc(t('giftOpen'))}">${giftBox(g.wrap)}</button>`, [[t('giftOpen'), 'go', 1]], m => { $('#gopen').onclick = () => $('[data-b]', m).click(); $('.btn', m).focus({ preventScroll: true }); }); if (S !== me) return;
        const fresh = items.filter(i => !owns(i.id)), back = 10 * (items.length - fresh.length); // something the player already has turns into coins
        for (const i of fresh) { S.owned[i.id] = Date.now(); S.rare[itemKey(i.id)] ||= costRarity(i.cost); } if (back) addCoins(back); S.took = [...(S.took || []), g.key].slice(-40); save(); badge(); opened = true;
        Sound.play('win'); confetti(); const av = dress(fresh.length ? fresh : items), y = opened && await ask(`<div class="gpic open">${giftBox(g.wrap)}</div><div class="try">${sceneBg(av)}${model(av, showCls((items.find(i => /^(emote|idle)/.test(i.id)) || items[0]).id, av))}</div><div class="haul">${items.map(i => `<span class="${rClass(i.id)}">${itemArt(i.id)}</span>`).join('')}</div>${items.length === 1 ? itemLine(items[0].id) : ''}${back ? `<p>${esc(t('giftDup', { n: back }))}</p>` : ''}`, fresh.length ? [[t('cont'), 'ghost', 0], [t('wear'), 'go', 1]] : [[t('cont'), 'go', 0]]);
        if (S !== me) return; if (y && !Players.shut('char')) { S.av = av; S.st.char++; save(); Sound.play('pop'); if (tabNow !== 'map') open(tabNow); } checkAch();
      } else { S.took = [...(S.took || []), g.key].slice(-40); save(); }
      Social.gifts = Social.gifts.filter(q => q !== g); await Social.store.took(g.key).catch(() => { });
    } finally { this.busy = false; }
    if (Social.gifts.length) setTimeout(() => this.show(), 900);
  },
};
