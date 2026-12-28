// Searching and sorting cosmetics: one bar for the shop, the passes, the character editor (also the one for NPCs), other players' items and the lists admins pick from.
'use strict';
const SORTS = { def: () => t('sDef'), new: () => t('sNew'), az: () => 'A–Z', za: () => 'Z–A', high: () => t('sHigh'), low: () => t('sLow'), cheap: () => t('adPrice') + ' ↑', dear: () => t('adPrice') + ' ↓' };
// Puts things in order. `of` tells what is known about one of them: { name, rank, cost, age }. What has no name, like the coins in a pass, comes last.
function inOrder(list, by, of) {
  if (by === 'def') return [...list]; const name = new Intl.Collator(uiLang(), { numeric: true }).compare, age = (a, b) => (b.age || 0) - (a.age || 0);
  const f = { new: age, az: (a, b) => name(a.name, b.name), za: (a, b) => name(b.name, a.name), high: (a, b) => b.rank - a.rank || age(a, b), low: (a, b) => a.rank - b.rank || age(a, b), cheap: (a, b) => a.cost - b.cost, dear: (a, b) => b.cost - a.cost }[by];
  return list.map(x => [x, of(x)]).sort(([, a], [, b]) => !a.name - !b.name || (a.name ? f(a, b) : 0)).map(x => x[0]);
}
const rankOf = id => RARITY.indexOf(rarity(id));
const sorted = (ids, by = S && S.set.sort || 'new') => inOrder(ids, by, i => ({ name: itemName(i), rank: rankOf(i), age: S && S.owned[i] }));
const Find = {
  q: {}, by: {}, seen: new Map(), // what is typed and chosen on each page, until the player leaves it
  // Without capitals and accents, so that "leon" finds "León".
  flat: s => String(s).normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '').toLowerCase(),
  text(page) { return (this.q[page] || '').trim(); },
  sort(page, or = 'def') { return this.by[page] || or; },
  clear() { this.q = {}; this.by = {}; },
  // Every typed word has to be somewhere. "hats" finds a hat too.
  match(q, names, keys = []) { return this.flat(q).split(/\s+/).filter(Boolean).every(w => [w, ...(/^[a-z]{3,}s$/.test(w) ? [w.slice(0, -1)] : [])].some(x => names.includes(x) || keys.some(k => k.startsWith(x)))); },
  word(q, s) { return this.match(q, this.flat(s)); },
  // An item is found by its name, its kind, and the English words for its shape and pattern.
  hit(id, q) {
    const at = uiLang() + id; let x = this.seen.get(at);
    if (!x) { const { k, s, p } = cut(id), slot = slotOf(id), kind = COS_KINDS.find(c => c[0] === slot); x = [this.flat([itemName(id), kind ? t(kind[1]) : '', t(SLOT_NAME[slot] || slot), kindName(id)].join('\n')), [...s.split('-').filter(w => w.length > 1), k, p === 'plain' ? '' : p].map(w => w.toLowerCase())]; this.seen.set(at, x); }
    return this.match(q, ...x);
  },
  bar(page, sorts, by = this.sort(page)) {
    return `<div class="finder"><input class="field" type="search" dir="auto" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="${esc(t('cosFind'))}" placeholder="${esc(t('cosFind'))}" value="${esc(this.q[page] || '')}"><select class="field" aria-label="${esc(t('sortBy'))}" title="${esc(t('sortBy'))}">${sorts.map(k => `<option value="${k}" ${k === by ? 'selected' : ''}>${esc(SORTS[k]())}</option>`).join('')}</select></div>`;
  },
  // `draw` shows the page again, without touching the bar: whoever types keeps the keyboard. It gets 'q' or 'by', for what changed.
  wire(root, page, draw) {
    const i = $('.finder input', root), s = $('.finder select', root); let wait = 0; const now = () => { clearTimeout(wait); if (i.isConnected && this.q[page] !== i.value) { this.q[page] = i.value; draw('q'); } };
    i.oninput = () => { clearTimeout(wait); wait = setTimeout(now, 160); };
    i.onkeydown = e => { if (e.isComposing) return; if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); now(); i.blur(); } else if (e.key === 'Escape' && i.value) { e.preventDefault(); e.stopPropagation(); i.value = ''; now(); } }; // not the main button of a window, and not closing it
    s.onchange = () => { this.by[page] = s.value; Sound.play('tap'); draw('by'); };
  },
  // Empties the search box, when the player goes on in another way.
  reset(root, page) { this.q[page] = ''; const i = $('.finder input', root); if (i) i.value = ''; },
  none: () => `<p class="empty">${esc(t('adNone'))}</p>`,
  // Shows only the parts of `box` that fit, in the chosen order. They stay the same buttons. Says how many there are.
  arrange(box, by, fits, of) {
    const was = [...box.children], all = [...was].sort((a, b) => (a.at ??= was.indexOf(a)) - (b.at ??= was.indexOf(b))), l = inOrder(all, by, of); let n = 0;
    for (const e of l) { e.hidden = !fits(e); if (!e.hidden) n++; } if (l.some((e, i) => e !== was[i])) box.append(...l); return n;
  },
};
