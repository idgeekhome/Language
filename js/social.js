// Friends: requests, the friends list, emoji messages and blocking.
'use strict';
// The emojis friends can send. Only their number is stored, so this order must stay the same; add new ones at the end.
const EMOTES = ['👋', '👍', '👻', '💀', '💰', '😄', '😂', '😢', '😡', '❤️', '🔥', '🎉'];
const pairId = (a, b) => a < b ? a + '_' + b : b + '_' + a;
const KEEP = 12; // how many of a player's own emojis are kept in each chat
// One emoji message is stored as a single number: the time it was sent and, in the last two digits, which emoji.
const packEmote = e => Date.now() * 100 + e;
const DAY = 864e5, TEXT = 99; // the number that stands for a written message
const readEmotes = l => (Array.isArray(l) ? l : []).map(Number).filter(v => v > 0 && (v % 100 < EMOTES.length || v % 100 === TEXT) && v / 100 < Date.now() + DAY && v / 100 > Date.now() - DAY).slice(-KEEP).map(v => ({ e: v % 100, at: Math.floor(v / 100) }));

/* Where it is stored. Both kinds have the same functions; players are named by `me`. */
// Online, in Firestore. firestore.rules decides who may write what.
const fval = v => typeof v === 'number' ? { integerValue: String(v) } : Array.isArray(v) ? { arrayValue: { values: v.map(fval) } } : { stringValue: v };
const fdoc = o => ({ fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fval(v)])) });
const fread = v => v.arrayValue ? (v.arrayValue.values || []).map(fread) : v.integerValue != null ? Number(v.integerValue) : v.timestampValue ? Date.parse(v.timestampValue) : v.stringValue;
const undoc = d => Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, fread(v)]));
const OnlineSocial = {
  get me() { return S.uid; },
  async list(from, field, op = 'EQUAL', limit = 200, value = this.me) {
    const r = await Cloud.call('POST', { structuredQuery: { from: [{ collectionId: from }], where: { fieldFilter: { field: { fieldPath: field }, op, value: { stringValue: value } } }, limit } }, false, ':runQuery');
    return r.filter(x => x.document).map(x => ({ key: x.document.name.split('/').pop(), ...undoc(x.document) }));
  },
  links() { return this.list('links', 'who', 'ARRAY_CONTAINS'); },
  blocks() { return this.list('blocks', 'by').then(l => l.map(x => x.key.slice(this.me.length + 1))); },
  inbox() { return this.list('emotes', 'to').then(l => l.map(x => ({ from: x.from, m: x.m }))); },
  async sent(to) { return (await this.list('emotes', 'from')).find(x => x.to === to)?.m || []; },
  open(x) { try { return cleanPublic(JSON.parse(x.me), x.key); } catch { return null; } },
  async people(ids) {
    if (!ids.length) return []; const base = `projects/${Cloud.cfg.projectId}/databases/(default)/documents/board/`;
    const r = await Cloud.call('POST', { documents: ids.map(i => base + i) }, false, ':batchGet'); return r.filter(x => x.found).map(x => this.open({ key: x.found.name.split('/').pop(), ...undoc(x.found) })).filter(Boolean);
  },
  async find(name, tag) { const d = await Cloud.call('GET', null, false, Cloud.nameDoc(name, tag)); return d ? this.people([d.fields.uid.stringValue]) : []; },
  put(path, o) { return Cloud.call('PATCH', fdoc(o), false, path); },
  del(path) { return Cloud.call('DELETE', null, false, path); },
  ask(u) { return this.put('/links/' + pairId(this.me, u), { who: [this.me, u].sort(), from: this.me, state: 'ask' }); },
  accept(u) { return this.put(`/links/${pairId(this.me, u)}?updateMask.fieldPaths=state`, { state: 'yes' }); },
  async drop(u) { await Promise.all([this.del(`/emotes/${this.me}_${u}`), this.del(`/emotes/${u}_${this.me}`)].map(p => p.catch(() => { }))); await this.del('/links/' + pairId(this.me, u)).catch(e => { if (e.message !== 'HTTP403') throw e; }); },
  block(u) { return this.put(`/blocks/${this.me}_${u}`, { by: this.me }); },
  unblock(u) { return this.del(`/blocks/${this.me}_${u}`); },
  // Sends a message, and notes in the list of last emojis that there is one: that is all a friend's app has to look at now and then.
  send(u, m, msg) {
    const pair = pairId(this.me, u), name = k => `projects/${Cloud.cfg.projectId}/databases/(default)/documents/${k}`, now = [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }];
    return Cloud.call('POST', { writes: [
      { update: { name: name('chats/' + pair), ...fdoc({ who: [this.me, u].sort(), from: this.me }) }, updateTransforms: now },
      { update: { name: name(`chats/${pair}/m/${newId()}`), ...fdoc({ from: this.me, ...msg }) }, updateTransforms: now, currentDocument: { exists: false } },
      { update: { name: name(`emotes/${this.me}_${u}`), ...fdoc({ from: this.me, to: u, m }) } },
    ] }, false, ':commit');
  },
  async asked(q, at = '') { return (await Cloud.call('POST', { structuredQuery: q }, false, at + ':runQuery')).filter(x => x.document).map(x => ({ key: x.document.name.split('/').pop(), ...undoc(x.document) })); },
  byTime: (from, op, ms, limit) => ({ from: [{ collectionId: from }], ...(op ? { where: { fieldFilter: { field: { fieldPath: 'at' }, op, value: { timestampValue: new Date(ms).toISOString() } } } } : {}), orderBy: [{ field: { fieldPath: 'at' }, direction: 'ASCENDING' }], limit }),
  // The messages of one chat after a moment.
  async log(pair, since) { const all = []; for (;;) { const l = await this.asked(this.byTime('m', 'GREATER_THAN', all.at(-1)?.at ?? since, 200), '/chats/' + pair); all.push(...l); if (l.length < 200) return all; } },
  // Every chat of the last day, the newest first. For admins only.
  async chats() { return (await this.asked({ ...this.byTime('chats', 'GREATER_THAN', Date.now() - DAY, 300), orderBy: [{ field: { fieldPath: 'at' }, direction: 'DESCENDING' }] })).map(x => ({ pair: x.key, ...x })); },
  /* Deletes what is older than a day. Firebase only does that by itself on a paid plan, so the apps of both friends and of every admin do it. */
  async tidy() {
    const old = Date.now() - DAY - 6e4, name = k => `projects/${Cloud.cfg.projectId}/databases/(default)/documents/${k}`, mine = this.can ? await this.list('chats', 'who', 'ARRAY_CONTAINS') : [], all = isAdmin ? await this.asked(this.byTime('chats', '', 0, 100)) : [], seen = new Set();
    for (const c of [...mine, ...all]) {
      if (seen.has(c.key)) continue; seen.add(c.key); const gone = c.at < old; for (;;) { const l = await this.asked(this.byTime('m', 'LESS_THAN', old, 200), '/chats/' + c.key); if (l.length) await Cloud.call('POST', { writes: l.map(x => ({ delete: name(`chats/${c.key}/m/${x.key}`) })) }, false, ':commit'); if (l.length < 200) break; }
      if (gone) await this.del('/chats/' + c.key);
    }
    if (this.can) for (const x of [...await this.list('emotes', 'to'), ...await this.list('emotes', 'from')]) if (!x.m?.some(v => v / 100 > old)) await this.del('/emotes/' + x.key);
  },
  get can() { return Social.can; },
  gifts() { return this.list('gifts', 'to'); },
  gift(u, o) { return this.put(`/gifts/${this.me}_${newId()}`, { from: this.me, to: u, ...o }); },
  took(key) { return this.del('/gifts/' + key); },
};
// On this device only, between the players who use it.
const LocalSocial = {
  get me() { return S.pid; },
  get() { return { links: {}, blocks: {}, emotes: {}, ...store.get('jargon:social') }; },
  edit(f) { const d = this.get(); f(d); store.set('jargon:social', d); },
  async links() { return Object.values(this.get().links).filter(x => x.who.includes(this.me)); },
  async blocks() { return Object.keys(this.get().blocks).filter(k => k.startsWith(this.me + '_')).map(k => k.slice(this.me.length + 1)); },
  async inbox() { return Object.entries(this.get().emotes).filter(([k]) => k.endsWith('_' + this.me)).map(([k, m]) => ({ from: k.slice(0, -this.me.length - 1), m })); },
  async sent(to) { return this.get().emotes[`${this.me}_${to}`] || []; },
  all() { return localNames().map(n => { const p = n === fullName(S) ? S : upgrade(store.get(acctKey(n))); return cleanPublic(publicSelf(p), p.pid); }).filter(Boolean); },
  async people(ids) { return this.all().filter(u => ids.includes(u.uid)); },
  async find(name, tag) { const u = localNames().find(n => n.toLowerCase() === name + '#' + tag); return u ? this.all().filter(x => x.uid === (u === fullName(S) ? S : store.get(acctKey(u))).pid) : []; },
  async ask(u) { const d = this.get(); if (d.blocks[`${this.me}_${u}`] || d.blocks[`${u}_${this.me}`]) throw new Error('HTTP403'); this.edit(d => d.links[pairId(this.me, u)] ||= { who: [this.me, u].sort(), from: this.me, state: 'ask' }); },
  async accept(u) { this.edit(d => { const l = d.links[pairId(this.me, u)]; if (!l) throw new Error('HTTP403'); l.state = 'yes'; }); },
  async drop(u) { this.edit(d => { delete d.links[pairId(this.me, u)]; delete d.emotes[`${this.me}_${u}`]; delete d.emotes[`${u}_${this.me}`]; }); },
  async block(u) { this.edit(d => d.blocks[`${this.me}_${u}`] = 1); },
  async unblock(u) { this.edit(d => delete d.blocks[`${this.me}_${u}`]); },
  async send(u, m, msg) { const k = pairId(this.me, u); if (this.get().links[k]?.state !== 'yes') throw new Error('HTTP403'); this.edit(d => { d.emotes[`${this.me}_${u}`] = m; ((d.chats ||= {})[k] ||= []).push({ from: this.me, ...msg, at: Date.now() }); }); },
  async log(pair, since) { return (this.get().chats?.[pair] || []).filter(m => m.at > since); },
  async tidy() { if (this.get().chats) this.edit(d => { for (const k in d.chats) { d.chats[k] = d.chats[k].filter(m => m.at > Date.now() - DAY); if (!d.chats[k].length) delete d.chats[k]; } }); },
  async gifts() { return Object.entries(this.get().gifts || {}).filter(([, g]) => g.to === this.me).map(([key, g]) => ({ key, ...g })); },
  async gift(u, o) { if (this.get().links[pairId(this.me, u)]?.state !== 'yes') throw new Error('HTTP403'); this.edit(d => (d.gifts ||= {})[`${this.me}_${newId()}`] = { from: this.me, to: u, ...o }); },
  async took(key) { this.edit(d => delete d.gifts?.[key]); },
};

const Social = {
  friends: [], got: [], asked: [], blocked: [], inbox: {}, gifts: [], who: new Map(), ready: false, at: 0, turn: 0, tidied: 0,
  get store() { return Cloud.on ? OnlineSocial : LocalSocial; },
  get can() { return !!S && !S.guest && !Players.main && (!Cloud.on || !!S.uid); },
  reset() { Object.assign(this, { friends: [], got: [], asked: [], blocked: [], inbox: {}, gifts: [], ready: false, at: 0, tidied: 0 }); this.who.clear(); this.turn++; this.dots(); },
  isMe(u) { return u.id === S.pid || this.can && u.uid === this.store.me; },
  // How this player and another one stand: friend, got (they asked), asked (this player asked), blocked, or nothing yet.
  with(uid) { return this.blocked.includes(uid) ? 'blocked' : this.friends.includes(uid) ? 'friend' : this.got.includes(uid) ? 'got' : this.asked.includes(uid) ? 'asked' : ''; },
  // Fetches everything again. Returns false when the player changed meanwhile.
  async load() {
    if (!this.can) return false; const s = this.store, me = s.me, turn = this.turn, [links, blocked, inbox, gifts] = await Promise.all([s.links(), s.blocks(), s.inbox(), s.gifts().catch(() => [])]);
    if (turn !== this.turn || !S) return false; this.at = Date.now(); const pick = f => links.filter(f).map(l => l.who.find(w => w !== me)).filter(u => u && !blocked.includes(u));
    this.friends = pick(l => l.state === 'yes'); this.got = pick(l => l.state === 'ask' && l.from !== me); this.asked = pick(l => l.state === 'ask' && l.from === me); this.blocked = blocked; this.gifts = gifts.filter(g => !(S.took || []).includes(g.key));
    this.inbox = {}; for (const x of inbox) if (this.friends.includes(x.from)) this.inbox[x.from] = readEmotes(x.m);
    this.dots(); this.clean(); return true;
  },
  // Once an hour, away with what is older than a day.
  clean() { if (Date.now() - this.tidied < 36e5) return; this.tidied = Date.now(); this.store.tidy().catch(() => { }); },
  // Public profiles, kept for five minutes.
  async people(ids) {
    const old = Date.now() - 3e5, need = ids.filter(i => !(this.who.get(i)?.at > old)); for (let i = 0; i < need.length; i += 100) for (const u of await this.store.people(need.slice(i, i + 100))) this.who.set(u.uid, { u, at: Date.now() });
    return ids.map(i => this.who.get(i)?.u).filter(Boolean);
  },
  unread(uid) { const seen = (S.seen || {})[uid] || 0; return (this.inbox[uid] || []).filter(m => m.at > seen); },
  read(uid) { const last = this.inbox[uid]?.at(-1); if (last && this.unread(uid).length) { (S.seen ||= {})[uid] = last.at; save(); this.dots(); } },
  get news() { return S ? this.got.length + this.friends.filter(u => this.unread(u).length).length : 0; },
  dots() { const n = this.news; $('#nav :is([data-tab=profile],[data-tab=more])')?.classList.toggle('dot', n > 0); const b = $('#pfriends .count'); if (b) { b.textContent = n; b.hidden = !n; } },
  // Looks for new requests and emojis now and then, and tells the player about them.
  async poll() {
    if (!this.can || document.hidden || Lesson.on || this.busy) return; const near = tabNow === 'friends' || tabNow === 'chat', gap = tabNow === 'chat' ? 6000 : near ? 15000 : 60000; if (Date.now() - this.at < gap - 500) return;
    this.busy = true; const first = !this.ready, got = this.got, had = Object.fromEntries(this.friends.map(u => [u, this.inbox[u]?.at(-1)?.at || 0])), friends = this.friends;
    try {
      if (!await this.load()) return; this.ready = true; if (tabNow === 'chat' && chatWith) this.read(chatWith.uid);
      if (!first) {
        const ask = this.got.filter(u => !got.includes(u)), yes = this.friends.filter(u => !friends.includes(u) && !got.includes(u)), mail = this.friends.filter(u => this.unread(u).some(m => m.at > (had[u] || 0)));
        for (const u of await this.people([...new Set([...ask, ...yes, ...mail])])) {
          if (S.hide[u.id]) continue; if (ask.includes(u.uid)) toast(ICON.friends, t('fWants', { x: u.name })); else if (yes.includes(u.uid)) toast(ICON.friends, t('fNew', { x: u.name })); if (mail.includes(u.uid)) { const m = this.unread(u.uid).at(-1); m.e === TEXT ? toast(ICON.chat, t('msgNew', { x: u.name })) : toast(`<span class="em">${EMOTES[m.e]}</span>`, `${u.name}: ${t('e' + m.e)}`); }
        }
      }
      if (near && !$('#modal.open') && !(tabNow === 'friends' && friendTab === 'fFind')) open(tabNow);
    } catch { this.at = Date.now(); } finally { this.busy = false; Gifts.show(); }
  },
  // Does one thing and loads the new state. Shows what went wrong, if anything.
  async act(f) {
    try { await f(this.store); await this.load(); return true; }
    catch (e) { Sound.play('wrong'); toast(ICON.cross, t(e.message === 'HTTP403' ? 'fCant' : 'netErr')); this.load().catch(() => { }); return false; }
  },
  add(u) { return this.act(s => this.with(u.uid) === 'got' ? s.accept(u.uid) : s.ask(u.uid)); },
  drop(u) { return this.act(s => s.drop(u.uid)); },
  block(u) { return this.act(async s => { await s.block(u.uid); await s.drop(u.uid); }); },
  unblock(u) { return this.act(s => s.unblock(u.uid)); },
  // Keeps a list of the last players whose profile was opened from a leaderboard.
  viewed(u) { if (!u.uid || this.isMe(u)) return; this.who.set(u.uid, { u, at: Date.now() }); S.recent = [u.uid, ...(S.recent || []).filter(x => x !== u.uid)].slice(0, 20); save(); },
  // Removes everything about this player before the account is deleted.
  async wipe() { if (!this.can) return; await this.load(); const s = this.store; for (const u of [...this.friends, ...this.got, ...this.asked]) await s.drop(u); for (const u of this.blocked) await s.unblock(u); for (const g of this.gifts) await s.took(g.key); this.reset(); },
};
setInterval(() => Social.poll(), 3000);

/* ---------- The friends screen, opened from the profile ---------- */
let friendTab = 'fNow', chatWith = null, foundText = '', userFrom = 'board';
const faceName = u => { const hid = S.hide[u.id]; return `<span class="bface">${hid ? blank : avatar(u.av, { view: 'head' })}</span><span class="bname">${hid ? `<b>${esc(t('hidden'))}</b>` : `<b dir="ltr">${staffMark(u.uid)}${esc(u.name)} <small>#${esc(u.tag)}</small></b>${itemArt(u.av.title)}`}</span>`; };
const viewUser = (u, from) => { userView = u; userFrom = from; Sound.play('whoosh'); open('user'); };
// The button that fits how two players stand.
function linkBtn(u, cls = '') {
  const k = Social.with(u.uid), b = (act, key, c, icon) => `<button class="btn ${c} ${cls}" data-do="${act}" data-uid="${esc(u.uid)}">${icon}${esc(t(key))}</button>`;
  return k === 'friend' ? b('off', 'fOff', 'ghost', '') : k === 'got' ? b('no', 'fNo', 'ghost', '') + b('add', 'fYes', 'go', '') : k === 'asked' ? b('no', 'fStop', 'ghost', '') : k === 'blocked' ? b('free', 'unblock', 'ghost', '') : b('add', 'fAdd', 'go', ICON.friends);
}
// Runs the friend buttons inside a box; `again` draws it anew.
function linkClicks(root, find, again) {
  $$('[data-do]', root).forEach(x => x.onclick = async () => {
    const u = find(x.dataset.uid), k = x.dataset.do; if (!u || x.disabled) return; Sound.play('tap');
    if (k === 'off' && !await ask(`<h2>${esc(t('fOff'))}</h2><p>${esc(t('fOffQ', { x: u.name }))}</p>`, [[t('cancel'), 'ghost', 0], [t('fOff'), 'red', 1]])) return;
    if (k === 'block' && !await ask(`<h2>${esc(t('block'))}</h2><p>${esc(t('blockQ', { x: u.name }))}</p>`, [[t('cancel'), 'ghost', 0], [t('block'), 'red', 1]])) return;
    x.disabled = true; const was = Social.with(u.uid), ok = await (k === 'add' ? Social.add(u) : k === 'block' ? Social.block(u) : k === 'free' ? Social.unblock(u) : Social.drop(u)); if (!root.isConnected) return;
    if (ok) { Sound.play(k === 'add' ? 'claim' : 'off'); if (k === 'add' && Social.with(u.uid) === 'friend' && was !== 'friend') { confetti(); toast(ICON.friends, t('fNew', { x: u.name })); } } again(k);
  });
}
function panelFriends(b) {
  const tabs = ['fNow', 'fSeen', 'fFind', 'fGot'], none = (icon, k) => `<p class="empty">${icon}${esc(t(k))}</p>`;
  b.innerHTML = `<header class="phead center"><h1>${esc(t('friends'))}</h1></header><div class="bmetrics ftabs" role="tablist">${tabs.map(k => `<button role="tab" data-ft="${k}" aria-selected="${k === friendTab}">${esc(t(k))}<i class="count" hidden></i></button>`).join('')}</div><div class="fbox"></div>${Cloud.on ? '' : `<p class="note center">${esc(t('fLocal'))}</p>`}`;
  const box = $('.fbox', b), mark = () => { const n = { fGot: Social.got.length, fNow: Social.friends.filter(u => Social.unread(u).length).length }; for (const k in n) { const c = $(`[data-ft=${k}] .count`, b); c.textContent = n[k]; c.hidden = !n[k]; } };
  const row = (u, i, tail) => `<div class="brow" style="--i:${Math.min(i, 12)}"><button class="bopen" data-u="${esc(u.uid)}">${faceName(u)}</button>${tail}</div>`;
  let shown = [];
  const wire = l => { shown = l; const find = id => shown.find(u => u.uid === id); $$('[data-u]', box).forEach(x => x.onclick = () => viewUser(find(x.dataset.u), 'friends')); $$('[data-chat]', box).forEach(x => x.onclick = () => { chatWith = find(x.dataset.chat); Sound.play('whoosh'); open('chat'); }); linkClicks(box, find, () => { mark(); draw(); }); applyDir(); };
  const draw = async () => {
    const k = friendTab, live = () => friendTab === k && box.isConnected && S;
    if (!Social.can) { box.innerHTML = none(ICON.friends, 'localNote'); return; }
    if (k === 'fFind') {
      box.innerHTML = `<form class="ffind"><label for="ffull">${esc(t('fHint', { x: 'Name#1234' }))}</label><div><input id="ffull" class="field" dir="auto" maxlength="32" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" value="${esc(foundText)}"><button class="btn go">${esc(t('fFind'))}</button></div><p class="err" role="alert"></p></form><div class="hits" aria-live="polite"></div>`;
      const err = $('.err', box), go = async () => {
        const full = $('#ffull').value.normalize('NFC').replace(/\s+/g, ' ').replace(/ ?# ?(\d{4}) ?$/, '#$1').trim().toLowerCase(), hits = $('.hits', box); foundText = $('#ffull').value.trim(); err.textContent = ''; hits.innerHTML = ''; if (!full) return; if (!/^.{3,}#\d{4}$/u.test(full)) { err.textContent = t('fHint', { x: 'Name#1234' }); return Sound.play('wrong'); }
        hits.classList.add('wait'); try { const l = (await Social.store.find(...cutName(full))).filter(u => !Social.isMe(u)); if (!live()) return; hits.innerHTML = l.map((u, i) => row(u, i, `<span class="fbtns">${linkBtn(u, 'small')}</span>`)).join(''); wire(l); if (!l.length) err.textContent = t('fMiss'); Sound.play(l.length ? 'pop' : 'off'); } catch { err.textContent = t('netErr'); } hits.classList.remove('wait');
      };
      $('form', box).onsubmit = e => { e.preventDefault(); go(); }; if (foundText) go(); return;
    }
    if (!Social.ready) { box.innerHTML = `<p class="empty">${esc(t('checking'))}</p>`; try { await Social.load(); Social.ready = true; } catch { if (live()) box.innerHTML = none(ICON.cross, 'netErr'); return; } if (!live()) return; mark(); }
    const ids = k === 'fNow' ? [...Social.friends, ...Social.blocked] : k === 'fGot' ? Social.got : S.recent || []; let l; try { l = await Social.people(ids); } catch { if (live()) box.innerHTML = none(ICON.cross, 'netErr'); return; } if (!live()) return;
    if (k === 'fNow') {
      const mine = l.filter(u => Social.friends.includes(u.uid)).sort((x, y) => Social.unread(y.uid).length - Social.unread(x.uid).length || x.name.localeCompare(y.name)), off = l.filter(u => Social.blocked.includes(u.uid));
      box.innerHTML = (mine.length ? mine.map((u, i) => { const n = Social.unread(u.uid); return row(u, i, `<button class="mini chat ${n.length ? 'new' : ''}" data-chat="${esc(u.uid)}" aria-label="${esc(t('chatT'))}" title="${esc(t('chatT'))}">${n.length && n.at(-1).e !== TEXT ? `<span class="em">${EMOTES[n.at(-1).e]}</span>` : ICON.chat}</button><button class="mini" data-more="${esc(u.uid)}" aria-label="${esc(t('fOff'))}, ${esc(t('block'))}">${ICON.more}</button>`); }).join('') : none(ICON.friends, 'fNone')) + (off.length ? `<h3 class="fh">${esc(t('blocked'))}</h3>${off.map((u, i) => row(u, i, `<span class="fbtns">${linkBtn(u, 'small')}</span>`)).join('')}` : '');
      $$('[data-more]', box).forEach(x => x.onclick = async () => {
        const u = l.find(q => q.uid === x.dataset.more); Sound.play('tap'); const y = await ask(`<div class="moreu">${faceName(u)}</div>`, [[t('cancel'), 'ghost', 0], [t('fOff'), 'ghost', 'off'], [t('block'), 'red', 'block']]); if (!y) return;
        if (!await ask(`<h2>${esc(t(y === 'off' ? 'fOff' : 'block'))}</h2><p>${esc(t(y === 'off' ? 'fOffQ' : 'blockQ', { x: u.name }))}</p>`, [[t('cancel'), 'ghost', 0], [t(y === 'off' ? 'fOff' : 'block'), 'red', 1]])) return;
        if (await (y === 'off' ? Social.drop(u) : Social.block(u))) Sound.play('off'); if (live()) { mark(); draw(); }
      });
    } else box.innerHTML = l.length ? l.map((u, i) => row(u, i, `<span class="fbtns">${linkBtn(u, 'small')}</span>`)).join('') : none(k === 'fGot' ? ICON.friends : ICON.trophy, k === 'fGot' ? 'fNoGot' : 'fNoSeen');
    wire(l);
  };
  $$('[data-ft]', b).forEach(x => x.onclick = () => { friendTab = x.dataset.ft; Sound.play('tap'); $$('[data-ft]', b).forEach(y => y.setAttribute('aria-selected', y === x)); draw(); }); mark(); draw();
}

/* ---------- The chat with one friend ----------
   Messages and emojis disappear after a day. Swear words are hidden from the friend, but admins see them. */
let lastSent = 0;
const Chat = {
  uid: '', list: [], sent: [], sig: '', busy: false, loaded: false,
  open(uid) { Object.assign(this, { uid, list: [], sent: null, sig: '', busy: false, loaded: false }); },
  // The newest thing the friend sent, as the last poll saw it. Only when that changes are the messages themselves fetched.
  now() { return String(Social.inbox[this.uid]?.at(-1)?.at || 0); },
  async load(draw) {
    if (this.busy || this.loaded && this.sig === this.now()) return; this.busy = true; const uid = this.uid, sig = this.now(), s = Social.store;
    try {
      const last = this.list.findLast(m => !m.wait)?.at || Date.now() - DAY, [l, sent] = await Promise.all([s.log(pairId(s.me, uid), last), this.sent || s.sent(uid)]); if (this.uid !== uid) return;
      const has = new Set(this.list.map(m => m.key).filter(Boolean)); this.list = [...this.list.filter(m => !m.wait), ...l.filter(m => !m.key || !has.has(m.key)), ...this.list.filter(m => m.wait && !m.done)]; this.sent = sent; this.sig = sig; this.loaded = true;
    } catch { if (this.uid === uid && !this.loaded) toast(ICON.cross, t('netErr')); } if (this.uid === uid) { this.busy = false; draw(); }
  },
  async send(msg, draw) {
    if (Date.now() - lastSent < 600 || !this.loaded) return false; lastSent = Date.now(); const uid = this.uid, m = { from: Social.store.me, ...msg, at: Date.now(), wait: true }, mark = Date.now() * 100 + (msg.e < 0 ? TEXT : msg.e), was = this.sent; this.sent = [...was.filter(v => v / 100 > Date.now() - DAY), mark].slice(-KEEP); this.list.push(m); Sound.play('pop'); draw(true);
    try { await Social.store.send(uid, this.sent, msg); m.done = true; if (this.uid === uid) { this.loaded = false; this.load(draw); } return true; }
    catch (e) { if (this.uid === uid) { this.sent = was; this.list = this.list.filter(x => x !== m); draw(); } Sound.play('wrong'); toast(ICON.cross, t(e.message === 'HTTP403' ? 'fCant' : 'netErr')); return false; }
  },
  bubble(m, mine, cls = '', name = '', raw = false) {
    const e = EMOTES[m.e], s = String(m.text || '').slice(0, 200); return `<div class="msg ${mine ? 'mine' : 'them'} ${cls} ${e ? '' : 'wordy'}">${name ? `<em dir="ltr">${staffMark(m.from)}${esc(name)}</em>` : ''}${e ? `<span class="em">${e}</span><b>${esc(t('e' + m.e))}</b>` : `<p dir="auto">${esc(raw || mine ? s : cleanText(s))}</p>`}<small>${new Date(m.at).toLocaleTimeString(uiLang(), { hour: 'numeric', minute: '2-digit' })}</small></div>`;
  },

  /* What admins see: all chats of the last day, and everything in one of them. */
  all: null, many: 8,
  async adminList(box, live) {
    if (!box) return; const none = k => `<p class="note card-s">${esc(t(k))}</p>`; Social.clean(); let people = [];
    try { this.all = await OnlineSocial.chats(); people = await Social.people([...new Set(this.all.flatMap(c => c.who))]); } catch (e) { if (live()) box.innerHTML = none(e.message === 'HTTP403' ? 'adRules' : 'netErr'); return; } if (!live()) return;
    const of = id => { const u = people.find(x => x.uid === id) || Players.all?.find(x => x.uid === id); return u ? `${u.name}#${u.tag}` : '?'; };
    const draw = () => {
      box.innerHTML = this.all.slice(0, this.many).map((c, i) => `<button class="brow bopen adchat" data-c="${i}">${ICON.chat}<b dir="ltr">${c.who.map(id => staffMark(id) + esc(of(id))).join(' · ')}</b><small>${esc(whenText(c.at))}</small></button>`).join('') + (this.all.length > this.many ? `<button class="btn wide" data-all>${esc(t('more'))} (${this.all.length - this.many})</button>` : '') || none('adNoMsg');
      if ($('[data-all]', box)) $('[data-all]', box).onclick = () => { this.many += 24; Sound.play('tap'); draw(); };
      $$('[data-c]', box).forEach(x => x.onclick = async () => {
        const c = this.all[x.dataset.c]; if (x.disabled) return; x.disabled = true; Sound.play('tap'); let l; try { l = await OnlineSocial.log(c.pair, Date.now() - DAY); } catch { return toast(ICON.cross, t('netErr')); } finally { x.disabled = false; } if (!live()) return;
        ask(`<h2>${esc(t('adChats'))}</h2><div class="chatlog">${l.map(m => this.bubble(m, m.from === c.who[1], '', of(m.from), true)).join('') || none('adNoMsg')}</div>`, [[t('cont'), 'go', 1]], m => { $('.box', m).classList.add('big'); const g = $('.chatlog', m); g.scrollTop = g.scrollHeight; $('.btn', m).focus({ preventScroll: true }); });
      });
    }; draw();
  },
};
function panelChat(b) {
  const u = chatWith; if (!u) return open('friends'); Social.read(u.uid);
  const draw = fresh => {
    const box = $('.chatlog', b); if (!box || b.dataset.chat !== u.uid || Chat.uid !== u.uid) return; const l = Chat.list = Chat.list.filter(m => m.at > Date.now() - DAY), key = l.map(m => m.at + (m.key || '')).join(); if (box.dataset.key === key && Chat.loaded) return; box.dataset.key = key; const low = box.scrollHeight - box.scrollTop - box.clientHeight < 60, first = !box.childElementCount;
    box.innerHTML = l.length ? l.map((m, i) => Chat.bubble(m, m.from === Social.store.me, fresh && i === l.length - 1 ? 'fresh' : '')).join('') : `<p class="empty">${ICON.chat}${esc(t(Chat.loaded ? 'msgNone' : 'checking'))}</p>`; if (low || first || fresh) box.scrollTop = box.scrollHeight;
  };
  if (!$('.chatlog', b) || b.dataset.chat !== u.uid) {
    Chat.open(u.uid); b.dataset.chat = u.uid; b.innerHTML = `<header class="phead center"><h1>${esc(t('chatT'))}</h1></header><button class="brow bopen chead">${faceName(u)}</button><p class="note chatnote">${esc(t('msgNote'))}</p><div class="chatlog card-s" aria-live="polite"></div><form class="write"><input class="field" maxlength="200" autocomplete="off" enterkeyhint="send" dir="auto" aria-label="${esc(t('msgSay'))}" placeholder="${esc(t('msgSay'))}"><button class="btn go">${esc(t('msgSend'))}</button></form><div class="emotes">${EMOTES.map((e, i) => `<button data-e="${i}"><span class="em">${e}</span><b>${esc(t('e' + i))}</b></button>`).join('')}</div>`;
    $('.chead', b).onclick = () => viewUser(u, 'chat'); const i = $('.write input', b);
    $('.write', b).onsubmit = async e => { e.preventDefault(); const s = i.value.replace(/\s+/g, ' ').trim(); if (!s) return; i.value = ''; if (!await Chat.send({ text: s, e: -1 }, draw) && i.isConnected && !i.value) i.value = s; }; // what could not be sent comes back
    $$('[data-e]', b).forEach(x => x.onclick = () => { x.classList.remove('hop'); void x.offsetWidth; x.classList.add('hop'); Chat.send({ text: '', e: +x.dataset.e }, draw); });
  }
  draw(); Chat.load(draw);
}
