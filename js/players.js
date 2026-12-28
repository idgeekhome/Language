// Admins changing other players: the list of all players, the page to change one, what is locked, and the account all admins share.
'use strict';
// The shared account. It has no email or password: admins open its save with their own account, and firestore.rules names the same id.
const MAIN = { uid: 'main1783user', name: 'Main', tag: '1783' };
const LOCKS = { name: 'username', char: 'edChar', shop: 'shop', passes: 'passes' };
const COS_KINDS = [['hat', 'hat'], ['glasses', 'faceAcc'], ['look', 'face'], ['shirt', 'shirt'], ['pants', 'pants'], ['shoes', 'shoes'], ['extra', 'pets'], ['back', 'backs'], ['neck', 'necks'], ['emote', 'emotes'], ['idle', 'idles'], ['title', 'titles'], ['scene', 'scene']];
/* One change to a save. The same function runs where the admin is and on the player's own devices, so what was earned in the meantime stays:
   coins and XP are added or taken away, never overwritten. */
function applyEdit(p, o) {
  const at = o.at || Date.now(), n = Math.trunc(+o.n) || 0;
  if (o.k === 'name') { p.name = o.name; p.tag = o.tag; }
  else if (o.k === 'av') p.av = { ...p.av, ...o.av };
  else if (o.k === 'xp' || o.k === 'coins') p[o.k] = Math.max(0, Math.min(1e9, (p[o.k] || 0) + n));
  else if (o.k === 'give') { if (itemOk(o.id)) p.owned[o.id] ||= at; }
  else if (o.k === 'take' && cut(o.id).k === 'idle') { delete p.owned[o.id]; if (p.av.idles) p.av.idles = p.av.idles.filter(k => k !== cut(o.id).s); }
  else if (o.k === 'take') { const s = slotOf(o.id); delete p.owned[o.id]; if (p.av[s] === o.id) p.av[s] = STARTER[s]?.[0] || ''; }
  else if (o.k === 'pass' && PASS[o.id]?.rewards) {
    if (o.n == null) { if (o.id !== 'learner') { delete p.passes[o.id]; if (p.pass === o.id) p.pass = 'learner'; } }
    else { if (!p.passes[o.id]) { p.passes[o.id] = { xp: 0, got: {} }; p.st.passes++; } p.passes[o.id].xp = Math.max(0, Math.min(PASS[o.id].n, n)) * stepXp(o.id); }
  } else if (o.k === 'ach') {
    // One that was taken away stays away, also when the player still has what it asks for.
    const x = o.l ? p.prog[o.l] : p; if (!x) return; const box = x.ach ||= {}, key = o.l ? o.l + ':' + o.id : o.id;
    if (o.n) { box[o.id] ||= at; if (p.noach) delete p.noach[key]; } else { delete box[o.id]; (p.noach ||= {})[key] = 1; }
  } else if (o.k === 'lock' && Object.hasOwn(LOCKS, o.id)) { p.lock ||= {}; if (o.n) p.lock[o.id] = 1; else delete p.lock[o.id]; }
}
const Players = {
  all: null, cur: null, kind: '', group: 'other', lang: '', busy: false,
  // True while an admin plays as the shared account.
  get main() { return !!S && S.uid === MAIN.uid; },
  reset() { this.all = this.cur = null; },
  // An admin's own things are theirs alone; everyone else's can be changed by any admin.
  may(uid) { return isAdmin && !!uid && (uid === S.uid || uid === Cloud.tok?.uid || !Admin.isOne(uid)); },

  /* ---------- On the player's side ---------- */
  // Puts an admin's changes into this device's save. False when some are missing, so the whole online save is needed.
  merge(far, ops) {
    const l = ops.filter(o => o.rev > (S.rev || 0)), old = acctKey(fullName(S)); if (l.length !== far.rev - (S.rev || 0)) return false;
    for (const o of l) applyEdit(S, o); S.rev = far.rev; if (S.up === far.up) S.synced = S.up; Cloud.stored(old); toast(ICON.admin, t('edNews'), 3500);
    if (!Lesson.on) { checkAch(); Live.redraw(); badge(); } return true;
  },
  shut(k) { if (!S?.lock?.[k]) return false; Sound.play('wrong'); toast(ICON.lock, t('edShut')); return true; },
  // Shows that a page is locked instead of the page.
  closed(b, head, k) { if (!S.lock?.[k]) return false; b.innerHTML = `${headRow(head)}<div class="card-s"><p class="empty">${ICON.lock}${esc(t('edShut'))}</p></div>`; return true; },

  /* ---------- The shared account ---------- */
  button() { return isAdmin ? `<button class="btn ghost wide" id="gmain">${esc(t('mainGo', { x: `${MAIN.name} #${MAIN.tag}` }))}</button>` : ''; },
  card() { return `<div class="card-s acct"><p><b dir="ltr">${esc(fullName(S))}</b></p><p class="note">${esc(t('mainOn', { x: fullName(S) }))}</p><button class="btn go wide" id="gout">${esc(t('mainOff'))}</button></div>`; },
  // Makes the shared account, the first time an admin opens or changes it.
  async make() {
    const p = newPlayer(MAIN.name, await Cloud.claim(MAIN.name, MAIN.tag, MAIN.uid), S.lang, DEFAULT_AV()); p.uid = MAIN.uid; p.made = 1;
    await Cloud.call('PATCH', { fields: Cloud.sheet(p) }, false, '/players/' + MAIN.uid); await Cloud.call('PATCH', { fields: Cloud.card(p) }, false, '/board/' + MAIN.uid); return p;
  },
  async play() {
    if (acting || this.main || !isAdmin) return; acting = true; const was = S, { cont, tab, ...dev } = Device.get(); let p;
    try {
      if (was.up !== was.synced) await Cloud.push(); const d = await Cloud.call('GET', null, false, '/players/' + MAIN.uid);
      p = d ? JSON.parse(d.fields.save.stringValue) : await this.make();
    } catch (e) { return Admin.fail(e); } finally { acting = false; }
    if (S !== was) return; dropPlayer(); S = upgrade({ ...p, uid: MAIN.uid }); S.synced = p.up; Device.set(dev); await enter(false); toast(ICON.tick, fullName(S));
  },
  // Back to the admin's own account, which stayed signed in all the time. Nothing can be saved any more when they are not an admin now.
  async home(lost) {
    if (acting || !this.main) return; acting = true; clearTimeout(saveTimer);
    try { if (!lost && S.up !== S.synced) await Cloud.push(); } catch (e) { return Admin.fail(e); } finally { acting = false; }
    leaveGuest();
  },

  /* ---------- On the admin's side ---------- */
  // Every player with an account: only the name and what is locked, not the whole save.
  async load() {
    const l = []; let next = ''; do { const r = await Cloud.call('GET', null, false, `/players?pageSize=300&mask.fieldPaths=name&mask.fieldPaths=lock${next && '&pageToken=' + encodeURIComponent(next)}`); for (const d of r?.documents || []) { const [name, tag] = cutName(undoc(d).name); l.push({ uid: d.name.split('/').pop(), name, tag }); } next = r?.nextPageToken || ''; } while (next);
    this.all = l.sort((x, y) => x.name.localeCompare(y.name) || x.tag.localeCompare(y.tag));
  },
  async get(uid) { const d = await Cloud.call('GET', null, false, '/players/' + uid); return d && { d, p: upgrade(JSON.parse(d.fields.save.stringValue)), ops: JSON.parse(d.fields.ops?.stringValue || '[]') }; },
  // Changes a player and gives back the new save. When the player or another admin saved in between, the change goes on top of that.
  async send(uid, ...ops) {
    if (uid === S.uid) { for (const o of ops) applyEdit(S, o); save(); await Cloud.push(); checkAch(); badge(); return S; }
    if (!Admin.bans) await Admin.load();
    for (let i = 0; ; i++) {
      const x = await this.get(uid); if (!x) throw new Error('GONE'); const { d, p } = x, at = Date.now(), doc = k => `projects/${Cloud.cfg.projectId}/databases/(default)/documents/${k}/${uid}`;
      let rev = p.rev || 0; const mine = ops.map(o => ({ ...o, rev: ++rev, at })); for (const o of mine) applyEdit(p, o); p.rev = rev;
      const writes = [{ update: { name: doc('players'), fields: { ...Cloud.sheet(p), ops: { stringValue: JSON.stringify([...x.ops, ...mine].slice(-60)) } } }, currentDocument: { updateTime: d.updateTime } }];
      if (!Admin.ban(uid)) writes.push({ update: { name: doc('board'), fields: Cloud.card(p) } }); // a banned player stays off the leaderboards
      try { await Cloud.call('POST', { writes }, false, ':commit'); Social.who.delete(uid); return p; } catch (e) { if (i > 3 || !/^HTTP4(00|09|12)$/.test(e.message)) throw e; }
    }
  },
  async rename(uid, p, name) {
    const same = name.toLowerCase() === p.name.toLowerCase(), old = Cloud.nameDoc(p.name, p.tag), tag = same ? p.tag : await Cloud.claim(name, p.tag, uid);
    try { p = await this.send(uid, { k: 'name', name, tag }); } catch (e) { if (!same) await Cloud.call('DELETE', null, false, Cloud.nameDoc(name, tag)).catch(() => { }); throw e; }
    if (!same) await Cloud.call('DELETE', null, false, old).catch(() => { }); const u = this.all?.find(x => x.uid === uid); if (u) { u.name = name; u.tag = tag; } return p;
  },
  show(uid) { this.cur = { uid, p: null }; Sound.play('whoosh'); open('aduser'); },
  // Runs a drawing function as if the other player was playing, in the admin's own language. Only for things that are done at once.
  as(p, f) { const me = S; S = { ...p, lang: me.lang, set: me.set }; try { return f(); } finally { S = me; } },
  async put(...ops) { return this.run(() => this.send(this.cur.uid, ...ops)); },
  async run(f) {
    if (this.busy) return; this.busy = true; const c = this.cur; $('#pbody').classList.add('edwait');
    try { c.p = await f(); Sound.play('claim'); toast(ICON.tick, fullName(c.p)); } catch (e) { if (e.message === 'GONE') { Sound.play('wrong'); toast(ICON.cross, t('fMiss')); } else Admin.fail(e); }
    this.busy = false; $('#pbody').classList.remove('edwait'); if (tabNow === 'aduser' && this.cur === c) open('aduser');
  },
  async looks() {
    const { p } = this.cur, av = { ...p.av }, y = await ask('<div id="mded"></div>', [[t('cancel'), 'ghost', 0], [t('save'), 'go', 1]], m => {
      $('.box', m).classList.add('big'); const e = $('#mded'); this.as(p, () => editor(e, av, 'face', null, f => this.as(p, f)));
    }); if (y) this.put({ k: 'av', av });
  },
  async newName() {
    const { uid, p } = this.cur; if (uid === S.uid) { await rename(); if (tabNow === 'aduser') open('aduser'); return; } let want = '';
    const y = await ask(`<h2>${esc(t('rename'))}</h2>${nameField('rname', p.name)}`, [[t('cancel'), 'ghost', 0], [t('save'), 'go', 1]], m => {
      const i = $('#rname'), ok = $('[data-b="1"]', m), see = () => { want = cleanName(i.value); const bad = want !== p.name && nameProblem(want); $('.err', m).textContent = bad && want ? t(bad) : ''; ok.disabled = !!bad || want === p.name; }; i.oninput = see; see(); i.focus(); i.select();
    }); if (y) this.run(() => this.rename(uid, p, want));
  },
  async addItem() {
    const { p } = this.cur, kinds = ['hat', 'glasses', 'look', 'shirt', 'pants', 'shoes', 'extra', 'emote', 'idle', 'title', 'scene'], label = k => t(k === 'extra' ? 'extra' : COS_KINDS.find(x => x[0] === k)[1]), skip = new Set(Object.keys(p.owned)); let kind = kinds.includes(this.kind) ? this.kind : 'hat', gold = false, turn = 0, id = '';
    const y = await ask(`<div class="adbox"><h2>${esc(t('edAdd'))}</h2><div class="try"></div><p class="iline"></p><select class="field" aria-label="${esc(t('edAdd'))}">${kinds.map(k => `<option value="${k}" ${k === kind ? 'selected' : ''}>${esc(label(k))}</option>`).join('')}${GOLD.shapes.map(([k]) => `<option value="gold:${k}">${esc(t('gold'))} · ${esc(label(k))}</option>`).join('')}</select>${Admin.finder()}<div class="goods"></div><button type="button" class="btn small wide" data-more>${esc(t('adMore'))}</button></div>`, [[t('cancel'), 'ghost', 0], [t('edAdd'), 'go', 1]], m => {
      $('.box', m).classList.add('big'); const ok = $$('[data-b]', m).pop(), show = () => this.as(p, () => { ok.disabled = !id; $('.try', m).innerHTML = id ? tryOn(id) : sceneBg(p.av) + model(p.av); $('.iline', m).innerHTML = id ? `<b dir="auto">${esc(itemName(id))}</b>` : ''; $$('.good', m).forEach(x => x.classList.toggle('on', x.dataset.id === id)); });
      const fill = () => { const g = $('.goods', m); g.style.minHeight = g.offsetHeight + 'px'; g.innerHTML = Admin.goods(gold, kind, turn, skip).map(x => `<button type="button" class="good r-basic" data-id="${x}" title="${esc(itemName(x))}">${itemArt(x)}</button>`).join('') || Find.none(); show(); };
      Find.wire(m, 'goods', () => { turn = 0; fill(); }); $('.adbox>select', m).onchange = e => { const v = e.target.value; gold = v.startsWith('gold:'); kind = gold ? v.slice(5) : v; turn = 0; id = ''; Find.reset(m, 'goods'); Sound.play('tap'); fill(); }; $('[data-more]', m).onclick = () => { turn++; Sound.play('tap'); fill(); }; $('.goods', m).onclick = e => { const x = e.target.closest('[data-id]'); if (x) { id = x.dataset.id; Sound.play('pop'); show(); } }; fill();
    }); if (y && id) { this.kind = slotOf(id); this.put({ k: 'give', id }); }
  },
  async dropItem(id) { const { p } = this.cur; Sound.play('tap'); if (await ask(`<div class="try">${this.as(p, () => tryOn(id))}</div><p class="iline"><b dir="auto">${esc(itemName(id))}</b></p>`, [[t('cancel'), 'ghost', 0], [t('edTake'), 'red', 1]])) this.put({ k: 'take', id }); },
  async addPass() {
    const { p } = this.cur; let id = null; Sound.play('tap');
    const y = await ask(`<div class="adbox"><h2>${esc(t('edPass'))}</h2><div class="adcards">${[...PASSES, ...LIMITED_PASSES].filter(x => !p.passes[x.id]).map(x => `<button class="pcard" data-v="${x.id}" style="--p1:#${x.bg[0]};--p2:#${x.bg[1]}">${itemArt(passFace(x))}<b>${esc(passName(x))}</b></button>`).join('')}</div></div>`, [[t('cancel'), 'ghost', 0], [t('edPass'), 'go', 1]], m => { $('.box', m).classList.add('big'); const ok = $$('[data-b]', m).pop(); ok.disabled = true; $$('[data-v]', m).forEach(x => x.onclick = () => { id = x.dataset.v; ok.disabled = false; Sound.play('pop'); $$('[data-v]', m).forEach(q => q.classList.toggle('on', q === x)); }); });
    if (y && id) this.put({ k: 'pass', id, n: 0 });
  },
};

// The page where an admin changes one player.
function panelPlayer(b) {
  const c = Players.cur, part = (k, body) => `<section class="sset"><h2 class="sh">${esc(t(k))}</h2>${body}</section>`, head = `<header class="phead center"><h1>${esc(t('admin'))}</h1></header>`; if (!c) return open('admin');
  if (!c.p) {
    b.innerHTML = `${head}<p class="empty">${esc(t('checking'))}</p>`; const live = () => tabNow === 'aduser' && Players.cur === c;
    (async () => { if (!Admin.admins) await Admin.load(); if (c.uid === S.uid) c.p = S; else { let x = await Players.get(c.uid); if (!x && c.uid === MAIN.uid) x = { p: await Players.make() }; if (!x) throw new Error('GONE'); c.p = x.p; } })().then(() => { if (live()) open('aduser'); }).catch(e => { if (live()) $('.empty', b).textContent = t(e.message === 'GONE' ? 'fMiss' : e.message === 'HTTP403' ? 'adRules' : 'netErr'); }); return;
  }
  if (c.uid === S.uid) c.p = S; const p = c.p, who = `<div class="hero">${sceneBg(p.av)}${model(p.av)}</div><div class="who-am"><div><h2 dir="ltr">${staffMark(p.uid)}${esc(p.name)} <small>#${esc(p.tag)}</small></h2>${itemArt(p.av.title || STARTER.title[0])}</div>`;
  if (!Players.may(c.uid)) { b.innerHTML = `${head}${who}</div><div class="card-s"><p class="empty">${ICON.lock}${esc(t('edOwn'))}</p></div>`; return; }
  const num = (k, l, v) => `<form class="ednum" data-num="${k}"><label for="ed-${k}">${l}</label><input id="ed-${k}" class="field" type="number" inputmode="numeric" min="0" max="999999999" value="${v}"><button class="btn small go">${esc(t('save'))}</button></form>`;
  const sw = (attr, on, name, sub = '') => `<label class="srow"><span>${name}${sub ? `<small>${sub}</small>` : ''}</span><input type="checkbox" role="switch" ${attr} ${on ? 'checked' : ''}><i></i></label>`;
  const mine = Object.keys(p.owned).filter(i => itemOk(i) && !FREE_IDS.has(i)), of = k => mine.filter(i => slotOf(i) === k), kinds = COS_KINDS.filter(([k]) => of(k).length); if (!kinds.some(([k]) => k === Players.kind)) Players.kind = kinds[0]?.[0] || '';
  const langs = Object.keys(p.prog).filter(l => p.prog[l].n), groups = langs.length ? ['pathways', 'challenges', 'other'] : ['other']; if (!groups.includes(Players.group)) Players.group = 'other'; if (!langs.includes(Players.lang)) Players.lang = langs[0] || '';
  const g = Players.group, l = g === 'other' ? '' : Players.lang, done = a => !!(l ? p.prog[l].ach : p.ach)?.[a.id], tabs = (attr, list, on) => `<div class="mlangs" role="tablist">${list.map(([k, n]) => `<button role="tab" ${attr}="${k}" aria-selected="${k === on}">${esc(n)}</button>`).join('')}</div>`;
  b.innerHTML = `${head}${who}<div class="acts">${c.uid === MAIN.uid ? '' : `<button class="btn" data-ed="name">${esc(t('rename'))}</button>`}<button class="btn go" data-ed="char">${esc(t('edit'))}</button></div></div>
${part('sAcct', `<div class="card-s ednums">${num('xp', 'XP', p.xp)}${num('coins', ICON.coin + esc(t('coins')), p.coins)}</div>`)}
${part('edLock', `<div class="card-s">${Object.entries(LOCKS).filter(([k]) => k !== 'name' || c.uid !== MAIN.uid).map(([k, n]) => sw(`data-lock="${k}"`, p.lock?.[k], esc(t(n)))).join('')}</div>`)}
${part('edCos', `${kinds.length ? tabs('data-kind', kinds.map(([k, n]) => [k, `${t(n)} ${of(k).length}`]), Players.kind) : ''}${mine.length ? Find.bar('aduser', ['new', 'az', 'za', 'high', 'low'], Find.sort('aduser', 'new')) : ''}<div class="haul all edcos"></div><button class="btn wide" data-ed="item">${esc(t('edAdd'))}</button>`)}
${part('passes', `<div class="card-s edpasses">${Object.keys(p.passes).filter(id => PASS[id]).map(id => { const P = PASS[id], n = Math.min(P.n, Math.floor(p.passes[id].xp / stepXp(id))); return `<form data-pid="${id}"><b>${esc(passName(P))}</b><span><input class="field" type="number" inputmode="numeric" min="0" max="${P.n}" value="${n}" aria-label="${esc(t('edSteps'))}"><small>/ ${P.n}</small><button class="btn small go">${esc(t('save'))}</button>${id === 'learner' ? '' : `<button type="button" class="btn small ghost" data-out="${id}">${esc(t('edTake'))}</button>`}</span></form>`; }).join('')}</div><button class="btn wide" data-ed="pass">${esc(t('edPass'))}</button>`)}
${part('achievements', `${tabs('data-grp', groups.map(k => [k, t(k)]), g)}${l ? tabs('data-lng', langs.map(k => [k, langName(k)]), l) : ''}<div class="card-s edach">${ACH.filter(a => a.g === g).map(a => sw(`data-ach-id="${a.id}"`, done(a), esc(nick(a)), esc(a.text()))).join('')}</div>`)}`;
  const go = { name: () => Players.newName(), char: () => Players.looks(), item: () => Players.addItem(), pass: () => Players.addPass() }; $$('[data-ed]', b).forEach(x => x.onclick = () => go[x.dataset.ed]());
  $$('.srow', b).forEach(x => x.onclick = e => { const i = $('input', x); if (e.target === i) return; e.preventDefault(); i.focus({ preventScroll: true }); i.click(); });
  $$('[data-num]', b).forEach(f => f.onsubmit = e => { e.preventDefault(); const i = $('input', f), v = Math.trunc(+i.value), k = f.dataset.num; if (i.value === '' || !(v >= 0 && v < 1e9)) return Sound.play('wrong'); i.blur(); if (v !== p[k]) Players.put({ k, n: v - p[k] }); });
  $$('[data-pid]', b).forEach(f => f.onsubmit = e => { e.preventDefault(); const i = $('input', f), v = Math.trunc(+i.value), id = f.dataset.pid; if (i.value === '' || !(v >= 0 && v <= PASS[id].n)) return Sound.play('wrong'); i.blur(); Players.put({ k: 'pass', id, n: v }); });
  $$('[data-out]', b).forEach(x => x.onclick = async () => { const id = x.dataset.out; Sound.play('tap'); if (await ask(`<h2>${esc(t('edTake'))}</h2><p><b>${esc(passName(PASS[id]))}</b></p>`, [[t('cancel'), 'ghost', 0], [t('edTake'), 'red', 1]])) Players.put({ k: 'pass', id, n: null }); });
  $$('[data-lock]', b).forEach(x => x.onchange = () => Players.put({ k: 'lock', id: x.dataset.lock, n: x.checked ? 1 : 0 })); $$('[data-ach-id]', b).forEach(x => x.onchange = () => Players.put({ k: 'ach', id: x.dataset.achId, n: x.checked ? 1 : 0, ...(l ? { l } : {}) }));
  // A search goes through all kinds.
  const items = () => { const q = Find.text('aduser'), l = q ? mine.filter(i => Find.hit(i, q)) : of(Players.kind); $$('[data-kind]', b).forEach(x => x.setAttribute('aria-selected', !q && x.dataset.kind === Players.kind)); $('.edcos', b).innerHTML = Players.as(p, () => sorted(l, Find.sort('aduser', 'new')).map(i => `<button data-item="${i}" title="${esc(itemName(i))}" aria-label="${esc(t('edTake'))}: ${esc(itemName(i))}"><span class="${rClass(i)}">${itemArt(i, p.av)}</span></button>`).join('')) || (q ? Find.none() : ''); };
  items(); if ($('.finder', b)) Find.wire(b, 'aduser', () => { items(); Place.fit(); }); $('.edcos', b).onclick = e => { const x = e.target.closest('[data-item]'); if (x) Players.dropItem(x.dataset.item); }; const pick = (q, f) => $$(q, b).forEach(x => x.onclick = () => { f(x.dataset); Sound.play('tap'); const at = [...$$('.mlangs', b)].map(e => e.scrollLeft); open('aduser'); $$('.mlangs', b).forEach((e, i) => { if (at[i] != null) e.scrollLeft = at[i]; }); });
  pick('[data-kind]', d => { Players.kind = d.kind; Find.q.aduser = ''; }); pick('[data-grp]', d => Players.group = d.grp); pick('[data-lng]', d => Players.lang = d.lng);
}
