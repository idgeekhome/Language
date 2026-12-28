// What admins changed for everyone: shop, passes, quiz and text. Also who is an admin, and who is banned.
'use strict';
let isAdmin = false;
const TEXTS = ['ui', 'names', 'titles', 'themes']; // the parts of a language file whose text can be changed
const holes = s => (s.match(/\{\w\}/g) || []).sort().join(); // the places in a text that get filled in, like {n}
// Makes a long text a lot shorter (LZW), for the changes to levels: in all languages they soon outgrow what fits into config/live. 15 bits go into every character.
const Pack = {
  zip(s) {
    const b = new TextEncoder().encode(s), out = []; let map = new Map(), next = 256, size = 9, bits = 0, n = 0, w = -1; const put = c => { for (let i = size - 1; i >= 0; i--) { bits = bits << 1 | c >> i & 1; if (++n === 15) { out.push(String.fromCharCode(bits + 40)); bits = n = 0; } } };
    for (const c of b) { if (w < 0) { w = c; continue; } const k = w * 256 + c, got = map.get(k); if (got !== undefined) { w = got; continue; } put(w); if (next < 65536) { map.set(k, next++); if (next > 1 << size && size < 16) size++; } w = c; } if (w >= 0) put(w);
    out.push(String.fromCharCode((bits << 15 - n) + 40)); return `${b.length}:` + out.join('');
  },
  unzip(s) {
    const at = s.indexOf(':'), len = +s.slice(0, at), out = new Uint8Array(len), from = [], long = []; let i = at + 1, n = 0, bits = 0, size = 9, next = 256, was = -1, wasAt = 0, o = 0;
    while (o < len) {
      let c = 0; for (let q = 0; q < size; q++) { if (!n) { if (i >= s.length) throw new Error('short'); bits = s.charCodeAt(i++) - 40; n = 15; } c = c << 1 | bits >> --n & 1; } const start = o;
      if (c < 256) out[o++] = c; else { const f = c < next ? from[c] : wasAt, l = c < next ? long[c] : was + 1; if (c > next || f === undefined) throw new Error('broken'); for (let q = 0; q < l; q++) out[o++] = out[f + q]; }
      if (was >= 0 && next < 65536) { from[next] = wasAt; long[next++] = was + 1; } was = o - start; wasAt = start; if (next + 1 > 1 << size && size < 16) size++;
    }
    return new TextDecoder().decode(out);
  },
};
const Live = {
  d: null, ver: '', at: 0, was: {}, me: null,
  // Everything is checked before it is used, so a broken entry can never stop the app.
  clean(x) {
    const o = v => v && typeof v === 'object' ? Object.entries(v) : [], num = (v, hi) => Number.isInteger(v) && v > 0 && v <= hi, d = { text: {}, off: {}, price: {}, lim: {}, shop: {}, hide: {}, quiz: null }; x ||= {}; d.seg = Levels.clean(this.open(x.seg));
    for (const [l, all] of o(x.text)) if (APP_LANGS.includes(l)) for (const [k, s] of o(all)) if (/^\w+\.\w+$/.test(k) && TEXTS.includes(k.split('.')[0]) && typeof s === 'string' && s.trim()) (d.text[l] ||= {})[k] = s.replace(/[<>]/g, '').slice(0, 800);
    const real = id => Object.hasOwn(PASS, id) && !!PASS[id].rewards && id !== 'learner';
    for (const [id] of o(x.off)) if (real(id) || id === 'learner') d.off[id] = 1; for (const [id, n] of o(x.price)) if (real(id) && num(n, 99999)) d.price[id] = n;
    for (const [k, v] of o(x.lim)) if (v && real(v.id) && PASS[v.id].tier === 'limited') d.lim[k] = { id: v.id, end: +v.end || 0 };
    for (const [k, v] of o(x.shop)) if (v && (v.nm ? Object.hasOwn(BUNDLES, v.nm) : itemOk(v.id) && num(v.cost, 99999))) d.shop[k] = v.nm ? { nm: v.nm, end: +v.end || 0 } : { id: v.id, cost: v.cost, end: +v.end || 0 };
    for (const [k] of o(x.hide)) d.hide[k] = 1; const q = Array.isArray(x.quiz) ? [...new Set(x.quiz.filter(n => num(n, QUIZ_TOP)))].sort((a, b) => a - b).slice(0, QUIZ_MAX) : []; if (q.length) d.quiz = q;
    d.staff = [...new Set((Array.isArray(x.staff) ? x.staff : []).filter(u => typeof u === 'string' && /^\w{4,128}$/.test(u)))].sort().slice(0, 300);
    d.npc = Npcs.clean(x.npc);
    return { ...x, ...d }; // what a newer version of the app added stays in, so that this one can't drop it
  },
  // Small changes to levels are kept as they are. The texts of big ones are packed, every language on its own.
  open(seg) { if (!seg || typeof seg !== 'object' || !seg.text) return seg; const text = {}; for (const [l, x] of Object.entries(seg.text)) try { text[l] = typeof x === 'string' ? JSON.parse(Pack.unzip(x)) : x; } catch { } return { ...seg, text }; },
  text(d) { const all = JSON.stringify(d); if (all.length < 200000) return all; const text = {}; if (all.length > 1800000) throw new Error('full'); for (const l in d.seg.text) text[l] = Pack.zip(JSON.stringify(d.seg.text[l])); return JSON.stringify({ ...d, seg: { ...d.seg, text } }); },
  // The copy from last time counts until the newest one is here.
  start() { const c = store.get('jargon:live') || {}; this.me = store.get('jargon:me'); this.use(typeof c.d === 'string' ? JSON.parse(c.d) : c.d, c.all && c.ver || ''); },
  use(d, ver) { this.d = this.clean(d); this.ver = ver; Levels.use(this.d.seg); for (const p of [...PASSES, ...LIMITED_PASSES]) { p.cost0 ??= p.cost; p.cost = this.d.price[p.id] || p.cost0; } for (const l in DATA) this.words(l); },
  // Puts the changed texts into a language that was loaded, and the original ones back where a change is gone.
  words(l) {
    Levels.load(l);
    const D = DATA[l], was = this.was[l] ||= {}, now = this.d?.text[l] || {}, at = k => k.split('.'); if (!D || !this.d) return;
    for (const k in was) { const [a, b] = at(k); D[a][b] = was[k]; delete was[k]; } for (const k in now) { const [a, b] = at(k); if (typeof D[a]?.[b] === 'string' && holes(D[a][b]) === holes(now[k])) { was[k] = D[a][b]; D[a][b] = now[k]; } }
  },
  async pull() {
    if (!Cloud.on) return false; const r = await fetch(`${Cloud.docs()}/config/live?key=${Cloud.cfg.apiKey}`); if (!r.ok && r.status !== 404) throw new Error('HTTP' + r.status);
    const x = r.ok ? await r.json() : null; this.at = Date.now(); return this.take(x);
  },
  take(x) { const ver = x ? x.updateTime : ''; if (ver === this.ver) return false; let d = null; try { d = x && JSON.parse(x.fields.data.stringValue); } catch { } this.use(d, ver); store.set('jargon:live', { d: this.text(this.d), ver, all: 1 }); return true; },
  // Changes something for everyone. When another admin was faster, theirs is fetched first and this change goes on top.
  async edit(f) {
    for (let i = 0; ; i++) {
      await this.pull(); const d = structuredClone(this.d), old = Date.now() - 1728e5; f(d); for (const k of ['lim', 'shop']) for (const j in d[k]) if (d[k][j].end < old) delete d[k][j];
      const data = this.text(this.clean(d)); if (data.length > 295000) throw new Error('full'); // the rules allow 300000
      const doc = fdoc({ data, by: Cloud.tok.uid, at: Date.now() }), name = `projects/${Cloud.cfg.projectId}/databases/(default)/documents/config/live`;
      try { const r = await Cloud.call('POST', { writes: [{ update: { name, ...doc }, currentDocument: this.ver ? { updateTime: this.ver } : { exists: false } }] }, false, ':commit'); this.take({ ...doc, updateTime: r.writeResults[0].updateTime || r.commitTime }); return; }
      catch (e) { if (i > 3 || !/^HTTP4(00|09|12)$/.test(e.message)) throw e; }
    }
  },
  /* What the shop, the passes and the quiz ask for. Swaps last until that part of the shop changes anyway. */
  off(id) { return !!this.d.off[id]; },
  hid(k) { return !!this.d.hide[k]; },
  good(seed, i, it) { const x = this.d.shop[seed + ':' + i]; return x?.id ? { id: x.id, cost: x.cost, was: it } : it; },
  bundle(wk, i, nm) { return this.d.shop[`b${wk}:${i}`]?.nm || nm; },
  slot(key, p) { const x = this.d.lim[key]; return x ? PASS[x.id] : p; },
  get quiz() { return this.d.quiz || QUIZ_SIZES; },
  // The admins that were added, for the badge at their names. Players can't read the "admins" collection, so the ids are listed here too. The badge gives no rights.
  async staff(f) { await this.pull(); const l = f(this.d.staff); if ([...new Set(l)].sort().join() !== this.d.staff.join()) await this.edit(d => { d.staff = f(d.staff || []); }); },
  /* Who is signed in: an admin, a banned player, or neither. The rules in Firestore are what really decides. */
  role() { const u = S && !S.guest && Cloud.on && (Players.main ? Cloud.email && Cloud.tok.uid : S.uid); isAdmin = !!u && (Admin.always(u) || this.me?.uid === u && !!this.me.admin); document.body.classList.toggle('admode', Admin.on); },
  async who() {
    const uid = (await Cloud.token(), Cloud.tok.uid), base = `projects/${Cloud.cfg.projectId}/databases/(default)/documents/`; let r;
    try { r = await Cloud.call('POST', { documents: [`${base}admins/${uid}`, `${base}bans/${uid}`] }, false, ':batchGet'); } catch (e) { if (/^HTTP40[34]$/.test(e.message)) return; throw e; }
    const got = k => r.find(x => x.found?.name.includes(`/${k}/`))?.found, ban = got('bans'); this.me = { uid, admin: !!got('admins'), ban: ban ? undoc(ban).until : null }; store.set('jargon:me', this.me);
  },
  // Whether the account that is signed in on this device is banned right now.
  get banned() { const b = this.me?.ban; return Cloud.on && b != null && !!Cloud.email && this.me.uid === Cloud.tok?.uid && (b === 0 || b > Date.now()); },
  // Looks for changes and for a ban. True when the player has to leave.
  async sync() {
    if (!Cloud.on) return false; const had = isAdmin, [news] = await Promise.all([Date.now() - this.at > 2e4 ? this.pull().catch(() => false) : false, S?.uid || !S && Cloud.email ? this.who().catch(() => { }) : 0]);
    if (this.banned && !S?.guest) { banPage(); return true; } this.role(); if (Players.main && !isAdmin) { Players.home(true); return true; } if (news || had !== isAdmin) this.redraw();
    if (isAdmin && this.me?.admin && !isStaff(this.me.uid)) this.staff(l => l.includes(this.me.uid) ? l : [...l, this.me.uid]).catch(() => { });
    return false;
  },
  // Shows the changes. Someone who is typing or in the middle of something sees them on the next screen.
  redraw() {
    if (!S) { World.texts(); return; } if (Lesson.on || !$('#sky').hidden) return; World.texts(); Mode.fit();
    if (!isAdmin && ['admin', 'aduser', 'creator'].includes(tabNow)) return open('map'); if (tabNow !== 'map' && !$('#modal.open') && !document.activeElement?.matches('input,textarea')) open(tabNow);
  },
};
// The badge on the left of an admin's name. It goes by the id of the account, so nobody can get it with a name or a changed profile.
const isStaff = uid => !!uid && (uid === MAIN.uid || Admin.always(uid) || Live.d.staff.includes(uid));
const staffMark = uid => isStaff(uid) ? `<span class="staff" role="img" aria-label="${esc(t('admin'))}" title="${esc(t('admin'))}">${ICON.staff}</span>` : '';
// The only page a banned player sees.
function banPage() {
  $('#modal').classList.remove('open'); Remind.drop(); if (S) dropPlayer(); const b = Live.me.ban;
  page(`<h1>${esc(t('banT'))}</h1><p>${esc(b ? t('banU', { t: whenText(b) }) : t('banE'))}</p>${errLine}`, b ? 'banAgain' : 'signOut', b ? async () => {
    await Live.who(); if (Live.banned) return banPage(); const far = await Cloud.pull(); far ? await adopt(far) : creator();
  } : banOut, b ? [['signOut', banOut]] : []);
}
function banOut() { const cur = store.get('jargon:cur'), p = cur && store.get(acctKey(cur)); if (p?.uid && p.uid === Cloud.tok?.uid) store.del(acctKey(cur)); store.del('jargon:cur'); store.del('jargon:me'); Live.me = null; Cloud.forget(); signup(); }
const whenText = ms => new Date(ms).toLocaleString(uiLang(), { dateStyle: 'medium', timeStyle: 'short' });
setInterval(() => { if (!document.hidden && !Lesson.on && !Tour.on && !acting && !$('#modal.open') && $('#sky').hidden) S?.uid ? syncNow() : Live.sync(); }, 3e5);
