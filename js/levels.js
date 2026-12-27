// What levels are made of, with everything admins changed or added in the Level creator (js/creator.js) laid on top of the app's own files.
// Words and sentences are numbers everywhere in the app. The ones admins add count from 1000, so they never get in the way of new ones in the files.
'use strict';
const Levels = {
  NEW: 1000, d: null, base: null,
  CHAL: ['sea', 'air', 'port', 'hotel'],
  // The kinds of segments that ask about a word, and the ones that ask about a sentence.
  WORD: ['pic', 'choose', 'back', 'listen', 'match', 'spell', 'hang'], LINE: ['choose', 'back', 'listen', 'build', 'blank'],
  PARTS: ['ask', 'good', 'goodA', 'ok', 'okA', 'bad', 'badA'], // what every turn of a slang conversation has: a question, three replies, and what the other one says to each
  convos: () => typeof CONVOS === 'undefined' ? [] : CONVOS,
  empty: () => ({ n: 1000, items: {}, text: {}, mix: {}, num: {}, talks: {}, convos: {} }),
  // Everything is checked before it is used, so a broken entry can never stop a level.
  clean(x) {
    const d = this.empty(), o = v => v && typeof v === 'object' && !Array.isArray(v) ? Object.entries(v) : [], int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi, str = (s, n) => typeof s === 'string' ? s.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n) : '', B = this.files(); x ||= {};
    const known = id => { const n = +id.slice(1); return n >= this.NEW ? n < 1e5 : n < (id[0] === 'w' ? B.pics : B.hard).length; }, prop = s => typeof s === 'string' && Object.hasOwn(PROPS, s) ? s : '', place = s => typeof s === 'string' && Object.hasOwn(PLACES, s);
    if (int(x.n, this.NEW, 99999)) d.n = x.n;
    for (const [id, v] of o(x.items)) if (/^[wp]\d{1,5}$/.test(id) && known(id) && v && typeof v === 'object') {
      const i = {}, kinds = id[0] === 'w' ? this.WORD : this.LINE; if (int(v.st, 1, 7)) i.st = v.st; if (this.CHAL.includes(v.ch)) i.ch = v.ch; if (v.off) i.off = 1; if (Array.isArray(v.no)) { const no = kinds.filter(k => v.no.includes(k)); if (no.length) i.no = no; }
      if (id[0] === 'w') { const pic = str(v.pic, 24).replace(/[&"'\s]/g, ''); if (pic) i.pic = pic; if (KINDS.some(k => k[1] === v.kd)) i.kd = v.kd; }
      if (+id.slice(1) >= this.NEW) { i.st ||= 1; if (id[0] === 'w') { i.pic ||= '-'; i.kd ||= 'kThing'; } } if (Object.keys(i).length) d.items[id] = i;
    }
    for (const [l, all] of o(x.text)) if (/^\w+(\/[\w-]+)?$/.test(l) && Object.hasOwn(LANGS, l.split('/')[0])) for (const [k, v] of o(all)) if ((/^[wp]\d{1,5}$/.test(k) && known(k) || /^cv\.\w+\.\d\.\w+$/.test(k)) && Array.isArray(v) && str(v[0], 200)) (d.text[l] ||= {})[k] = [str(v[0], 200), ...(str(v[1], 200) ? [str(v[1], 200)] : [])];
    for (const [st, all] of o(x.mix)) if (Object.hasOwn(MIX, st)) for (const [k, n] of o(all)) if (Object.hasOwn(SECS, k) && k !== 'new' && int(n, 0, 5)) (d.mix[st] ||= {})[k] = n;
    for (const [k, n] of o(x.num)) if (/^[1-6]\.(many|extra|letters|replies|lines)(\.\w+)?$/.test(k) && int(n, 0, 12)) d.num[k] = n;
    const line = v => Array.isArray(v) && [v[0], v[1]].every(i => Number.isInteger(i) && known('p' + i)) ? [v[0], v[1], prop(v[2]), prop(v[3]), place(v[4]) ? v[4] : '', prop(v[5]), Array.isArray(v[6]) ? [...new Set(v[6])].filter(i => Number.isInteger(i) && known('p' + i) && i !== v[0] && i !== v[1]).slice(0, 20) : []] : null;
    for (const [id, v] of o(x.talks)) if (/^c\d{1,5}$/.test(id) && (+id.slice(1) >= this.NEW || +id.slice(1) < B.chats.length) && v) { const say = Array.isArray(v.say) ? v.say.map(line).filter(Boolean).slice(0, 8) : [], c = say.length && place(v.at) ? { at: v.at, say, ...(v.hard ? { hard: 1 } : {}) } : +id.slice(1) < this.NEW && v.off ? {} : null; if (c) d.talks[id] = v.off ? { ...c, off: 1 } : c; }
    for (const [id, v] of o(x.convos)) if (/^\w{1,30}$/.test(id) && !Object.hasOwn(Object.prototype, id) && v) { const own = B.convos.some(c => c.id === id), c = place(v.at) && int(v.turns, 1, 9) ? { at: v.at, them: prop(v.them), turns: v.turns, chal: Array.isArray(v.chal) ? this.CHAL.filter(k => v.chal.includes(k)) : [] } : own && v.off ? {} : null; if (c && (own || c.at)) d.convos[id] = v.off ? { ...c, off: 1 } : c; }
    return d;
  },
  // What the files say, kept from before anything was changed.
  files() { return this.base ||= { pics: [...PICS], hard: [...HARD], chats: [...CHATS], convos: [...this.convos()] }; },
  use(d) {
    const B = this.files(); this.d = d || this.empty(); PICS.length = 0; PICS.push(...B.pics); HARD.length = 0; HARD.push(...B.hard);
    for (const id in this.d.items) { const v = this.d.items[id], i = +id.slice(1); if (id[0] === 'w') { if (v.pic) PICS[i] = v.pic; } else if (v.st) HARD[i] = v.st; }
    const C = this.convos(), of = this.d.convos; C.length = 0; for (const c of B.convos) C.push(of[c.id] ? { ...c, ...of[c.id] } : c); for (const id in of) if (!B.convos.some(c => c.id === id)) C.push({ id, ...of[id] });
    for (const l in DATA) this.load(l);
  },
  // Puts the changed and added texts into a language that was loaded.
  load(l) {
    const D = DATA[l]; if (!D || !this.d) return; const B = D.files ||= { w: D.w, r: D.r, p: D.p, pr: D.pr, cv: D.cv }; Object.assign(D, B); this.lay(D, this.d.text[l]);
  },
  lay(T, text) {
    if (!text) return T; for (const k of ['w', 'r', 'p', 'pr', 'cv']) if (T[k]) T[k] = Array.isArray(T[k]) ? T[k].slice() : { ...T[k] };
    for (const k in text) { const [s, r] = text[k]; if (k.startsWith('cv.')) { (T.cv ||= {})[k.slice(3)] = s; continue; } const i = +k.slice(1), rom = k[0] === 'w' ? 'r' : 'pr'; T[k[0]][i] = s; if (T[rom] && (r || i >= this.NEW)) T[rom][i] = r || ''; } return T;
  },
  // The same for one version of a language, such as Spanish from Mexico. A version with a full list of its own gets the added words from the plain language.
  version(T, l, id) {
    if (!this.d) return T; const add = this.d.text[l] || {}, more = {}; for (const k in add) if (+k.slice(1) >= this.NEW && !T[k[0]][+k.slice(1)]) more[k] = add[k]; return this.lay(this.lay(T, Object.keys(more).length ? more : null), this.d.text[l + '/' + id]);
  },

  /* ---------- What a level can use ---------- */
  item(type, i) { return this.d?.items[type + i] || {}; },
  // From how many stars on a word comes up. 7 is for the ones that only timed bonus levels use.
  star(type, i) { const s = this.item(type, i).st; if (type === 'p') return this.item(type, i).ch ? 7 : HARD[i]; return s || [1, 2, 3, 4, 5].find(k => i < TOP_WORD[k]) || 7; },
  chal(type, i) { const c = this.item(type, i).ch; if (c || i >= this.NEW) return c || ''; const at = type === 'w' ? RARE_WORDS : RARE_PHRASES, n = type === 'w' ? 12 : 4; return this.CHAL.find(k => i >= at[k] && i < at[k] + n) || ''; },
  ids(type) { return Object.keys(type === 'w' ? PICS : HARD).map(Number); },
  // All words or sentences that belong to a level: a number of stars, or a kind of bonus level. Also the ones that are switched off.
  all(type, at) { const lo = at > 2 ? Math.min(at - 1, 4) : 1; return this.ids(type).filter(i => this.CHAL.includes(at) ? this.chal(type, i) === at : this.star(type, i) <= at && (type === 'w' || this.star(type, i) >= lo)); },
  // Only what can be asked right now. When admins switched off so much that a level could not be made, the files count.
  some(l, few, type, own) { const kinds = type === 'w' ? this.WORD : this.LINE, on = l.filter(i => !this.item(type, i).off && !(this.item(type, i).no?.length === kinds.length) && Lesson.T[type][i] && Lesson.N[type][i]); return on.length < few ? own : on; },
  words(st) { return this.some(this.ids('w').filter(i => this.star('w', i) <= st), 12, 'w', [...Array(TOP_WORD[st]).keys()]); },
  bonus(type, ch) { const n = type === 'w' ? 12 : 4, from = (type === 'w' ? RARE_WORDS : RARE_PHRASES)[ch], own = [...Array(n).keys()].map(i => i + from); return this.some(this.all(type, ch), type === 'w' ? 7 : 2, type, own); },
  // How often each kind of segment comes up at this many stars.
  often(st, k) { return this.d?.mix[st]?.[k] ?? MIX[st].filter(x => x === k).length; },
  mix(st) { const now = this.d?.mix[st]; if (!now) return MIX[st]; const l = [...new Set([...MIX[st], ...Object.keys(now)])].flatMap(k => Array(this.often(st, k)).fill(k)); return l.length ? l : MIX[st]; },
  num(st, what, k) { return this.d?.num[`${st}.${what}${k ? '.' + k : ''}`] ?? LEVEL[st][what]; },
  // Conversations: [id, the conversation], with what admins changed.
  talks() { const of = this.d?.talks || {}, B = this.files().chats; return [...B.map((c, i) => ['c' + i, of['c' + i]?.say ? of['c' + i] : { ...c, ...of['c' + i] }]), ...Object.entries(of).filter(([id]) => +id.slice(1) >= this.NEW)]; },
  chats() { const { T, N } = Lesson, l = this.talks().map(x => x[1]).filter(c => !c.off).map(c => ({ ...c, say: c.say.filter(x => [x[0], x[1]].every(i => T.p[i] && N.p[i])) })).filter(c => c.say.length); return [0, 1].every(h => l.some(c => !!c.hard === !!h)) ? l : this.files().chats; },
  // Whether a kind of segment may ask about this word or sentence.
  asks(k, type, i) { const x = this.item(type, i); return !x.off && !x.no?.includes(k); },
  // The last look at a level before it starts: segments that an admin switched off for a word or a sentence ask about another one instead, or in another way.
  fix(segs) {
    if (!Object.values(this.d?.items || {}).some(x => x.no || x.off)) return segs; const L = Lesson, own = L.own, W = shuffle(L.words || []), P = shuffle(L.phrases || []);
    const fits = (k, i) => k === 'spell' ? L.spells(i) : k === 'hang' ? L.hangs(i) : k === 'pic' ? PICS[i] !== '-' : true, long = { build: 2, blank: 3 };
    return segs.map(s => {
      if (s.k === 'match') { const l = s.ws.filter(i => this.asks('match', 'w', i)); for (const i of W) if (l.length < s.ws.length && !l.includes(i) && this.asks('match', 'w', i)) l.push(i); return l.length > 2 ? { ...s, ws: l } : s; }
      const type = s.p != null ? 'p' : s.w != null ? 'w' : ''; if (!type || s.k === 'new' || this.asks(s.k, type, s[type])) return s;
      const to = (type === 'w' ? W : P).find(i => this.asks(s.k, type, i) && (type === 'w' ? fits(s.k, i) : L.tokens(i).length >= (long[s.k] || 1))); if (to != null) return { ...s, [type]: to };
      for (const k of own ? ['pic', 'listen'] : ['choose', 'back']) { if (k === 'listen' && !Voice.can(L.lang)) continue; const w = W.find(i => this.asks(k, 'w', i) && fits(k, i)); if (w != null) return { k, w }; } return s;
    });
  },
};
