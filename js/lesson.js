// Levels. Every level is put together fresh: only its star count (how hard it is) is fixed.
'use strict';
const PICS = '💧 🍞 🍎 🥛 ☕ 🍵 🥚 🐟 🍚 🧀 🥩 🍌 🐱 🐶 🐦 🐴 🐮 🦁 ☀️ 🌙 ⭐ 🌳 🌸 🔥 👨 👩 👦 👧 👶 🧑‍🤝‍🧑 🏠 🚗 📖 📱 🚪 🔑 1 2 3 4 5 6 7 8 9 10 🟥 🟦 🟩 🟨 ⬛ ⬜ ✋ 👁️ ❤️ 🦶 👂 👃 👄 🦷 👕 👟 👒 👓 ☂️ 👜 🪑 - 🛏️ 🪟 🕐 💰 🚆 🚌 ✈️ ⛵ 🚲 🛣️ 🏫 🏥 🏪 🍽️ 🏨 🏖️ 🌧️ ❄️ 💨 ☁️ ⛰️ 🏞️ 🌅 🌃 🧑‍⚕️ 🧑‍🏫 👮 🧑‍🎓 ⚓ 🌊 🏝️ 🐙 🦀 🐋 🦈 🐢 🧭 🐚 🐬 ⛈️ 🧳 💺 🧑‍✈️ 🚁 🪂 🚀 🌈 🦅 ⚡ 🎈 🪐 🎧 🛫 🛂 🎫 🛃 🎒 📷 🚕 🗺️ 💻 👛 🚩 ✂️ 🛗 🚿 🛁 🧼 🪥 🚽 💡 🛋️ 📺 🪞 🛎️ 🍳'.split(' ');
// The last 48 words and 16 of the phrases are rare ones for challenge levels: those of the sea, the air, the airport (port) and the hotel.
const RARE_WORDS = { sea: 96, air: 108, port: 120, hotel: 132 }, RARE_PHRASES = { sea: 44, air: 48, port: 86, hotel: 90 };
// What gets the yellow outline on the map for each kind of challenge.
const CHAL_AT = { sea: ['ship', 'ship2', 'sailboat'], air: ['plane', 'plane2'], port: ['airport'], hotel: ['hotel'] }, chalOf = s => Object.keys(CHAL_AT).find(k => CHAL_AT[k].includes(s));
const KNOWN = 6; // a word counts as fully learned after this many levels with it, as long as it was not missed lately
const mastered = (p, w) => (p.w[w] || 0) >= KNOWN && !(p.x && p.x[w]);
const TOP_WORD = [0, 48, 72, 96, 96, 120, 120]; // how many of the words each star count uses
// How hard each phrase is, 1 to 5: easy ones first, and the rare ones of the challenges last. Phrases 52 and up belong to the conversations.
const HARD = [...Array(12).fill(1), ...Array(10).fill(2), ...Array(11).fill(3), ...Array(11).fill(4), ...Array(8).fill(5), ...PHRASE_LEVELS, ...Array(8).fill(5)];
const phrasesFor = (st, lo = 1) => { const of = l => l.filter(i => Levels.star('p', i) <= st && Levels.star('p', i) >= lo); return Levels.some(of(Levels.ids('p')), 6, 'p', of([...Levels.files().hard.keys()])); };
const SECS = { new: 9, pic: 6, choose: 7, back: 7, match: 15, listen: 8, spell: 13, build: 15, blank: 10, talk: 11, hang: 24, convo: 80 };
// Easy levels stay with words and short sentences. Spelling and conversations start at three stars, whole conversations with slang at four.
// Those are long, so they come up as often in the whole level as they are listed here.
const MIX = {
  1: ['pic', 'choose', 'match', 'back', 'listen'],
  2: ['pic', 'choose', 'build', 'match', 'listen', 'back', 'choose'],
  3: ['talk', 'build', 'listen', 'blank', 'spell', 'match', 'back', 'build', 'choose', 'hang'],
  4: ['talk', 'build', 'blank', 'spell', 'listen', 'build', 'back', 'match', 'blank', 'hang', 'convo'],
  5: ['talk', 'build', 'blank', 'spell', 'listen', 'build', 'blank', 'spell', 'match', 'hang', 'convo'],
  6: ['talk', 'build', 'spell', 'blank', 'build', 'listen', 'blank', 'spell', 'talk', 'match', 'blank', 'hang', 'convo', 'convo'],
};
// What changes with the stars: lines in a conversation, replies to pick from, wrong options, extra words in a sentence, extra letters, and time.
const LEVEL = [0, { many: 3, extra: 1, lines: 2, replies: 3, letters: 0 }, { many: 3, extra: 1, lines: 2, replies: 3, letters: 0 }, { lines: 2, replies: 3, many: 3, extra: 3, letters: 1, time: 1.1 }, { lines: 4, replies: 4, many: 4, extra: 5, letters: 2, time: .85 }, { lines: 4, replies: 5, many: 5, extra: 6, letters: 3, time: .8 }, { lines: 4, replies: 6, many: 5, extra: 7, letters: 4, time: .7 }];
// Pictures that could mean more than one word. These words are not spelled from a picture.
const VAGUE = new Set([12 + 12 + 5, 24, 25, 26, 27, 77, 78, 79, 80, 81, 82, 83, 86, 89, 90, 91, 108, 118, 120, 123, 129, 143]);
// Lines of a conversation that are short and easy enough for a level with this many stars.
const graphemes = s => { try { return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)].map(x => x.segment); } catch { return Array.from(s); } };
const bare = s => s.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}]/gu, '').replace(/\s+/g, ' ').trim();
const showP = (code, i) => { const s = (code === Lesson.lang && Lesson.T || DATA[code]).p[i]; return LANGS[code].join === '' ? s.replace(/ /g, '') : s; };
const tx = (s, code, cls = '') => `<span class="${cls}" lang="${code}" dir="${LANGS[code].rtl ? 'rtl' : 'ltr'}">${esc(s)}</span>`;
const picHtml = i => /^\d+$/.test(PICS[i]) ? `<b class="num">${PICS[i]}</b>` : PICS[i];

// What kind of thing each word is, used to describe it in the spelling hint: [first word, kind], up to the next entry.
const KINDS = [[0, 'kDrink'], [1, 'kFood'], [3, 'kDrink'], [6, 'kFood'], [12, 'kAnimal'], [18, 'kNature'], [24, 'kPerson'], [30, 'kPlace'], [31, 'kVehicle'], [32, 'kThing'], [36, 'kNumber'], [46, 'color'], [52, 'kBody'], [60, 'kWear'], [66, 'kThing'], [72, 'kVehicle'], [77, 'kPlace'], [84, 'kWeather'], [88, 'kNature'], [90, 'kTime'], [92, 'kPerson'], [96, 'kThing'], [97, 'kNature'], [99, 'kAnimal'], [104, 'kThing'], [105, 'kNature'], [106, 'kAnimal'], [107, 'kWeather'], [108, 'kThing'], [110, 'kPerson'], [111, 'kVehicle'], [112, 'kThing'], [113, 'kVehicle'], [114, 'kWeather'], [115, 'kAnimal'], [116, 'kWeather'], [117, 'kThing'], [118, 'kNature'], [119, 'kWear'], [120, 'kPlace'], [121, 'kThing'], [123, 'kPlace'], [124, 'kThing'], [126, 'kVehicle'], [127, 'kThing'], [143, 'kFood']];
const describe = w => t(Levels.item('w', w).kd || KINDS.findLast(k => k[0] <= w)[1]);

// Backgrounds of challenge levels: the deck of a boat, the cabin of a plane, the hall of an airport and the lobby of a hotel. `go` is behind every other level in "On the go".
const ENV = (() => {
  const puffs = (y, k) => [0, 170, 360, 560, 730].map((x, i) => `<path transform="translate(${x} ${y + i % 2 * 34}) scale(${k})" d="M0 40a18 18 0 0 1 6-35 28 28 0 0 1 52-6 22 22 0 0 1 28 41Z"/>`).join(''), loop = (inner, cls) => `<g class="${cls}">${inner}<g transform="translate(900)">${inner}</g></g>`;
  const wave = (y, c) => loop(`<path d="M0 ${y}${'q37.500 -20 75 0t75 0'.repeat(6)}V700H0Z" fill="${c}"/>`, 'env-w' + (y % 3));
  const sea = `<rect width="900" height="700" fill="#aee6ff"/><circle cx="740" cy="110" r="52" fill="#ffe27a"/><g fill="#fff">${loop(puffs(90, 1.3), 'env-c')}</g>${wave(420, '#4fc3e8')}${wave(451, '#2fa8d6')}${wave(485, '#1c8cc0')}<path d="M0 560H900V700H0Z" fill="#c98a4b"/><path d="M0 594H900M0 630H900M0 668H900" stroke="#a96d35" stroke-width="4"/><path d="M0 500H900" stroke="#fff" stroke-width="12"/>${[60, 220, 380, 540, 700, 860].map(x => `<path d="M${x} 494V562" stroke="#fff" stroke-width="12"/>`).join('')}<g transform="translate(140 530)"><circle r="34" fill="none" stroke="#fff" stroke-width="17"/><circle r="34" fill="none" stroke="#e6394a" stroke-width="17" stroke-dasharray="26.700"/></g>`;
  const pane = x => `<rect x="${x}" y="70" width="110" height="156" rx="50" fill="none" stroke="#c3cedd" stroke-width="14"/><rect x="${x}" y="70" width="110" height="156" rx="50" fill="none" stroke="#fff" stroke-width="6"/>`, holes = [35, 215, 395, 575, 755].map(x => `M${x} 120a50 50 0 0 1 100 0v56a50 50 0 0 1-100 0Z`).join('');
  const air = `<rect width="900" height="700" fill="#7fd0ff"/><g fill="#fff">${loop(puffs(130, 1.1), 'env-c')}</g><path fill-rule="evenodd" d="M0 0H900V700H0Z${holes}" fill="#eef3fa"/>${[30, 210, 390, 570, 750].map(pane).join('')}<path d="M0 0H900V34H0Z" fill="#d3dcea"/><path d="M0 34H900" stroke="#b7c3d6" stroke-width="5"/><path d="M0 300H900" stroke="#ff8a3c" stroke-width="10"/>${[-20, 130, 280, 430, 580, 730, 880].map(x => `<path d="M${x} 700V560q0-40 40-40h30q40 0 40 40V700Z" fill="#3f6fc0"/><path d="M${x + 14} 560q0-26 26-26h30q26 0 26 26v26H${x + 14}Z" fill="#fff"/>`).join('')}`;
  const svg = x => `<svg class="env" viewBox="0 0 900 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${x}</svg>`; 
  const flying = `<g class="env-p"><g transform="translate(0 150) scale(.9)">${ART.plane[2]}</g></g>`;
  const port = `<rect width="900" height="700" fill="#8ed8ff"/><g fill="#fff">${loop(puffs(190, 1), 'env-c')}</g><g stroke="#2b2733" stroke-width="2.5">${flying}</g><path d="M0 420H900V470H0Z" fill="#8fd66e"/><path d="M0 440H900V470H0Z" fill="#7d8798"/><path d="M0 455H900" stroke="#fff" stroke-width="5" stroke-dasharray="40 30"/><path d="M0 0H900V40H0ZM0 466H900V492H0Z" fill="#dfe6f0"/><g stroke="#dfe6f0" stroke-width="13">${[30, 240, 450, 660, 870].map(x => `<path d="M${x} 30V480"/>`).join('')}</g><g transform="translate(330 0)"><path d="M40 0V46M200 0V46" stroke="#5b6478" stroke-width="6"/><rect y="44" width="240" height="104" rx="10" fill="#22304a"/>${[0, 1, 2].map(i => `<rect x="14" y="${58 + i * 28}" width="${[92, 74, 104][i]}" height="13" rx="4" fill="#ffd23f"/><rect x="146" y="${58 + i * 28}" width="46" height="13" rx="4" fill="#8fe0ff"/><circle cx="214" cy="${64.5 + i * 28}" r="6" fill="${['#5fe08a', '#ff7a6b', '#5fe08a'][i]}"/>`).join('')}</g><path d="M0 490H900V700H0Z" fill="#cfd8e6"/><path d="M0 560H900M0 630H900M120 490 40 700M300 490 260 700M450 490V700M600 490 640 700M780 490 860 700" stroke="#b9c5d8" stroke-width="4"/>${[190, 640].map(x => `<g transform="translate(${x} 440)"><path d="M0 66H120M12 66V92M108 66V92" stroke="#5b6478" stroke-width="7"/>${[0, 42, 84].map(q => `<rect x="${q}" y="14" width="36" height="46" rx="9" fill="#3f6fc0"/><rect x="${q}" y="50" width="36" height="17" rx="7" fill="#5488dd"/>`).join('')}</g>`).join('')}`;
  const lamp = x => `<path d="M${x} 0V74" stroke="#a8762a" stroke-width="5"/><path d="M${x - 44} 116Q${x} 40 ${x + 44} 116Z" fill="#ffe58a"/><ellipse cx="${x}" cy="116" rx="44" ry="8" fill="#fff6cf"/>`;
  const hotel = `<rect width="900" height="700" fill="#ffe3c2"/><path d="${[...Array(15).keys()].map(i => `M${i * 64} 0V470`).join('')}" stroke="#ffd4a3" stroke-width="26"/><path d="M0 456H900V492H0Z" fill="#a9632f"/>${lamp(130)}${lamp(770)}<g transform="translate(305 60)"><rect width="290" height="172" rx="10" fill="#8a4f26"/><rect x="10" y="10" width="270" height="152" rx="6" fill="#b87340"/>${[0, 1, 2].map(j => [0, 1, 2, 3, 4].map(i => `<rect x="${20 + i * 52}" y="${20 + j * 47}" width="42" height="38" rx="4" fill="#7a431f"/>${(i + j) % 4 ? `<g transform="translate(${41 + i * 52} ${32 + j * 47})" fill="none" stroke="#ffd23f" stroke-width="4"><circle r="5"/><path d="M0 5V20M0 14H6"/></g>` : ''}`).join('')).join('')}</g><g transform="translate(225 330)"><rect x="8" y="30" width="434" height="150" fill="#c9824a"/><path d="M26 48H138V164H26ZM170 48H282V164H170ZM314 48H426V164H314Z" fill="#b06c38"/><rect y="8" width="450" height="26" rx="8" fill="#7a431f"/><path d="M60 8a24 22 0 0 1 48 0Z" fill="#ffd23f"/><circle cx="84" cy="-16" r="5" fill="#ffd23f"/><path d="M344 8V-20H392V8Z" fill="#fff"/><path d="M352 -10H384M352 -2H374" stroke="#9aa6bd" stroke-width="4"/></g>${[90, 810].map(x => `<g transform="translate(${x} 500)"><path d="M-26 0H26L18 52H-18Z" fill="#e0743a"/><path d="M0 0Q-60 -30 -50 -92Q-14 -66 0 0Q-16 -80 6 -128Q30 -80 0 0Q14 -66 54 -88Q60 -30 0 0Z" fill="#2fae55"/></g>`).join('')}<path d="M0 492H900V700H0Z" fill="#c23a4b"/><path d="M0 492H900V506H0Z" fill="#9c2c3b"/><path d="M0 560H900M0 640H900" stroke="#ffd23f" stroke-width="6" stroke-dasharray="26 22" opacity=".7"/>`;
  const tree = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-7 0V-40H7V0Z" fill="#8a5a34"/><circle cy="-66" r="34" fill="#46b85c"/><circle cx="-22" cy="-46" r="22" fill="#46b85c"/><circle cx="22" cy="-46" r="22" fill="#3aa64f"/></g>`;
  const go = `<rect width="900" height="700" fill="#aee4ff"/><circle cx="640" cy="120" r="46" fill="#ffe58a"/><g fill="#fff">${loop(puffs(110, 1.1), 'env-c')}</g><path d="M0 470Q150 380 330 450T640 430 900 460V700H0Z" fill="#a5e08d"/><path d="M0 530Q220 450 470 520T900 500V700H0Z" fill="#86d06c"/>${tree(250, 500, 1)}${tree(330, 512, .7)}${tree(660, 498, .9)}<path d="M0 590Q300 540 560 580T900 570V700H0Z" fill="#6cc054"/>`;
  return { sea: svg(sea), air: svg(air), port: svg(port), hotel: svg(hotel), go: svg(go) };
})();
// Who runs a challenge: the captain of the boat, the pilot, someone at the check-in desk, or the porter of the hotel.
const CREW = {
  sea: () => ({ ...Npcs.pick(), hat: 'hat:police:plain:ffffff:f0b400', glasses: '', shirt: 'shirt:jacket:plain:22407a:ffffff', pants: 'pants:long:plain:ffffff:22407a', shoes: 'shoes:boot:plain:2b3147:ffffff' }),
  air: () => ({ ...Npcs.pick(), hat: 'hat:police:plain:22304a:f7c21f', glasses: 'glasses:shades:plain:15171f:7d8596', shirt: 'shirt:suit:plain:22304a:e02d3c', pants: 'pants:long:plain:22304a:ffffff', shoes: 'shoes:sneaker:plain:15171f:ffffff' }),
  port: () => ({ ...Npcs.pick(), hat: 'hat:cap:plain:1c6fc0:ffd23f', glasses: '', shirt: 'shirt:suit:plain:1c6fc0:ffd23f', pants: 'pants:long:plain:22304a:ffffff', shoes: 'shoes:sneaker:plain:15171f:ffffff' }),
  hotel: () => ({ ...Npcs.pick(), hat: 'hat:police:plain:c22f3a:f7c21f', glasses: '', shirt: 'shirt:jacket:plain:c22f3a:f7c21f', pants: 'pants:long:plain:2b3147:f7c21f', shoes: 'shoes:sneaker:plain:15171f:ffffff' }),
};
const Lesson = {
  on: false,
  async start({ lang, stars, cont, chal = '', endless = false, quiz = 0, test = null, ver = '', npc = null }) {
    Npcs.only = npc;
    await Promise.all([loadLang(lang), loadLang(S.lang)]);
    Object.assign(this, { lang, stars: endless ? 1 : stars, cont, chal, endless, quiz, test, diff: DIFF[chal || endless || quiz || test ? 'easy' : levelNow(lang)], score: 0, pay: 0, on: true, i: 0, right: 0, wrong: 0, combo: 0, best: 0, hinted: false, hints: quiz ? 0 : DIFF[chal || endless || test ? 'easy' : levelNow(lang)].hints, met: [], waiting: false, learned: new Set(), charm: 0, cv: null });
    this.ver = ver ? verList(lang).find(v => v.id === ver) : verOf(lang, cont); this.T = versionText(lang, this.ver?.id); this.own = lang === S.lang; this.N = this.own ? this.T : DATA[S.lang]; // own: practising the language they already speak, so pictures and sound stand in for translations
    this.prog = test ? { n: 0, w: {}, x: {}, s: newCount(), ach: {} } : progOf(lang); // prog.x holds words that were missed lately
    this.words = this.phrases = []; if (test) { this.words = shuffle(Levels.words(stars)).slice(0, 14); this.phrases = shuffle(phrasesFor(stars)); } this.segs = test || Levels.fix(quiz ? this.planQuiz() : endless ? [this.endlessSeg()] : this.plan()); this.total = this.segs.filter(s => s.k !== 'new').length; this.limit = 0; this.goals = endless || quiz || test ? [] : this.makeGoals();
    this.who = chal ? CREW[chal]() : Npcs.pick(); this.used = 0; this.last = performance.now(); clearInterval(this.clock); this.clock = setInterval(() => this.tick(), 250);
    const el = $('#lesson'); el.hidden = false; el.dataset.env = chal || (Mode.go ? 'go' : ''); el.style.removeProperty('--st'); el.innerHTML = `${ENV[el.dataset.env] || ''}<header class="lhead ${endless ? 'endless' : ''}"><button class="signbtn round" id="lquit" aria-label="${esc(t('quit'))}">${woodSign(66, 52)}${ICON.back}</button><div class="bar" role="progressbar"><i></i></div>${endless ? '' : '<b class="qnum" dir="ltr"></b>'}${endless ? `<div class="endhud"><span class="ehs"></span><span class="ehn"></span><span class="ehc">${ICON.coin}<b></b></span></div>` : ''}<div class="goals" aria-label="${esc(t('bonus'))}">${this.goals.map(g => `<span class="goal" data-g="${g.k}" title="${esc(g.text)}">${ICON[g.k]}<em>${esc(g.text)}</em></span>`).join('')}</div></header><main id="lbody"></main><footer id="lfoot"></footer>`;
    applyDir(); this.goalsDraw(); this.show();
  },
  // Endless mode: one question at a time, a star harder after every four, with less and less time.
  endlessSeg() {
    const n = this.score, st = this.stars = Math.min(6, 1 + Math.floor(n / 4)), canHear = Voice.can(this.lang), seen = this.prog.w, last = this.seg ? this.seg.k : '';
    let ks = Levels.mix(st).filter(k => k !== 'hang' && k !== last && (canHear || k !== 'listen' && !(this.own && k === 'blank'))).map(k => this.own && (k === 'choose' || k === 'back') ? 'pic' : k); if (!ks.length) ks = [this.own ? 'pic' : 'choose'];
    const top = Levels.words(st).filter(i => this.own ? PICS[i] !== '-' : this.T.w[i] !== this.N.w[i]), known = top.filter(i => seen[i]), words = shuffle(st < 4 && known.length > 12 ? known : top); this.words = words.slice(0, 14); this.phrases = shuffle(phrasesFor(st, st > 2 ? Math.min(st - 1, 4) : 1));
    const slang = st > 3 && this.pickConvos(3).find(x => x.c !== this.lastConvo); if (!slang) ks = ks.filter(x => x !== 'convo'); if (!ks.length) ks = ['talk'];
    const k = slang && n === 12 ? 'convo' : pick(ks), w = this.words[0], long = m => this.phrases.find(x => this.tokens(x).length >= m) ?? this.phrases[0];
    const s = k === 'convo' ? slang : k === 'talk' ? this.line(st) : k === 'match' ? { k, ws: words.slice(0, 4 + (st > 2)) } : k === 'build' ? { k, p: long(2) } : k === 'blank' ? { k, p: long(3) } : k === 'pic' ? { k, w: words.find(x => PICS[x] !== '-') } : k === 'spell' ? { k, w: words.find(x => this.spells(x)) ?? w } : { k, w };
    if (k === 'convo') this.lastConvo = s.c; s.time = k === 'convo' ? Math.max(14, 45 * .98 ** n) : Math.max(4, SECS[s.k] * 1.7 * .965 ** n); // a conversation has its time for every reply
    this.left = s.time; return s;
  },
  // One line of a conversation on its own.
  line(st) { const e = Levels.chats().filter(c => st > 3 || !c.hard).flatMap(c => c.say.map(x => ({ x, at: x[4] || c.at }))); return { k: 'talk', ...pick(e), chat: {} }; },
  spells(w) { return PICS[w] !== '-' && !VAGUE.has(w) && graphemes(this.T.w[w]).length <= 11; },
  // A challenge is short, but uses rare words and the longest sentences, with less time.
  planChallenge() {
    const n = 5 + rnd(6), canHear = Voice.can(this.lang);
    this.words = shuffle(Levels.bonus('w', this.chal)).slice(0, 7); this.phrases = shuffle(Levels.bonus('p', this.chal)).slice(0, 6).concat(shuffle(phrasesFor(4, 4)));
    let w = 0, p = 0, bag = []; const W = () => this.words[w++ % this.words.length], P = () => this.phrases[p++ % this.phrases.length], res = [{ k: 'new', ws: this.words.slice(0, 4) }, { k: 'new', ws: this.words.slice(4) }];
    for (let i = 0; i < n; i++) {
      if (!bag.length) bag = shuffle(['spell', 'build', 'blank', 'match', 'build', canHear ? 'listen' : 'spell', this.own ? 'pic' : 'back']); let k = bag.pop(); if (this.own && k === 'blank' && !canHear) k = 'build';
      if (k === 'match') { const s = new Set(); while (s.size < 5) s.add(W()); res.push({ k, ws: [...s] }); }
      else if (k === 'build' || k === 'blank') { let x = P(), g = 0; while (this.tokens(x).length < 3 && g++ < 20) x = P(); res.push({ k, p: x }); }
      else if (k === 'spell') { let x = W(), g = 0; while (!this.spells(x) && g++ < 14) x = W(); res.push({ k, w: x }); }
      else res.push(k === 'listen' && i % 2 ? { k, p: P() } : { k, w: W() });
    }
    for (const c of this.pickConvos(1)) res.splice(res.length - rnd(3), 0, c);
    return res;
  },
  plan() {
    if (this.chal) return this.planChallenge();
    const st = this.stars, n = [0, 5 + rnd(4), 10 + rnd(5), 16 + rnd(6), 23 + rnd(8), 28 + rnd(8), 34 + rnd(9)][st], seen = this.prog.w;
    // Words: some new ones, some the player has met least, a few at random.
    let pool = shuffle(Levels.words(st).filter(i => this.own ? PICS[i] !== '-' : this.T.w[i] !== this.N.w[i] || Math.random() < .2)); const skip = S.set.skip ? pool.filter(i => !mastered(this.prog, i)) : pool; if (skip.length >= 8) pool = skip; // words the player fully knows are left out
    const miss = this.prog.x, fresh = pool.filter(i => !seen[i]), known = pool.filter(i => seen[i]).sort((a, b) => (miss[b] || 0) - (miss[a] || 0) || seen[a] - seen[b]); // missed words first
    const want = [0, 6, 9, 14, 18, 22, 26][st], nNew = Math.min(fresh.length, Math.ceil(want * (known.length > want ? .4 : .75)));
    this.words = fresh.slice(0, nNew).concat(known.slice(0, want - nNew)); if (this.words.length < 5) this.words = pool.slice(0, 6);
    this.phrases = shuffle(phrasesFor(st, st > 2 ? Math.min(st - 1, 4) : 1)).slice(0, 4 + st * 3);
    const all = Levels.chats(), chats = shuffle(all.filter(c => !!c.hard === (st > 3))).concat(st > 3 ? shuffle(all.filter(c => !c.hard)) : []), lines = Levels.num(st, 'lines', 'talk');
    let bag = [], out = [], prev = ''; const canHear = Voice.can(this.lang);
    let size = 0; while (size < n) {
      if (!bag.length) bag = shuffle(Levels.mix(st)).filter(k => k !== 'convo' && (canHear || k !== 'listen' && !(this.own && k === 'blank'))).map(k => this.own && (k === 'choose' || k === 'back') ? 'pic' : k); if (!bag.length) bag = [this.own ? 'pic' : 'choose', 'build'];
      if (n - size < lines) bag = bag.filter(k => k !== 'talk'); if (!bag.length) bag = [this.own ? 'pic' : 'choose'];
      let j = bag.findIndex(k => k !== prev); if (j < 0) { bag = []; prev = ''; continue; } prev = bag.splice(j, 1)[0]; if (prev === 'talk' && size + lines > n) continue; out.push(prev); size += prev === 'talk' ? lines : 1;
    }
    let w = 0, p = 0, q = 0; const W = () => this.words[w++ % this.words.length], P = () => this.phrases[p++ % this.phrases.length];
    const segs = out.flatMap(k => {
      if (k === 'talk') { const c = chats[q++ % chats.length], from = rnd(Math.max(0, c.say.length - lines) + 1), chat = {}; return c.say.slice(from, from + lines).map(x => ({ k, x, at: x[4] || c.at, chat })); }
      if (k === 'match') { const s = new Set(); while (s.size < Math.min(4 + (st > 2), this.words.length)) s.add(W()); return { k, ws: [...s] }; }
      if (k === 'build' || k === 'blank') { let x = P(), g = 0; while (this.tokens(x).length < (k === 'build' ? 2 : 3) && g++ < 50) x = P(); return { k: this.tokens(x).length < 2 ? this.own ? 'pic' : 'choose' : k, ...(this.tokens(x).length < 2 ? { w: W() } : { p: x }) }; }
      if (k === 'pic') { let x = W(), g = 0; while (PICS[x] === '-' && g++ < 20) x = W(); return PICS[x] === '-' ? { k: 'choose', w: x } : { k, w: x }; }
      if (k === 'hang') { const x = shuffle(this.words.filter(i => this.hangs(i)))[0] ?? shuffle(pool.filter(i => this.hangs(i)))[0]; return x === undefined ? { k: this.own ? 'pic' : 'back', w: W() } : { k, w: x }; }
      if (k === 'spell') { let x = W(), g = 0; while (!this.spells(x) && g++ < 30) x = W(); return this.spells(x) ? { k, w: x } : { k: this.own ? 'pic' : 'back', w: x }; }
      if ((k === 'choose' || k === 'listen' || k === 'back') && st > 1 && Math.random() < .2 * st) return { k, p: P() };
      return { k, w: W() };
    });
    // The first conversation with slang comes early, near question 3 to 5, but never in the middle of a talk. More of them come later in the level.
    this.pickConvos(Levels.often(st, 'convo')).forEach((c, i) => { let at = i ? Math.ceil(segs.length * (.4 + .55 * Math.random())) : 2 + rnd(3); while (segs[at]?.chat && segs[at].chat === segs[at - 1]?.chat) at++; segs.splice(at, 0, c); });
    // Teach new words just before they are first used.
    const taught = new Set(Object.keys(seen).map(Number)), res = [];
    for (let i = 0; i < segs.length; i++) {
      const need = s => s ? (s.ws || (s.w != null ? [s.w] : [])).filter(x => !taught.has(x)) : [], a = need(segs[i]);
      if (a.length) { const g = new Set(a); for (let j = i + 1; j < segs.length && g.size < 4; j++) for (const x of need(segs[j])) if (g.size < 4) g.add(x); g.forEach(x => taught.add(x)); res.push({ k: 'new', ws: [...g] }); }
      res.push(segs[i]);
    }
    return res;
  },
  tokens(i) { return this.T.p[i].split(' ').filter(Boolean); },
  makeGoals() {
    const n = this.total, st = this.stars, combo = Math.min([0, 4, 7, 11, 16, 20, 25][st], n - 1), g = [{ k: 'gPerfect', text: t('oPerfect') }, { k: 'gCombo', n: combo, text: t('oCombo', { n: combo }) }];
    this.limit = st > 2 ? Math.round(this.segs.reduce((s, x) => s + SECS[x.k], 0) * (this.chal ? .8 : LEVEL[st].time) / 5) * 5 : 0;
    if (this.limit) g.unshift({ k: 'gTime', text: t('oTime', { n: this.limit }) }); if (!this.diff.all) g.push({ k: 'gHint', text: t('oHint') }); return g; // Harder and Insane count their hints instead
  },
  goalState(k) { return k === 'gPerfect' ? (this.wrong ? -1 : 0) : k === 'gHint' ? (this.hinted ? -1 : 0) : k === 'gCombo' ? (this.best >= this.goals.find(g => g.k === k).n ? 1 : 0) : this.used > this.limit ? -1 : 0; },
  goalsDraw() { for (const g of this.goals) { const e = $(`[data-g=${g.k}]`), s = this.goalState(g.k); if (!e) return; e.classList.toggle('lost', s < 0); e.classList.toggle('won', s > 0); if (g.k === 'gTime') { const l = Math.max(0, Math.ceil(this.limit - this.used)); $('em', e).textContent = Math.floor(l / 60) + ':' + String(l % 60).padStart(2, '0'); e.classList.toggle('low', l < 15 && l > 0); } else if (g.k === 'gCombo' && s < 1) $('em', e).textContent = `${this.combo}/${g.n}`; } },
  tick() { const now = performance.now(), d = (now - this.last) / 1000; this.last = now; if (!this.on || this.waiting || this.seg?.k === 'convo' && this.cv?.busy || document.hidden || $('#modal.open')) return; if (this.endless) { const s = this.seg, a = Math.ceil(this.left); if (!s.time) return; this.left -= Math.min(d, 1); if (this.left < 4 && Math.ceil(this.left) !== a && this.left > 0) Sound.play('tick'); const e = $('.bar i', $('#lesson')); if (e) { e.style.width = 100 * Math.max(0, this.left / s.time) + '%'; e.parentNode.classList.toggle('low', this.left < 4); } if (this.left <= 0) this.timeUp(); this.used += Math.min(d, 1); return; }
    const was = Math.ceil(this.limit - this.used); this.used += Math.min(d, 1); const is = Math.ceil(this.limit - this.used); if (this.limit && is < 10 && is >= 0 && is !== was) Sound.play('tick'); this.goalsDraw(); if (this.seg?.k === 'hang') this.hangTick(Math.min(d, 1)); },

  // --- drawing one segment ---
  // The other one has a voice of their own. In questions with only them on the picture, everything is said by them.
  say(text, sex = $('#lbody .scene.one.them') ? this.who?.voice : '') { return Voice.say(text, this.lang, 0, this.T.voice, sex); },
  sayBtn: () => `<button class="say" data-say aria-label="${esc(t('listen'))}">${ICON.sound}</button>`,
  bubble(html, who = 'you', o = {}) { return `<div class="scene one ${who}">${avatar(who === 'you' ? S.av : this.who, { cls: 'idle', rig: Model.start() })}<div class="bub">${o.say ? this.sayBtn() : ''}<div>${html}</div></div></div>`; },
  opts(list, code, right, cls = '') { if (Mode.go && !cls && list.length > 3 && list.every(o => !o.n && o.s.length < 13)) cls = 'two'; return `<div class="opts ${cls}">${list.map((o, i) => `<button class="opt" data-v="${o.v}">${o.pic ? `<span class="pic">${o.pic}</span>` : ''}${tx(o.s, code)}${o.r ? `<small>${esc(o.r)}</small>` : ''}${o.n ? `<small class="means" lang="${S.lang}" dir="auto">${esc(o.n)}</small>` : ''}</button>`).join('')}</div>`; },
  // The sentence to put together is heard, and the hint shows its meaning. Without a voice the meaning has to be there from the start.
  sentence(text, nat) {
    const hear = Voice.can(this.lang) && (!this.quiz || this.own); if (hear) this.auto = this.speak; if (!hear && !this.own) return this.bubble(tx(text, nat, 'big'), 'them');
    return this.bubble(`<span class="pic">💬</span>${this.own ? '' : `<span class="means">${tx(text, nat, 'big')}</span>`}`, 'them', { say: hear });
  },
  others(key, i, n, arr, pool) { const out = [i], seen = new Set([bare(arr[i])]), alt = key === 'w' ? this.N.w : null; for (const x of shuffle(pool)) { if (out.length > n) break; if (!arr[x] || !this.T[key][x] || alt && !alt[x]) continue; if (x === i || seen.has(bare(arr[x])) || alt && bare(alt[x]) === bare(alt[i]) || bare(this.T[key][x]) === bare(this.T[key][i])) continue; seen.add(bare(arr[x])); out.push(x); } return shuffle(out); },
  // Mixes the replies so that the best one never lands on the spot it had the last time: with only two or three of them, plain chance looks like it is always on top.
  scatter(best, rest, key = 'spot') { const at = pick([...Array(rest.length + 1).keys()].filter(i => i !== this[key])) ?? 0, o = shuffle(rest); this[key] = at; o.splice(at, 0, best); return o; },
  // Wrong options next to the right one: more of them in a challenge.
  get many() { return this.chal ? 5 : Levels.num(this.stars, 'many', this.seg?.k); },
  near(i) { if (this.quiz && this.known.length > 7) return this.known; const g = Math.floor(i / 12) * 12, all = Levels.words(this.stars), kin = i < Levels.NEW ? [...Array(12).keys()].map(x => x + g) : all.filter(x => describe(x) === describe(i)); return kin.concat(this.words, all).filter(x => this.T.w[x]); },
  show() {
    const s = this.seg = this.segs[this.i]; if (!s) return this.test ? this.leave() : this.quiz ? this.quizDone() : this.finish();
    const { T, N, lang: L, stars } = this, nat = S.lang, B = $('#lbody'), rom = (k, i) => T[k === 'w' ? 'r' : 'pr'] ? T[k === 'w' ? 'r' : 'pr'][i] : '';
    this.picked = null; this.waiting = false; this.speak = null; this.answer = null; let title = '', h = '', stage = null;
    const isP = s.p != null, key = isP ? 'p' : 'w', idx = isP ? s.p : s.w, tw = isP ? showP(L, idx) : T.w[idx], nw = isP ? showP(nat, idx) : N.w[idx];
    if (s.k === 'new') { title = t('newWords'); h = `<div class="cards">${s.ws.map((w, i) => `<button class="card" data-word="${w}" style="--i:${i}"><span class="pic">${PICS[w] === '-' ? '💬' : picHtml(w)}</span>${tx(T.w[w], L, 'big')}${rom('w', w) ? `<small>${esc(rom('w', w))}</small>` : ''}${this.own ? '' : tx(N.w[w], nat, 'mean')}</button>`).join('')}</div>`; }
    if (s.k === 'pic') { /* the choices are words only: a picture would give the answer away */ title = t('pickPic', { x: this.own ? PICS[idx] : nw }); const o = this.others('w', idx, this.many, T.w, this.near(idx).filter(x => PICS[x] !== '-')); this.answer = String(idx); this.speak = tw; h = this.opts(o.map(x => ({ v: x, s: T.w[x], r: this.own ? '' : rom('w', x) })), L, idx, 'pics'); if (Mode.go) { title = t('choose'); h = this.bubble(this.own ? `<span class="pic">${picHtml(idx)}</span>` : tx(nw, nat, 'big'), 'you') + h; } }
    if (s.k === 'choose' || s.k === 'back') {
      title = t('choose'); const toNat = s.k === 'choose', arr = toNat ? N : T, pool = isP ? phrasesFor(stars) : this.near(idx), o = this.others(key, idx, isP ? 2 : this.many, arr[key], pool); this.answer = String(idx); this.speak = tw;
      h = this.bubble(toNat ? tx(tw, L, 'big') + (rom(key, idx) ? `<small>${esc(rom(key, idx))}</small>` : '') : tx(nw, nat, 'big'), Math.random() < .5 ? 'you' : 'them', { say: toNat && Voice.can(L) }) + this.opts(o.map(x => ({ v: x, s: isP ? showP(toNat ? nat : L, x) : arr.w[x], r: toNat ? '' : rom(key, x) })), toNat ? nat : L, idx);
      if (toNat) this.auto = tw;
    }
    if (s.k === 'listen') { title = t('listen'); const o = this.others(key, idx, this.many, T[key], isP ? phrasesFor(stars) : this.near(idx)); this.answer = String(idx); this.auto = this.speak = tw; const ear = `<div class="hear"><button class="say huge" data-say aria-label="${esc(t('listen'))}">${ICON.sound}</button></div>`; h = (Mode.go ? this.bubble(ear, 'them') : ear) + this.opts(o.map(x => ({ v: x, s: isP ? showP(L, x) : T.w[x], r: '' })), L, idx); }
    if (s.k === 'match') {
      title = t('match'); const ws = s.ws.filter((w, i) => s.ws.findIndex(x => bare(T.w[x]) === bare(T.w[w]) || bare(N.w[x]) === bare(N.w[w])) === i); this.pairsLeft = ws.length; this.slips = 0;
      const col = (a, code, side) => `<div>${a.map(w => `<button class="opt" data-side="${side}" data-w="${w}">${side === 'n' && this.own ? `<span class="pic">${picHtml(w)}</span>` : tx(code === L ? T.w[w] : N.w[w], code)}${side === 't' && rom('w', w) ? `<small>${esc(rom('w', w))}</small>` : ''}</button>`).join('')}</div>`; h = `<div class="match">${col(shuffle(ws), nat, 'n')}${col(shuffle(ws), L, 't')}</div>`;
    }
    if (s.k === 'spell') {
      title = t('spell'); const g = graphemes(tw).filter(c => c !== ' '), room = clamp(6 - g.length, 1, 3) + (this.chal ? 2 : Levels.num(stars, 'letters', 'spell')), extra = [];
      // Extra letters come from other words, but never ones that would let another word of the same length be spelled as well.
      const rival = T.w.filter(x => x && bare(x) !== bare(tw)).map(x => graphemes(x).filter(c => c !== ' ')).filter(x => x.length === g.length), makes = have => rival.some(x => { const h = [...have]; return x.every(c => { const at = h.indexOf(c); if (at < 0) return false; h.splice(at, 1); return true; }); });
      for (const c of shuffle(shuffle(this.near(idx)).slice(0, 8).flatMap(x => graphemes(T.w[x])))) if (extra.length < room && c !== ' ' && c !== '-' && !g.includes(c) && !makes([...g, ...extra, c])) extra.push(c);
      this.answer = g.join(''); this.want = g; this.speak = tw;
      h = this.bubble(`${PICS[idx] !== '-' ? `<span class="pic">${picHtml(idx)}</span>` : ''}<span class="means">${this.own ? '' : tx(nw, nat, 'big')}<small dir="auto">${esc(describe(idx))}</small></span>${rom('w', idx) && stars < 3 && !this.own ? `<small>${esc(rom('w', idx))}</small>` : ''}`, 'you') + this.tray(g.concat(extra), L, 'letters', g.length);
    }
    if (s.k === 'hang') { title = t('hang'); h = this.hangHtml(s); }
    if (s.k === 'build') { title = t('build'); const tk = this.tokens(idx), bad = shuffle(this.phrases.filter(x => x !== idx).flatMap(x => this.tokens(x)).filter(x => /[\p{L}]/u.test(x) && !tk.some(y => bare(x) === bare(y)))).slice(0, this.chal ? 3 : Levels.num(stars, 'extra', 'build')); this.answer = tk.join('\u0001'); this.want = tk; this.speak = tw; h = this.sentence(nw, nat) + this.tray(tk.concat(this.own ? [] : [...new Set(bad)]), L, 'words'); }
    if (s.k === 'blank') {
      title = t('blank'); const tk = this.tokens(idx), can = tk.map((x, i) => i).filter(i => /\p{L}/u.test(tk[i])), hole = pick(can), strip = x => x.replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, ''), good = strip(tk[hole]), seen = new Set([bare(good)]), o = [good];
      for (const x of shuffle(phrasesFor(stars).flatMap(i => this.tokens(i)))) { const c = strip(x); if (o.length > 3) break; if (!/\p{L}/u.test(c) || seen.has(bare(c))) continue; seen.add(bare(c)); o.push(c); }
      this.answer = good; this.speak = tw; const gap = LANGS[L].join === '' ? '' : ' ', [pre, post] = tk[hole].split(good);
      h = this.sentence(nw, nat) + `<p class="gap" lang="${L}" dir="${LANGS[L].rtl ? 'rtl' : 'ltr'}">${esc(tk.slice(0, hole).join(gap))}${gap}${esc(pre || '')}<u></u>${esc(post || '')}${gap}${esc(tk.slice(hole + 1).join(gap))}</p>` + this.opts(shuffle(o).map(x => ({ v: esc(x), s: x })), L, good, 'small');
    }
    if (s.k === 'talk') {
      title = t('reply'); const chat = s.chat; if (!chat.who) { if (!this.test && Math.random() < .005) { chat.guest = pick(Npcs.SPECIAL); chat.who = Npcs.guest(chat.guest); this.met.push(chat.guest); } else chat.who = Npcs.pick(); chat.fresh = true; }
      const guest = chat.guest, meet = chat.fresh; chat.fresh = false; this.who = chat.who;
      const [a, b, mine, theirs, , other, wrong = []] = s.x, fits = ALSO[a] || [], chosen = wrong.filter(x => T.p[x] && N.p[x]), rest = shuffle(chosen.length ? chosen : REPLIES.filter(x => x !== b && x !== a && !fits.includes(x) && T.p[x] && N.p[x])).slice(0, Levels.num(stars, 'replies', 'talk') - 1), ear = stars > 4 && Voice.can(L); // the hardest levels only let you hear the question
      this.answer = String(b); this.speak = showP(L, b); this.auto = showP(L, a); const m = i => rom('p', i);
      const solid = Model.start(), hold = (L, R) => solid ? { rig: 1, hold: { L, R } } : { left: PROPS[L], right: PROPS[R] }; stage = [s.at, meet]; // in 3D, or as drawings where that is not possible
      h = `<div class="scene two ${guest ? 'guest' : ''} ${meet ? '' : 'stay'} ${solid ? 'deep' : ''}">${solid ? '' : `<svg class="place" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${PLACES[s.at]}</svg>`}<div class="side you">${avatar(S.av, { cls: 'idle', ...hold(other, mine) })}<div class="bub mine" hidden></div></div><div class="side them">${avatar(this.who, { cls: 'idle', ...hold(theirs) })}${guest ? `<b class="gname">${guest}</b>` : ''}<div class="bub">${Voice.can(L) ? this.sayBtn() : ''}<div>${ear ? '<span class="pic ear">💬</span><span class="means">' : ''}${tx(showP(L, a), L, 'big')}${m(a) ? `<small>${esc(m(a))}</small>` : ''}${ear ? '</span>' : ''}${this.own ? '' : `<small class="means">${tx(showP(nat, a), nat)}</small>`}</div></div></div></div>` + this.opts(this.scatter(b, rest).map(x => ({ v: x, s: showP(L, x), r: m(x), n: this.own ? '' : showP(nat, x) })), L, b);
      if (guest && meet) { S.st.meet[Npcs.key(guest)] = 1; setTimeout(() => { Sound.play('win'); confetti(); checkAch(); save(); }, 500); }
    }
    if (s.k === 'convo') { title = t('convo'); h = this.convoHtml(s); if (!h) { this.segs.splice(this.i, 1); return this.show(); } stage = [this.cv.c.at, true]; this.auto = this.cv.now; }
    const done = this.segs.slice(0, this.i).length; if (this.endless) this.hud(); else $('.bar i', $('#lesson')).style.width = 100 * done / this.segs.length + '%';
    B.innerHTML = `<section class="seg s-${s.k} ${s.k === 'convo' ? 's-talk' : ''} ${this.quiz && s.k !== 'talk' && s.k !== 'convo' ? 'hinted' : ''}"><h2 data-ui>${esc(title)}</h2>${h}</section>`; this.layout(); if (stage) Stage.open($('.scene.two', B), ...stage); B.scrollTop = 0; this.foot(); applyDir();
    if (this.auto) { const a = this.auto; this.auto = null; setTimeout(() => this.seg === s && this.talk(s.k === 'talk' || s.k === 'convo' ? '.them' : '.scene', a), 420); }
  },
  // "On the go": the answers lie on a sheet at the bottom, and the picture behind the question ends where the sheet begins.
  layout() {
    const el = $('#lesson'), b = $('#lbody'); if (!Mode.go || !b) return; const sheet = $('.seg>:is(.opts,.tiles,.match)', b), f = $('#lfoot'), top = View.rect(el).top, y = sheet?.offsetHeight && !sheet.matches('.match') ? View.rect(sheet).top - top + b.scrollTop + 30 : View.rect(f).top - top; el.style.setProperty('--st', Math.round(y) + 'px'); if (!f.matches('.ok,.bad')) el.style.setProperty('--foot', f.offsetHeight + 'px');
    if (this.watched !== b) { this.watched = b; this.room?.disconnect(); this.room = new ResizeObserver(() => this.waiting || this.layout()); this.room.observe(b); }
  },
  tray(tiles, code, cls, n = 0) { const d = LANGS[code].rtl ? 'rtl' : 'ltr'; return `<div class="slots ${cls}" dir="${d}" lang="${code}">${'<u class="blank"></u>'.repeat(n)}</div><div class="tiles ${cls}" dir="${d}" lang="${code}">${shuffle(tiles).map((x, i) => `<button class="tile" data-i="${i}" data-x="${esc(x)}">${esc(x)}</button>`).join('')}</div>`; },
  foot() { const s = this.seg, needs = s.k !== 'new' && s.k !== 'match' && s.k !== 'hang'; $('#lfoot').className = ''; $('#lfoot').innerHTML = `<div class="inner">${s.k !== 'new' && !this.endless && !this.quiz ? `<button class="btn ghost" id="lhint" ${this.hints > 0 ? '' : 'disabled'}>${ICON.gHint}<span>${esc(t('hint'))}</span>${this.hints < 99 ? `<b class="hleft">${this.hints}</b>` : ''}</button>` : '<span></span>'}${s.k === 'hang' ? `<p class="htell" dir="auto">${esc(t('hangT'))}</p>` : this.endless && s.k !== 'new' && s.k !== 'convo' ? '' : `<button class="btn go" id="lcheck" ${s.k !== 'new' ? 'disabled' : ''}>${esc(s.k === 'convo' ? t('convoSend') : needs && !this.quiz ? t('check') : t('cont'))}</button>`}</div>${this.count()}`; this.layout(); },
  // How far along the level is. A question that was missed comes back at the end, so the total can grow. "On the go" has it as numbers beside the bar.
  count(extra = 0) { if (this.endless) return ''; const q = this.segs.filter(x => x.k !== 'new').length, n = this.segs.slice(0, this.i).filter(x => x.k !== 'new').length + extra, e = $('.qnum'); if (e) { e.textContent = Math.min(n, q) + '/' + q; e.setAttribute('aria-label', t('qDone', { n: Math.min(n, q), m: q })); } return `<p class="qcount" data-ui>${esc(t('qDone', { n: Math.min(n, q), m: q }))}</p>`; },
  hud() { $('.ehs').textContent = '★'.repeat(this.stars); $('.ehn').textContent = this.score; $('.ehc b').textContent = Math.floor(this.pay); },
  timeUp() { this.left = 0; if (this.waiting) return; $$('.opt').forEach(o => { if (o.dataset.v === this.answer) o.classList.add('yes'); }); const s = this.seg; if (s.chat) s.chat.bad = true; this.result(false, s.k === 'match' ? null : s.k === 'convo' ? this.unspaced(this.cvText('good'), this.lang) : s.k === 'talk' ? showP(this.lang, s.x[1]) : s.k === 'choose' ? this.N.w[s.w] : this.speak, t('timeUp')); },
  // Moves the speaker's mouth while the voice (or the little talking sounds) plays.
  talk(sel, text) {
    const page = $('#lbody'); if (!page) return; const av = $(`${sel} .av`, page), n = clamp(Math.round(text.length / 2.5), 3, 16); if (av) { av.classList.add('talking'); setTimeout(() => av.classList.remove('talking'), n * 110); }
    if (!(sel === '.them' ? this.say(text, this.who?.voice) : this.say(text))) for (let i = 0; i < n; i++) setTimeout(() => Sound.play('talk', i % 4), i * 105);
  },
  // Whether this was the last line of a conversation in which every reply was right. A line on its own (endless mode, a second try) is no conversation.
  wellDone(s, ok) { const c = s.chat; if (s.review) return false; c.said = (c.said || 0) + 1; c.bad ||= !ok; return c.said > 1 && !c.bad && this.segs[this.i + 1]?.chat !== c; },
  // big: the end of a conversation, when the other one does their own victory animation.
  react(a, ok, big) { if (a) a.classList.contains('rig') ? ok && big && Rig.show(a) || Rig.react(a, ok, big) : a.classList.add(ok ? 'cheer' : 'shake'); },
  value() { const s = this.seg; if (s.k === 'spell') return $$('.slots .tile').map(e => e.dataset.x).join(''); if (s.k === 'build' || s.k === 'convo') return $$('.slots .tile').map(e => e.dataset.x).join('\u0001'); return this.picked; },
  ready() { if (this.cv?.busy && this.seg.k === 'convo') return; if (this.endless && this.seg.k !== 'convo') return this.soon(); const v = this.value(); $('#lcheck').disabled = !v || !v.trim(); },
  // The endless mode has no check button: an answer counts as soon as it is picked, or when its last tile is in place.
  whole() { return $('.slots') ? $$('.slots .tile').length === this.want.length : this.picked != null; },
  soon() { const s = this.seg; clearTimeout(this.due); if (this.whole()) this.due = setTimeout(() => { if (this.on && this.seg === s && !this.waiting && this.whole()) this.check(); }, 220); },
  click(e) {
    const b = e.target.closest('button'); if (!b || !this.on) return; const s = this.seg;
    if (b.id === 'lquit') return this.quit(); if (b.id === 'lcheck') return this.waiting || s.k === 'new' ? this.next() : this.check();
    if (b.dataset.say != null && s.k === 'convo') return this.cv.busy || this.talk('.them', this.cv.now); if (b.dataset.say != null) return this.talk(s.k === 'talk' ? '.them' : '.scene', s.k === 'talk' ? showP(this.lang, s.x[0]) : this.speak);
    if (b.dataset.word) { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); if (!this.say(this.T.w[b.dataset.word])) Sound.play('talk', 2); return; }
    if (this.waiting) return; if (b.id === 'lhint') return this.hint();
    if (b.dataset.side) return this.pair(b); if (b.dataset.h) return this.hangTap(b);
    if (b.classList.contains('opt')) { $$('.opt').forEach(o => o.classList.toggle('on', o === b)); this.picked = b.dataset.v; if (s.k === 'blank') $('.gap u').textContent = b.dataset.v; Sound.play('tile'); if (s.k === 'pic' || s.k === 'back') this.say($('span[lang]', b).textContent); return this.ready(); }
    if (b.classList.contains('tile')) { const slots = $('.slots'), tray = $('.tiles'); if (b.parentNode === slots) { b.classList.remove('in'); const g = $(`.ghost[data-g="${b.dataset.i}"]`); g ? g.replaceWith(b) : tray.append(b); Sound.play('off'); } else { const g = document.createElement('span'); g.className = 'ghost'; g.dataset.g = b.dataset.i; g.textContent = b.dataset.x; b.replaceWith(g); slots.insertBefore(b, $('.blank', slots)); b.classList.add('in'); Sound.play('tile', $$('.tile', slots).length); } const k = $$('.tile', slots).length; $$('.blank', slots).forEach((x, i) => x.hidden = i < k); this.ready(); }
  },
  pair(b) {
    if (b.matches('.gone,.shine')) return; const a = $('.match .on'); if (a === b) return b.classList.remove('on');
    if (!a || a.dataset.side === b.dataset.side) { a?.classList.remove('on'); b.classList.add('on'); if (b.dataset.side === 't') this.say(this.T.w[b.dataset.w]); return Sound.play('tile'); }
    a.classList.remove('on');
    if (a.dataset.w === b.dataset.w) { [a, b].forEach(x => x.classList.add('gone')); Sound.play('pop'); if (!--this.pairsLeft) this.result(this.slips < 2, null); }
    else { this.slips++; if (this.endless) { this.missed(+a.dataset.w); return this.result(false, null); } this.missed(+a.dataset.w); this.missed(+b.dataset.w); Sound.play('wrong'); [a, b].forEach(x => { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 450); }); }
  },
  // What a sentence is made of: the words in it that the app can translate, such as "gato = cat".
  gloss(i) {
    if (this.own) return ''; const seen = new Set();
    return this.tokens(i).map(x => { const w = this.T.w.findIndex(y => y && bare(y) === bare(x)); if (w < 0 || !this.N.w[w] || seen.has(w) || bare(this.N.w[w]) === bare(x)) return ''; seen.add(w); return `<span class="gl">${PICS[w] === '-' ? '' : `<i>${picHtml(w)}</i>`}${tx(this.T.w[w], this.lang)} = ${tx(this.N.w[w], S.lang)}</span>`; }).join('');
  },
  // A word explained: its picture, what kind of thing it is, and what it means unless that would be the answer.
  about(w, tell) { return `${PICS[w] === '-' ? '' : `<span class="pic">${picHtml(w)}</span>`}${tell && !this.own ? tx(this.N.w[w], S.lang, 'big') : ''}<small dir="auto">${esc(describe(w))}</small>`; },
  // Every hint explains the question and takes a real step towards the answer. The first one leaves two answers, or places the first part; the next one goes further.
  // A question whose answer was shown comes back at the end of the level.
  hint() {
    const s = this.seg, btn = $('#lhint'); if (this.waiting || !(this.hints > 0)) return;
    if (s.k === 'convo') return this.convoHint();
    this.hinted = true; this.hints--; Sound.play('star'); this.goalsDraw(); s.helped = (s.helped || 0) + 1; const first = s.helped === 1, tiles = s.k === 'spell' || s.k === 'build';
    $('.seg').classList.add('hinted'); let done = false, say = '', note = '';
    if (first) {
      if (s.k === 'choose') note = s.p != null ? this.gloss(s.p) : this.about(s.w, false);
      if (s.k === 'listen') note = s.p != null ? (this.own ? '' : tx(showP(S.lang, s.p), S.lang, 'big')) : this.about(s.w, true);
      if (s.k === 'pic' || s.k === 'back') { note = s.p != null ? this.gloss(s.p) : `<small dir="auto">${esc(describe(s.w))}</small>`; say = this.speak; }
      if (s.k === 'build' || s.k === 'blank') { note = this.gloss(s.p); say = this.speak; }
      if (s.k === 'spell') say = this.speak;
      if (s.k === 'talk') note = this.gloss(s.x[0]);
      if (note) { const e = document.createElement('div'); e.className = 'hintbox'; e.innerHTML = ICON.gHint + `<div>${note}</div>`; const B = $('#lbody'), y = B.scrollTop, h = B.scrollHeight; $('.seg h2').after(e); if (y > 0) B.scrollTop = y + B.scrollHeight - h; } // the hint stays in sight at the top, and the question where it is
    }
    if (say) this.say(say);
    if (s.k === 'hang') { done = this.hangHint(first); if (this.waiting) return; }
    else if (s.k === 'match') {
      // Joins one pair, starting with a word that was missed lately.
      const open = $$('.match [data-side=t]:not(.gone,.shine)'), b = open.sort((a, c) => (this.prog.x[c.dataset.w] || 0) - (this.prog.x[a.dataset.w] || 0))[0]; if (!b) return; const a = $(`.match [data-side=n][data-w="${b.dataset.w}"]`);
      $('.match .on')?.classList.remove('on'); this.say(this.T.w[b.dataset.w]); [a, b].forEach(x => x.classList.add('shine')); setTimeout(() => { if (this.seg !== s) return; [a, b].forEach(x => { x.classList.remove('shine'); x.classList.add('gone'); }); Sound.play('pop'); if (!--this.pairsLeft) this.result(this.slips < 2, null); }, animOn() ? 700 : 0);
      done = this.pairsLeft <= 1;
    } else if (tiles) {
      // Everything that is in the right place stays, the rest goes back, and the next part is put in.
      const put = $$('.slots .tile').map(x => x.dataset.x); let ok = 0; while (ok < put.length && put[ok] === this.want[ok]) ok++; $$('.slots .tile').slice(ok).reverse().forEach(x => x.click());
      const n = this.want.length, to = Math.min(n, ok + Math.max(1, Math.round(n / (first ? 2.5 : 3)))); for (const w of this.want.slice(ok, to)) $$('.tiles .tile').find(x => x.dataset.x === w)?.click();
      const need = this.want.slice(to); for (const x of $$('.tiles .tile')) { const k = need.indexOf(x.dataset.x); if (k < 0) x.disabled = true; else need.splice(k, 1); } done = to >= n; // tiles that do not belong are out
      if (done) s.shown = 1;
    } else {
      const all = $$('.opt'), bad = shuffle(all.filter(o => o.dataset.v !== this.answer && !o.disabled)), out = first && bad.length > 1 ? bad.slice(1) : bad;
      out.forEach(o => { o.disabled = true; if (o.classList.contains('on')) { o.classList.remove('on'); this.picked = null; if (s.k === 'blank') $('.gap u').textContent = ''; this.ready(); } });
      if (out.length === bad.length) { all.find(o => o.dataset.v === this.answer).classList.add('shine'); s.shown = 1; done = true; if (!say) this.say(this.speak); }
    }
    const left = $('.hleft', btn); if (left) left.textContent = this.hints; btn.disabled = done || !(this.hints > 0);
  },
  check() {
    const s = this.seg, v = this.value(); if (!v) return; if (s.k === 'convo') return this.convoSend(); if (this.quiz) return this.quizAnswer(v); let ok;
    ok = v === this.answer;
    $$('.opt').forEach(o => { if (o.dataset.v === this.answer) o.classList.add('yes'); else if (o.classList.contains('on')) o.classList.add('no'); });
    if (s.k === 'talk') { const m = $('.mine'); m.hidden = false; m.innerHTML = `<div>${tx(showP(this.lang, +v), this.lang)}${this.own ? '' : `<small class="means">${tx(showP(S.lang, +v), S.lang)}</small>`}</div>`; $('.scene.two').classList.add('said'); this.talk('.you', showP(this.lang, +v)); const end = this.wellDone(s, ok); setTimeout(() => this.react($('.them .av'), ok, end), 500); }
    else this.say(this.speak);
    this.result(ok, s.k === 'talk' ? showP(this.lang, s.x[1]) : s.k === 'choose' ? (s.p != null ? showP(S.lang, s.p) : this.N.w[s.w]) : this.speak);
  },
  missed(w) { this.prog.x[w] = Math.min(4, (this.prog.x[w] || 0) + 2); },
  // How well each kind of question goes lately: [right, asked], where older ones count less and less. The quiz is built from it.
  tally(k, ok) { if (this.test || k === 'new') return; const a = (this.prog.k ||= {})[k] ||= [0, 0], cut = n => Math.round(n * 100) / 100; a[0] = cut(a[0] * .92 + (ok ? 1 : 0)); a[1] = cut(a[1] * .92 + 1); },
  result(ok, ans, head) {
    if (this.quiz) return this.quizMark(ok); if (!this.seg.review) this.tally(this.seg.k, ok); if (ok && this.seg.k === 'talk') (this.prog.t ||= {})[this.seg.x[0] + '-' + this.seg.x[1]] = 1;
    this.waiting = true; const s = this.seg, ws = s.ws || (s.w != null ? [s.w] : s.p != null ? this.tokens(s.p).map(x => this.T.w.findIndex(w => w && bare(w) === bare(x))).filter(i => i >= 0) : []), x = this.prog.x;
    if (ok) { for (const w of ws) if (x[w] && !(s.k === 'match' && this.slips)) { if (--x[w] <= 0) delete x[w]; } } else if (s.k !== 'match') ws.forEach(w => this.missed(w));
    if (s.shown && ok && !s.review && !this.endless && !this.test) this.segs.push({ ...s, review: 1, shown: 0, helped: 0 });
    if (!s.review) { if (ok) { this.right++; this.combo++; this.best = Math.max(this.best, this.combo); } else { this.wrong++; this.combo = 0; if (!this.endless && !this.test) this.segs.push({ ...s, review: 1, shown: 0, helped: 0 }); } }
    if (this.endless && ok) { this.score++; this.pay += .35 * this.stars * (.4 + .6 * clamp(this.left / s.time, 0, 1)) * (s.k === 'convo' ? 1 + s.pc / 50 : 1); this.hud(); } // a quick answer pays more
    if (ok) for (const w of s.ws || (s.w != null ? [s.w] : [])) this.learned.add(w); if (ok && s.p != null) (this.prog.f ||= {})[s.p] = 1; // sentences the quiz may ask about
    if ((s.k === 'talk' || s.k === 'convo') && !s.review && !this.test) this.talked = (this.talked || 0) + 1;
    this.goalsDraw(); setTimeout(() => Sound.play(ok ? 'right' : 'wrong'), s.k === 'talk' ? 250 : 0); $$('.scene.one:not(.hang) .av').forEach(a => this.react(a, ok));
    const f = $('#lfoot'); f.className = ok ? 'ok' : 'bad'; f.innerHTML = `<div class="inner"><div class="fb"><b dir="auto">${ok ? ICON.tick : ICON.cross}${esc(ok ? t(s.k === 'convo' ? s.pc >= 80 ? 'convo2' : 'convo1' : 'correct') : head || (this.endless && !ans ? t('over') : t('wrong')))}</b>${!ok && ans ? `<span dir="auto">${esc(ans)}</span>` : ''}${ok && this.combo > 2 && !s.review ? `<em class="comb">${esc(t('oCombo', { n: this.combo }))}</em>` : ''}</div><button class="btn ${ok ? 'green' : 'red'}" id="lcheck"><i class="fill"></i><span>${esc(t('cont'))}</span><b class="cd">3</b></button></div>${this.count(1)}`; applyDir(); $('#lcheck').focus({ preventScroll: true }); this.autoNext();
  },
  // Goes on by itself after three seconds, unless the button is clicked first. It holds while a question like "quit?" is open.
  autoNext() {
    const s = this.seg, b = $('#lcheck'); let left = 3000, at = performance.now(); clearInterval(this.go);
    this.go = setInterval(() => { const now = performance.now(), d = now - at; at = now; if (!this.on || this.seg !== s || !this.waiting) return clearInterval(this.go); if ($('#modal.open') || document.hidden) return; left -= d; $('.fill', b).style.width = clamp(100 - left / 30, 0, 100) + '%'; $('.cd', b).textContent = Math.max(1, Math.ceil(left / 1000)); if (left <= 0) this.next(); }, 100);
  },
  next() { clearInterval(this.go); if (this.endless) { if (this.wrong) return this.endlessDone(); this.segs.push(...Levels.fix([this.endlessSeg()])); } if (this.seg.k === 'new') this.last = performance.now(); this.i++; Voice.stop(); this.show(); },
  async quit() {
    if (this.test) return this.leave();
    const y = await (this.chal ? ask(`<div class="alarm">${ICON.warn}</div><h2>${esc(t('chalQuit'))}</h2><p>${esc(t('chalMsg'))}</p>`, [[t('stay'), 'go', 0], [t('chalLeave'), 'red', 1]], m => { $('.box', m).classList.add('danger'); Sound.play('alarm'); }) : ask(`<h2>${esc(t('quit'))}</h2><p>${esc(t('quitMsg'))}</p>`, [[t('stay'), 'go', 0], [t('leave'), 'ghost redtext', 1]])); if (y) this.leave();
  },
  async leave() { this.stop(); if (this.quiz || this.test) return toWhite(() => { $('#lesson').hidden = true; $('#lesson').innerHTML = ''; open(this.test ? 'creator' : 'quiz'); }); await toWhite(() => { $('#lesson').hidden = true; $('#lesson').innerHTML = ''; $('#nav').classList.add('up'); World.clouds(World.mode === 'cont' ? 'close' : 'hide'); World.jump(World.frame()); World.dropPins(); World.challenge(); if (World.mode === 'world') World.arrive(); }); },
  stop() { this.on = false; clearInterval(this.clock); clearInterval(this.go); Voice.stop(); },
  // Days in a row, for the player and for the language.
  streaks() {
    const x = S.st, p = this.prog.s, today = dayNo(), old = S.streak;
    if (old.day !== today) S.streak = { day: today, n: old.day === today - 1 ? old.n + 1 : 1 }; x.best = Math.max(x.best, S.streak.n); if (p.streak.day !== today) p.streak = { day: today, n: p.streak.day === today - 1 ? p.streak.n + 1 : 1 }; p.best = Math.max(p.best, p.streak.n); Remind.sync().catch(() => { });
  },
  // What the active pass looks like after the level.
  passBar(before) { const id = passNow(); if (!id) return ''; const after = passLevel(id), P = PASS[id], one = stepXp(id), inTier = after >= P.n ? 1 : (S.passes[id].xp % one) / one; return `<div class="rpass" data-ui><span>${esc(passName(P))}</span><div class="bar"><i style="width:${inTier * 100}%"></i></div>${after > before ? `<b>${esc(t('newReward'))} ×${after - before}</b>` : `<b>${after}/${P.n}</b>`}</div>`; },
  roll(n) { const e = $('[data-count]'), t0 = performance.now(), go = () => { const p = animOn() ? clamp((performance.now() - t0) / 1100, 0, 1) : 1; e.textContent = Math.round(n * p); if (p < 1) requestAnimationFrame(go); }; go(); },
  // One mistake ends the endless mode. It pays the coins collected so far.
  endlessDone() {
    this.stop(); const n = this.score, coins = Math.floor(this.pay), xp = Array.from({ length: n }, (_, i) => 2 * Math.min(6, 1 + Math.floor(i / 4))).reduce((a, b) => a + b, 0), p = this.prog, s = p.s, before = passLevel(passNow()), record = n > (s.endless || 0), secs = Math.round(this.used);
    S.xp += xp; passXp(xp); addCoins(coins); p.xp = (p.xp || 0) + xp; p.c = (p.c || 0) + coins; s.endless = Math.max(s.endless || 0, n); s.combo = Math.max(s.combo, n); S.st.combo = Math.max(S.st.combo, n); S.st.talk += this.talked || 0; this.talked = 0; for (const w of this.learned) p.w[w] = (p.w[w] || 0) + 1; if (n) this.streaks(); save(); badge();
    $('#lesson').innerHTML = `<main class="results"><h1 data-ui>${esc(t('endless'))}</h1><div class="rstars">${'<i>★</i>'.repeat(this.stars)}</div><div class="scene two win"><div class="side you">${avatar(S.av, { cls: emoteCls(S.av) })}</div></div>
<div class="rxp"><b data-count="${n}">0</b> ${esc(t('right'))}</div>${record ? `<p class="record">${ICON.trophy}${esc(t('record'))}</p>` : `<p class="record old">${esc(t('best', { n: s.endless }))}</p>`}<div class="stats three" data-ui><div><b class="g">+${coins}</b>${esc(t('coins'))}</div><div><b>+${xp}</b>XP</div><div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b>${esc(t('time'))}</div></div>
${this.passBar(before)}</main><footer id="lfoot"><div class="inner"><button class="btn ghost" id="rmap">${esc(t('backMap'))}</button><button class="btn go" id="ragain">${esc(t('another'))}</button></div></footer>`;
    applyDir(); Sound.play('win'); if (record) confetti(); this.roll(n); if (coins) setTimeout(() => Sound.play('coin'), 1300);
    $('#rmap').onclick = () => this.leave(); $('#ragain').onclick = () => { const o = { lang: this.lang, stars: 1, cont: this.cont, endless: true }; toWhite(() => this.start(o)); }; setTimeout(checkAch, 900);
  },
  finish() {
    this.stop(); const st = this.stars, D = this.diff, secs = Math.round(this.used), won = this.goals.filter(g => g.k === 'gCombo' ? this.goalState(g.k) > 0 : this.goalState(g.k) >= 0);
    // XP: 2 for each right answer and 1 for each point in a conversation, times the stars, plus 10 for every star, plus what is left on the timer. A challenge doubles all of it.
    const time = this.limit ? Math.round(Math.max(0, 1 - this.used / this.limit) * 25 * st) + (this.used <= this.limit ? 5 * st : 0) : 0, base = this.right * 2 + this.charm, off = this.wrong * st, twice = this.chal ? 2 : 1, sum = Math.max(5 * st, base * st + st * 10 + time - off), hard = sum - base - time + off, all = won.length === this.goals.length, paid = !D.all || all, xp = paid ? Math.round(sum * twice * D.xp) : 0, coins = paid ? won.length * D.coin * twice : 0;
    const x = S.st, before = passLevel(passNow());
    S.xp += xp; passXp(xp); addCoins(coins); this.prog.n++; this.prog.xp = (this.prog.xp || 0) + xp; this.prog.c = (this.prog.c || 0) + coins; x.levels++; x.conts[this.cont] = 1; const p = this.prog.s, bump = (o, k, n = 1) => { o[k] += n; }, both = f => { f(x); f(p); }; // counted for the player and for the language
    both(o => { o.star[st - 1]++; bump(o, 'obj', won.length); if (!this.wrong) { bump(o, 'perfect'); if (st > 3) bump(o, 'perf4'); } if (won.some(g => g.k === 'gTime')) bump(o, 'time'); if (all) bump(o, 'allobj'); o.combo = Math.max(o.combo, this.best); });
    x.talk += this.talked || 0; this.talked = 0; for (const w of this.learned) this.prog.w[w] = (this.prog.w[w] || 0) + 1;
    const next = this.chal ? '' : D === DIFF.easy && st === 4 ? 'hard' : D === DIFF.hard && st === 5 ? 'insane' : ''; if (next && !levelOpen(next, this.lang)) { (this.prog.un ||= {})[next] = 1; const where = langName(this.lang); setTimeout(() => S && toast(ICON.flame, t('unlocked', { x: t(DIFF[next].nm) }) + ' · ' + where, 3500), 1500); }
    this.streaks(); if (this.chal) { x.chal = (x.chal || 0) + 1; (x.chals ||= {})[this.chal] = 1; } const hour = Start.clock(S.set).getHours(); if (hour < 5) x.night = 1; else if (hour < 8) x.early = 1;
    // a boat, plane, airport or hotel only turns up after a level with three stars or more
    if (st > 2 && !this.chal && !S.chal && Math.random() < .5) { S.chal = { s: pick(CHAL_AT[pick(Object.keys(CHAL_AT))]), end: Date.now() + 300000, lang: this.lang, cont: this.cont }; setTimeout(() => S?.chal && toast(artSvg(S.chal.s, 'class="ic"'), t('chalOn'), 7000), 2200); } save(); badge();
    const line = (l, n, c = '') => n ? `<div class="${c}"><span>${l}</span><b dir="ltr">${n > 0 ? '+' : '−'}${Math.abs(n)}</b></div>` : '';
    $('#lesson').innerHTML = `${this.chal ? ENV[this.chal] : ''}<main class="results"><h1 data-ui>${esc(t(this.chal ? 'chalTitle' : 'complete'))}</h1><div class="rstars">${'<i>★</i>'.repeat(st)}</div><div class="scene two win"><div class="side you">${avatar(S.av, { cls: emoteCls(S.av) })}</div><div class="side them">${avatar(this.who, { cls: emoteCls(this.who) })}</div></div>
<div class="rxp"><b data-count="${xp}">0</b> XP</div><div class="rlines" data-ui>${line(esc(t('xRight')), base)}${line(esc(t('xHard')) + ` <i>${'★'.repeat(st)}</i>`, hard, 'hard')}${line(esc(t('xTime')), time)}${line(esc(t('xWrong')), -off, 'off')}${this.chal ? `<div class="hard"><span>${esc(t('xDouble'))}</span><b>×2</b></div>` : ''}${paid && D.xp > 1 ? `<div class="hard"><span>${esc(t(D.nm))}</span><b>×${D.xp}</b></div>` : ''}</div>${paid ? '' : `<p class="nopay">${ICON.warn}<span>${esc(t('noReward'))}</span></p>`}<div class="stats three" data-ui><div><b class="g">${this.right}</b>${esc(t('right'))}</div><div><b class="r">${this.wrong}</b>${esc(t('wrongN'))}</div><div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b>${esc(t('time'))}</div></div>
<div class="rgoals" data-ui><h3>${esc(t(D.all ? 'allGoals' : 'bonus'))}</h3>${this.goals.map(g => `<div class="${won.includes(g) ? 'won' : 'lost'}">${ICON[g.k]}<span>${esc(g.text)}</span>${won.includes(g) ? `<b class="coin">${paid ? `+${D.coin * twice} ${ICON.coin}` : ICON.tick}</b>` : ICON.cross}</div>`).join('')}</div>
${this.passBar(before)}</main><footer id="lfoot"><div class="inner">${this.chal ? `<button class="btn go wide" id="rmap">${esc(t('backMap'))}</button>` : `<button class="btn ghost" id="rmap">${esc(t('backMap'))}</button><button class="btn go" id="ragain">${esc(t('another'))}</button>`}</div></footer>`;
    applyDir(); Sound.play('win'); confetti(); this.roll(xp); if (coins) setTimeout(() => Sound.play('coin'), 1300);
    $('#rmap').onclick = () => this.leave(); if ($('#ragain')) $('#ragain').onclick = () => { const o = { lang: this.lang, stars: st, cont: this.cont }; toWhite(() => this.start(o)); }; setTimeout(checkAch, 900);
  },
};
async function startPin([x, y, stars]) {
  if (World.busy) return; const endless = !stars;
  if (endless) { const n = S.prog[S.learn.lang].s.endless || 0; Sound.play('tap'); if (!await ask(`<div class="endart">${ICON.gold}</div><h2>${esc(t('endless'))}</h2><p>${esc(t('endlessT'))}</p>${n ? `<p class="record old">${esc(t('best', { n }))}</p>` : ''}`, [[t('cancel'), 'ghost', 0], [t('start'), 'go', 1]])) return; }
  Sound.play('whoosh'); $('#nav').classList.remove('up'); World.clouds('part'); const o = { lang: S.learn.lang, stars, cont: World.cont, endless };
  try { await loadLang(o.lang); } catch { $('#nav').classList.add('up'); World.clouds('close'); return toast(ICON.cross, t('netErr')); }
  const f = World.fly({ x, y: y - 6, z: Math.max(World.cam.z * 2.5, 9) }, 1150); await wait(620); await toWhite(async () => { await f; await Lesson.start(o); });
}
// Into the boat or plane with the yellow outline. The challenge is used up as soon as it starts.
async function startChallenge(it) {
  const c = S.chal; if (World.busy || !c || c.end <= Date.now()) return; Sound.play('whoosh'); try { await Promise.all([loadLang(c.lang), loadLang(S.lang)]); } catch { return toast(ICON.cross, t('netErr')); } if (S.chal !== c) return;
  $('#nav').classList.remove('up'); World.clouds('part'); it.held = true; S.chal = null; save();
  const { x, y, w, h, pos } = it, f = World.fly({ x: x + w / 2 + pos[0], y: y + h / 2 + pos[1], z: Math.min(World.cam.z * 9, View.w / w * 1.1) }, 1500); $('#hot').hidden = true; await wait(950);
  await toWhite(async () => { await f; it.held = false; World.challenge(); await Lesson.start({ lang: c.lang, stars: 4, cont: c.cont, chal: chalOf(c.s) }); });
}
async function toWhite(mid) { const w = $('#white'); w.classList.add('on'); await wait(480); await mid(); await wait(120); w.classList.remove('on'); }
document.addEventListener('click', e => { if (Lesson.on && e.target.closest('#lesson')) Lesson.click(e); });
document.addEventListener('keydown', e => {
  if (!Lesson.on || $('#modal.open')) return; if (e.key === 'Enter' && e.target === document.body) { e.preventDefault(); const b = $('#lcheck'); if (b && !b.disabled) b.click(); }
  else if (/^[1-6]$/.test(e.key)) $$('#lbody .opts .opt')[e.key - 1]?.click();
});
