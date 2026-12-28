// The people players talk to in levels: up to ten men and ten women, and three special ones that turn up by chance. Admins change them in the Level creator (js/creator.js).
// What they changed is saved as `npc` in config/live, by id: { g, name, v, av } or { off: 1 }. g is the list someone is in (m or f), v is the voice (m or f), av is the look with its animations.
'use strict';
const Npcs = {
  MAX: 10, only: null, last: '',
  // Achievements count who was met by these names (see ACH in js/items.js), so the special ones can't be renamed or removed.
  SPECIAL: ['Andrewoid', 'Fred', 'Dawson'],
  // Andrewoid (the robot player from js/bots.js) and Fred the alien took the places of Justin and Cali. Players' saves still use the old names, so everyone who met those two keeps the achievements.
  key: name => ({ Andrewoid: 'Justin', Fred: 'Cali' })[name] || name,
  BASE: (() => {
    const e = k => `emote:${k}:plain:ffd23f:ff5a1f`, o = (g, name, v, emote, idles, av) => ({ g, name, v, av: { look: '', glasses: '', hat: '', extra: '', back: '', neck: '', ...av, emote: e(emote), idles } });
    return {
      m1: o('m', 'Leo', 'm', 'cheer', ['phone', 'yawn', 'apple', 'yoyo'], { skin: 1, face: 0, hair: 1, hairC: 2, shirt: 'shirt:hoodie:plain:1c9cea:ffffff', pants: 'pants:long:plain:2b3147:ffffff', shoes: 'shoes:sneaker:plain:ffffff:e02d3c' }),
      m2: o('m', 'Omar', 'm', 'clap', ['book', 'coffee', 'phone', 'itchHead'], { skin: 4, face: 5, hair: 3, hairC: 12, shirt: 'shirt:polo:plain:2f7d5b:ffffff', pants: 'pants:long:plain:b08a5a:ffffff', shoes: 'shoes:boot:plain:5a3a24:2b3147', glasses: 'glasses:beard:plain:1c1c28:ffffff' }),
      m3: o('m', 'Kenji', 'm', 'dab', ['selfie', 'cube', 'soda', 'phone'], { skin: 2, face: 7, hair: 2, hairC: 12, shirt: 'shirt:jacket:plain:2b3147:ffcf3a', pants: 'pants:baggy:plain:4a5670:ffffff', shoes: 'shoes:high:plain:e6334a:ffffff', glasses: 'glasses:round:plain:2b3147:bfe6ff' }),
      m4: o('m', 'Mateo', 'm', 'guitar', ['taco', 'juggle', 'yawn', 'phone'], { skin: 3, face: 2, hair: 7, hairC: 0, shirt: 'shirt:tee:stripes:e6334a:ffffff', pants: 'pants:shorts:plain:2f5fa8:ffffff', shoes: 'shoes:sandal:plain:8a5a34:ffffff' }),
      m5: o('m', 'Kofi', 'm', 'twist', ['basketball', 'apple', 'chair', 'phone'], { skin: 7, face: 0, hair: 1, hairC: 12, shirt: 'shirt:tee:plain:ffcf3a:2b3147', pants: 'pants:long:plain:2fb457:ffffff', shoes: 'shoes:sneaker:plain:2b3147:ffffff', hat: 'hat:cap:plain:2fb457:ffffff' }),
      f1: o('f', 'Maya', 'f', 'cheer', ['coffee', 'phone', 'book', 'yawn'], { skin: 5, face: 3, hair: 5, hairC: 0, shirt: 'shirt:jacket:plain:e0529c:ffffff', pants: 'pants:long:plain:2b3147:ffffff', shoes: 'shoes:boot:plain:8a5a34:ffffff' }),
      f2: o('f', 'Sofia', 'f', 'wave', ['selfie', 'soda', 'itchArm', 'phone'], { skin: 1, face: 6, hair: 4, hairC: 3, shirt: 'shirt:tee:heart:ffffff:e6334a', pants: 'pants:skirt:plain:7a4fe0:ffffff', shoes: 'shoes:sneaker:plain:f06bb0:ffffff' }),
      f3: o('f', 'Aisha', 'f', 'clap', ['book', 'phone', 'apple', 'chair'], { skin: 6, face: 3, hair: 8, hairC: 12, shirt: 'shirt:hoodie:plain:1fa8a0:ffffff', pants: 'pants:long:plain:4a3b6b:ffffff', shoes: 'shoes:high:plain:ffcf3a:2b3147' }),
      f4: o('f', 'Yuki', 'f', 'disco', ['bubbles', 'selfie', 'phone', 'yawn'], { skin: 0, face: 6, hair: 9, hairC: 12, shirt: 'shirt:polo:plain:8fc9ff:ffffff', pants: 'pants:shorts:plain:22304a:ffffff', shoes: 'shoes:sneaker:plain:ffffff:1c9cea', glasses: 'glasses:round:plain:e0529c:ffe3f0' }),
      f5: o('f', 'Nina', 'f', 'twist', ['chair', 'burrito', 'phone', 'itchHead'], { skin: 2, face: 0, hair: 6, hairC: 5, shirt: 'shirt:tee:flower:ff8a3c:ffffff', pants: 'pants:baggy:plain:2f5fa8:ffffff', shoes: 'shoes:sandal:plain:2b3147:ffffff', hat: 'hat:bucket:plain:ffcf3a:ff8a3c' }),
      Andrewoid: o('s', 'Andrewoid', 'm', 'moonwalk', ['phone', 'yawn', 'soda', 'selfie'], { skin: 0, face: 0, hair: 0, hairC: 0, look: 'look:robot:plain:ffffff:000000', shirt: 'shirt:armor:comet:2a2f7a:e9eef8', pants: 'pants:cargo:battery:dfe6f2:5a6a8a', shoes: 'shoes:rocket:orbit:ff7a3d:2a2f7a', hat: 'hat:p-space-planet:plain:1a1f5c:7a3df0', extra: 'extra:p-space-rover-p:plain:1a1f5c:7a3df0', back: 'extra:p-space-satellite-b:plain:1a1f5c:7a3df0' }),
      Fred: o('s', 'Fred', 'm', 'disco', ['selfie', 'phone', 'juggle', 'yawn'], { skin: 1, face: 0, hair: 0, hairC: 0, look: 'look:alien:plain:ffffff:000000', shirt: 'shirt:hoodie:greenie:3a2f8a:8ee07a', pants: 'pants:cargo:saucer:241d5c:b8a8ff', shoes: 'shoes:high:saucer:8ee07a:3a2f8a', hat: 'hat:antenna:plain:8ee07a:ffd23f' }),
      Dawson: o('s', 'Dawson', 'm', 'clap', ['chair', 'phone', 'taco', 'yawn'], { skin: 5, face: 2, hair: 3, hairC: 0, shirt: 'shirt:jacket:plain:2fb457:ffffff', pants: 'pants:baggy:camo:8a7a4a:5a5230', shoes: 'shoes:boot:plain:8a5a34:2b3147', glasses: 'glasses:round:plain:2b3147:bfe6ff', neck: 'extra:chain:star:f7c21f:f7c21f' }),
    };
  })(),
  // A look that was saved, checked before it is used, so that a broken one can never stop a level.
  look(a) {
    a = a && typeof a === 'object' ? a : {}; const n = (v, hi) => Number.isInteger(v) && v >= 0 && v < hi ? v : 0, o = { skin: n(a.skin, SKINS.length), face: n(a.face, FACES), hair: n(a.hair, HAIR_STYLES), hairC: typeof a.hairC === 'string' && /^[0-9a-f]{6}$/i.test(a.hairC) ? a.hairC : n(a.hairC, HAIRS.length) };
    for (const k of ['shirt', 'pants', 'shoes', 'emote']) o[k] = itemOk(a[k], k) ? a[k] : STARTER[k][0]; for (const k of ['look', 'glasses', 'hat']) o[k] = itemOk(a[k], k) ? a[k] : ''; for (const k of ['extra', 'back', 'neck']) o[k] = itemOk(a[k], 'extra') && slotOf(a[k]) === k ? a[k] : '';
    o.idles = Array.isArray(a.idles) ? [...new Set(a.idles)].filter(k => IDLE_NAMES.includes(k)).slice(0, Idles.MAX) : []; return o;
  },
  clean(x) {
    const d = {}, B = this.BASE, all = x && typeof x === 'object' && !Array.isArray(x) ? Object.entries(x).filter(([, v]) => v && typeof v === 'object') : [], count = { m: 0, f: 0 }, sex = v => v === 'm' || v === 'f';
    for (const [id, v] of all) if (Object.hasOwn(B, id)) { const b = B[id]; if (v.off && b.g !== 's') d[id] = { off: 1 }; else if (v.av) d[id] = { name: b.g === 's' ? b.name : this.name(v.name) || b.name, v: sex(v.v) ? v.v : b.v, av: this.look(v.av) }; }
    for (const id in B) if (B[id].g !== 's' && !d[id]?.off) count[B[id].g]++;
    for (const [id, v] of all) if (/^n[0-9a-z]{4,14}$/.test(id) && sex(v.g) && count[v.g] < this.MAX) { count[v.g]++; d[id] = { g: v.g, name: this.name(v.name) || 'NPC', v: sex(v.v) ? v.v : v.g, av: this.look(v.av) }; }
    if (!count.m && !count.f) for (const id in d) if (d[id].off) delete d[id]; // somebody has to be there
    return d;
  },
  name: s => typeof s === 'string' ? s.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24) : '',
  // Everyone there is right now: [{ id, g, name, v, av, fresh, changed }].
  get all() {
    const of = Live.d?.npc || {}, l = Object.entries(this.BASE).filter(([id]) => !of[id]?.off).map(([id, b]) => ({ id, ...b, ...of[id], changed: !!of[id] })); for (const id in of) if (!this.BASE[id]) l.push({ id, ...of[id], fresh: true }); return l;
  },
  // As a character for a level. `npc` tells js/rig.js to let it play its idle animations, and `voice` is for Voice in js/core.js.
  as: n => ({ ...n.av, npc: n.id || 'new', voice: n.v }),
  // Who is there next: anyone but the last one. `only` is someone an admin is trying out.
  pick() { if (this.only) return this.as(this.only); const l = this.all.filter(n => n.g !== 's'), n = pick(l.length > 1 ? l.filter(x => x.id !== this.last) : l); this.last = n.id; return this.as(n); },
  guest(name) { return this.as(this.all.find(n => n.id === name)); },
  // Everything a character can wear or do, for the editor: one of every shape first, so that the start of each row has all kinds.
  get items() {
    if (this.stock) return this.stock; const S1 = SHOP_ONLY, seen = new Set(), l = [...Object.values(STARTER).flat(), ...[['hat', S1.hats], ['glasses', S1.glasses], ['extra', S1.extras]].flatMap(([k, s]) => s.map((x, i) => `${k}:${x}:plain:${S1.pal[i % 9]}:${S1.pal[(i + 3) % 9]}`)), ...[...PASSES, ...LIMITED_PASSES].flatMap(p => (p.rewards || []).map(r => r.item)), ...GOLD.shapes.flatMap(([k, s]) => s.map(x => `${k}:${x}:gold:f7c21f:${k === 'extra' || k === 'glasses' ? '8a5200' : 'fff3c4'}`)), ...SHOP_LOOKS.map(lookId), ...EMOTE_NAMES.map(emoteId), ...IDLE_NAMES.map(idleId)]
      .filter(i => i && itemOk(i) && !/^(title|scene)/.test(i) && !seen.has(i) && seen.add(i)), shape = {}; return this.stock = l.map((i, n) => { const k = tileKey(i).split(':').slice(0, 2).join(), s = shape[k] ||= new Set(); s.add(tileKey(i)); return [i, [...s].indexOf(tileKey(i)), n]; }).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
  },
  // The colors something plain can have. Things with a theme and gold things keep theirs.
  COLORS: ['ff5a1f', 'e6334a', 'f06bb0', '7a4fe0', '2f5fa8', '1c9cea', '1fa8a0', '2fb457', 'ffcf3a', 'ff8a3c', '8a5a34', '2b3147', '9a9aa5', 'ffffff'],
  colors(id) { const { k, s, p } = cut(id); return !/^(shirt|pants|shoes|hat|glasses|extra)$/.test(k) || p === 'gold' || themeOf(s) || propOf(s) ? [id] : [...new Set([id, ...this.COLORS.map(c => tint(id, c))])]; },
};
