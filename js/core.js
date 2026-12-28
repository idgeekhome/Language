// Core helpers: languages, player save, cloud accounts and sound.
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wait = ms => new Promise(r => setTimeout(r, animOn() ? ms : Math.min(ms, 60)));
// Small repeatable random generator, so passes and shop stock are the same for everyone.
function seeded(str) {
  let h = 1779033703; for (const c of String(str)) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; }
  return () => { h |= 0; h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } },
  del(k) { try { localStorage.removeItem(k); } catch { } },
};

// Sizes and positions in the page's own pixels. With another screen size in Settings these differ from the browser's.
const View = {
  get w() { return document.body.clientWidth; }, get h() { return document.body.clientHeight; }, k: 1, top: 0,
  // How many browser pixels one page pixel takes, measured because browsers differ.
  measure() { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;width:100px;height:1px;visibility:hidden'; document.body.append(d); this.k = d.getBoundingClientRect().width / 100 || 1; d.style.height = 'env(safe-area-inset-top,0px)'; this.top = d.offsetHeight; d.remove(); this.fill(); },
  // An iPhone app on the Home Screen that runs under the clock can be told a height that is too short by the clock's strip. Then the page is made as tall as the screen.
  fill() {
    if (!navigator.standalone) return; const { width: a, height: b } = screen, wide = innerWidth > innerHeight, full = (wide ? Math.min(a, b) : Math.max(a, b)) * document.documentElement.clientWidth / (wide ? Math.max(a, b) : Math.min(a, b)), gap = full - innerHeight;
    if (gap > 90) return; const css = this.top && gap > 1 ? { height: full + 'px', bottom: 'auto', contain: 'layout' } : { height: '', bottom: '', contain: '' }; Object.assign(document.body.style, css); document.documentElement.style.height = css.height; // a bigger gap is the keyboard
  },
  rect(el) { const r = el.getBoundingClientRect(), k = this.k; return { left: r.left / k, right: r.right / k, top: r.top / k, bottom: r.bottom / k, width: r.width / k, height: r.height / k }; },
  x(e) { return e.clientX / this.k; }, y(e) { return e.clientY / this.k; },
};
// What this device remembers for each player: the screen size, and where they were last.
const Device = {
  get() { return S.guest ? S.dev || {} : (store.get('jargon:dev') || {})[S.pid] || {}; },
  set(o) { if (!S) return; if (S.guest) return void (S.dev = { ...S.dev, ...o }); const all = store.get('jargon:dev') || {}; all[S.pid] = { ...all[S.pid], ...o }; store.set('jargon:dev', all); },
  // Applies the screen size and lays the map out again.
  fit() { Start.fit(S ? this.get() : null); Mode.set(); View.measure(); dispatchEvent(new Event('resize')); Mode.fit(); },
};

/* ---------- Languages: the 20 most spoken (Ethnologue 2026, total speakers), Italian, 10 more, and Cantonese ---------- */
const LANGS = {
  en: { own: 'English', tts: 'en' }, zh: { own: '中文', tts: 'zh', join: '' }, hi: { own: 'हिन्दी', tts: 'hi' }, es: { own: 'Español', tts: 'es' },
  ar: { own: 'العربية', tts: 'ar', rtl: 1 }, fr: { own: 'Français', tts: 'fr' }, bn: { own: 'বাংলা', tts: 'bn' }, pt: { own: 'Português', tts: 'pt' },
  id: { own: 'Bahasa Indonesia', tts: 'id' }, ur: { own: 'اردو', tts: 'ur', rtl: 1 }, ru: { own: 'Русский', tts: 'ru' }, de: { own: 'Deutsch', tts: 'de' },
  ja: { own: '日本語', tts: 'ja', join: '' }, pcm: { own: 'Naijá', tts: 'pcm' }, arz: { own: 'مصري', tts: 'ar', rtl: 1, of: 'ar' }, mr: { own: 'मराठी', tts: 'mr' },
  vi: { own: 'Tiếng Việt', tts: 'vi' }, te: { own: 'తెలుగు', tts: 'te' }, sw: { own: 'Kiswahili', tts: 'sw' }, ha: { own: 'Hausa', tts: 'ha' }, it: { own: 'Italiano', tts: 'it' },
  ko: { own: '한국어', tts: 'ko' }, tr: { own: 'Türkçe', tts: 'tr' }, pl: { own: 'Polski', tts: 'pl' }, nl: { own: 'Nederlands', tts: 'nl' }, el: { own: 'Ελληνικά', tts: 'el' },
  sv: { own: 'Svenska', tts: 'sv' }, uk: { own: 'Українська', tts: 'uk' }, he: { own: 'עברית', tts: 'he', rtl: 1 }, th: { own: 'ไทย', tts: 'th', join: '' }, fil: { own: 'Filipino', tts: 'fil' },
  yue: { own: '粵語', tts: 'yue', join: '', of: 'zh', learn: 1 },
};
// Languages the app itself can be used in, and the ones on the list of languages to learn. Versions with a file of their own (of) are inside another language.
const APP_LANGS = Object.keys(LANGS).filter(l => !LANGS[l].learn), MAIN_LANGS = Object.keys(LANGS).filter(l => !LANGS[l].of);
const EN_NAMES = { pcm: 'Nigerian Pidgin', arz: 'Arabic (Egyptian)', yue: 'Chinese (Cantonese)' };
function langName(code) {
  const ui = uiLang();
  if (ui === 'en' && EN_NAMES[code]) return EN_NAMES[code];
  try { const n = new Intl.DisplayNames([ui], { type: 'language' }).of(code); if (n && n !== code) return n; } catch { }
  return LANGS[code].own;
}
const UI_KEYS = `create username yourLang face hair skin shirt pants shoes glasses hat extra done have password signin uShort uBad uTaken netErr pwBad checking
map profile rewards shop settings na sa eu af as au pickLang speakThis arctic atlantic pacific indian
newWords pickPic choose match listen spell type build blank reply check cont correct wrong quit quitMsg stay leave bonus oTime oPerfect oCombo oHint complete right wrongN time another backMap hint
owned buy wear takeOff claim claimAll active usePass free locked basic cool awesome legendary nRewards earnCoins daily weekly monthly newIn notEnough coins newReward
pLearner pFestive pCreepy pSuper pSpace pGreedy pCops pPirate pDino pDragon pNinja
levels words streak edit save achievements pathways challenges other appLang dark anim sound lightning changelog pwNew pwNote signOut del delMsg delPhrase sure cancel localNote c1 c2 c3
a_first a_firstc a_levels a_words a_xp a_star a_langs a_cont a_obj a_perfect a_time a_combo a_streak a_perf4 a_allobj a_meet a_meetall a_own a_buy a_coins a_pass a_getpass a_pet a_ufo a_char a_talk
c7 color earnIt c4 c5 c6 kDrink kFood kAnimal kNature kPerson kPlace kVehicle kThing kNumber kBody kWear kWeather kTime`.split(/\s+/);
const UI_MORE = `learned learning learnedN struggled mastered noWords rename faceAcc clothes badges badge titles title scene pets sortBy sNew sHigh sLow rBasic rCommon rUncommon rCool rAwesome
refresh soldOut prize board bWords bLevels bCoins bRun allLangs hide showAgain hidden view cosmetics boardLocal nobody wearing tierLegendary
qDone xRight xHard xTime xWrong xDouble chalOn chalTitle chalQuit chalMsg chalLeave chalGone skip help
h1 h2 h3 h4 h5 h6 h7 h8 h9 h10 c8 c9 c10 c11 c12 c13 nLangs nCont nMeet nMeetall nOwn nBuy nCoins nPass nGetpass nPet nUfo nChar nTalk achSecret`.split(/\s+/);
// Names of clothes and other items, and of the titles players can wear.
const ITEM_KEYS = `tee hoodie polo jacket vest suit robe armor long shorts skirt baggy flare cargo overall sneaker boot sandal high slipper claw rocket
round square shades star heart visor mask patch monocle goggles clown skull kitty robot three snorkel
cap beanie top crown party santa witch cowboy space antenna police robber pirate horns dino ninja halo phones flower antlers pumpkin knight grad ears bow chef viking propeller headband
cape wings pack jet scarf chain medal tie tail balloon sack cat dog ghost ufo bird drake bot guitar penguin fox panda`.split(/\s+/);
const TITLE_KEYS = `newcomer bookworm chatterbox snowstar giftgiver nightowl ghostwhisperer sidekick superhero stargazer explorer collector golden detective mastermind sailor captain fossil dinorider tamer firebreather shadow ninjamaster
earlybird coffeelover traveler coolcat lucky daydreamer musicfan speedster bigbrain trendsetter legend challenger perfectionist fastthinker unstoppable nevermiss genius allrounder`.split(/\s+/);
// Added in 1.3 and later: more app text, and the names of the time limited passes in the order of js/timed.js.
const UI_13 = `gold goldItems bundles bundle colors rLimited passOf leaves limNote diff dEasy dHard dInsane dEasyT dHardT dInsaneT allGoals noReward endless endlessT start best record over timeUp
nLevels nWords nXp nStar1 nStar2 nStar3 nStar4 nObj nPerfect nTime nCombo nStreak nPerf4 nAllobj h11 h12 h13 c14 c15 c16 c17 c18 c19 c20 c21
pwShort pwChange pwOld pwMake pwMany pwShow c22
email emBad emTaken emNew pwSafe chNew`.split(/\s+/);
// Added with friends and the screen size setting.
const UI_16 = `friends fNow fSeen fFind fGot fNone fNoSeen fNoGot fHint fMiss fAdd fYes fNo fOff fOffQ block blockQ unblock blocked fWants fNew fCant fLocal chat chatNone pet pets backs necks
e0 e1 e2 e3 e4 e5 e6 e7 e8 e9 e10 e11 size szSmall szMed szCustom szSmallT szMedT intro h14 h15 c23 c24 c25 c26 c27 c28 fStop pickVer verPlain back c29 c30 tut1 tut2 tut3 tut4 tut5 tut6 tut7 tut8 tut9 tutAgain tutSkip c31 c32`.split(/\s+/);
// Added in 1.7: passes, gifts, guest mode, victory emotes and difficulty. The last lines are titles and items.
const UI_17 = `passes sGen sMove sAcct dEasyT dHardT dInsaneT unHard unInsane unlocked pickIt guest guestT guestGo guestOn guestOff guestBack
gift giftWho giftWrap giftSend giftSent giftNone giftFrom giftOpen giftDup h13 h16 h17
emotes em_cheer em_wave em_clap em_twist em_disco em_moonwalk em_stomp em_robot em_flip em_headspin em_spin em_dab em_floss em_worm
pToys pOcean pBugs pWest pRobots pKnights pGods pNeon pCrystal bu_winter bu_beach bu_sports bu_royal bu_garden bu_music bu_kitchen bu_night bu_viking bu_fire bu_party bu_pets
c33 c34 c35 c36 c37 c38 earnIt turnMe c39 c40 c41 c42 c43 em_bow em_salute em_jacks em_drums em_guitar em_hula em_chicken em_running em_swim em_flex em_kicks em_cartwheel em_handstand em_float em_ballet c44 c45 c46 hintsN hintsAll bu_build bu_doctor bu_detective c47 c48 c49 c50 c51 quiz quizT quizNone quizN quizYou tapPan em_surf em_rain em_fly em_lasso em_magic em_row em_roar em_thunder em_skip em_karate em_lift em_shuffle em_zombie c52 c53 c54 c55`.split(/\s+/);
const TITLES_17 = ['toymaker', 'deepdiver', 'bugwhisperer', 'sheriff', 'inventor', 'roundtable', 'olympian', 'neonrider', 'gemheart'], NAMES_17 = ['beard', 'stache', 'nightcap', 'sunhat', 'hardhat', 'sleepmask', 'apron', 'stetho'];
// The Admin tab, and the page of a banned player.
const UI_19 = `admin adMode adModeT adText adTextT adNone adHold adAdmins adAdd adAddQ adDrop adOwner adBan adUnban adBans adNoBan adLong adEver adUntil adSwap adMore adPrice adReset adOn adOff adOffNow adKeep adQuiz adQuizT adLive adRules banT banE banU banAgain adEdit
edPlayers edOwn edLock edChar edShut edNews edCos edAdd edPass edTake edSteps mainGo mainOn mainOff edGo
chatT msgSay msgSend msgNote msgNew msgNone adChats adNoMsg cMsg`.split(/\s+/);
// Added with the UI mode.
const UI_20 = 'tabUi c58 c59 c60 c61'.split(' ');
// Added with hangman, the automatic dark mode, and the airport and the hotel.
const UI_21 = `dkAuto dkT dkPhone dkOwn hang hangT a_chal a_chalall a_hang a_hangok a_quiz a_quizok a_endless a_night a_early
nStar5 nStar6 nChal nChalall nHang nHangok nQuiz nQuizok nEndless nNight nEarly c62 c63 c64 c65 c66 h4`.split(/\s+/);
// Added with the idle animations.
const UI_22 = `idles idPick idFull idAlways idAlwaysT id_yawn id_itchHead id_itchArm id_phone id_taco id_pet id_soda id_apple id_burrito id_selfie id_chair
id_coffee id_popcorn id_yoyo id_book id_basketball id_umbrella id_spyglass id_bubbles id_juggle id_dumbbell c67 c68 c69 kEmote kIdle`.split(/\s+/);
// Added with the longer quizzes.
const UI_23 = 'qMore c70 c71'.split(' ');
// Added with the reminders to practice.
const UI_24 = 'rmd rmdT rmdPc rmdApp rmdNo rmdAcc rmdWait rmdOn rmdMake rmdMakeT rmdCopy rmdOk c72 rmdAt rmdTest rmdTestT rmdFirst'.split(' ');
// Added with the secret word and the way back in without a password. "pwSafe" replaces the older text, from when nobody could help.
const UI_25 = `pwSafe forgot forgotT askGo askNote sword swordT swordNo swBad askSent askTime askOk askNo askStop askIn askLate askOff pw2 pw2Bad wasYou wasMe wasNot
adAsk adAskNone adYes adNoB adWordOk adWordBad adWordNot adWordNone adAskWho adAskQ adAskAdm adAskWait adAskNew c73
runT runNew runKey runOk runBad runFail runGo swNone c76`.split(/\s+/);
const UI_26 = 'botNote c74'.split(' ');
const UI_27 = 'everyone fOnly myPlace noPlace c75'.split(' ');
// Added with the new taco and apple.
const UI_FX = 'cLook cFood'.split(' ');
// Added with the Level creator.
const UI_LC = `creator lcPic lcChoose lcBack lcConvo lcMany lcExtra lcLetters lcLines lcOften lcMiss lcNew lcMod lcTry lcLang lcSeg lcAdd lcLive lcVoice lcNeed lcEmpty lcWord lcLine lcPict lcWhat lcFrom lcRom lcGaps lcUse lcText lcTextT
lcPlace lcThey lcYou lcWrong lcAuto lcMine lcTheirs lcMore lcDel lcDelT lcHold lcLines2 lcWrong2 lcFull lcGood lcOk lcBad lcThen lcAlso`.split(/\s+/);
// Added with the auto translate button.
const UI_TR = 'lcTr trQ trEmpty trAll trBusy trOk trPart trSrc trKey trNew trPaste trBad trMax trEdit trEditT'.split(' ');
// The characters of levels, see js/npcs.js.
const UI_NPC = 'npcTab npcMale npcFem npcSpec npcSpecT npcName npcVoice npcLook npcNote npcFull npcLast'.split(' ');
// Added with searching and sorting cosmetics, see js/find.js.
const UI_30 = 'cosFind c84 sDef'.split(' ');
// Added with the slang conversations.
const UI_CV = 'convo convoSay convoSend convo2 convo1 convo0 quizMix c80 c81'.split(' ');
// Added with the second round of animations and cosmetics. The names in the middle are items.
const UI_29 = `em_maracas em_kisses em_boxing em_trumpet em_pogo em_skate em_carpet em_trophy em_dj em_fireworks em_sword em_unicycle
id_gum id_icecream id_cube id_knit id_kite id_paint id_fishing id_ukulele id_drone id_flashlight id_egg id_marshmallow`.split(/\s+/), NAMES_29 = 'beret bucket boater cateye flowers bunny turtle hedgehog lei surfboard'.split(' '), UI_29B = ['bu_artist', 'bu_picnic', 'c82', 'c83'];
const UI_18 = 'uiMode uiClassic uiClassicT uiGo uiGoT more me tapStart c56 c57'.split(' ');
const DATA = {};
const UI_28 = ['c77']; // the badge of admins
function L(code, o) {
  const cut = s => s ? s.split(/[\n|]/) : null;
  const u = cut(o.u), ui = {}; if (u) UI_KEYS.forEach((k, i) => ui[k] = u[i]);
  DATA[code] = { w: cut(o.w), r: cut(o.r), p: cut(o.p), pr: cut(o.pr), ui };
}
// The second half of a language file: more app text, item names, titles, and the rare words and long sentences of challenge levels.
function LX(code, o) {
  const cut = s => s ? s.split(/[\n|]/) : null, zip = (keys, l) => Object.fromEntries(keys.map((k, i) => [k, l[i]])), D = DATA[code], add = (k, l) => { if (D[k] && l) D[k] = D[k].concat(l); };
  Object.assign(D.ui, zip(UI_MORE, cut(o.u))); D.names = zip(ITEM_KEYS, cut(o.n)); D.titles = zip(TITLE_KEYS, cut(o.t)); add('w', cut(o.w)); add('r', cut(o.r)); add('p', cut(o.p)); add('pr', cut(o.pr));
}
// Text for 1.3, with the phrases of the conversations.
function LY(code, o) {
  const cut = s => s ? s.split(/[\n|]/) : null, D = DATA[code], u = cut(o.u), k = cut(o.k); UI_13.forEach((x, i) => D.ui[x] = u[i]); D.themes = Object.fromEntries(Object.keys(TIMED).map((x, i) => [x, k[i]]));
  D.p = D.p.concat(cut(o.p)); if (D.pr && o.pr) D.pr = D.pr.concat(cut(o.pr));
}
// Text for friends and the screen size setting.
function LF(code, u) { u = u.trim().split(/[\n|]/); UI_16.forEach((x, i) => DATA[code].ui[x] = u[i]); }
function LI(code, u) { u = u.trim().split(/[\n|]/); UI_19.forEach((x, i) => DATA[code].ui[x] = u[i]); }
function LG(code, u) {
  u = u.trim().split(/[\n|]/); const D = DATA[code], put = (keys, o) => keys.forEach(k => o[k] = u.shift()); put(UI_17, D.ui); put(TITLES_17, D.titles); put(NAMES_17, D.names);
}
function LK(code, u) { u = u.split('|'); UI_20.forEach((x, i) => DATA[code].ui[x] = u[i]); }
// This one also brings words and phrases for the airport and the hotel, also for versions with a full list of their own (alt).
function LM(code, o) {
  const D = DATA[code], more = (to, from) => { for (const k of ['w', 'r', 'p', 'pr']) if (to[k] && from[k]) to[k] = to[k].concat(from[k].split('|')); };
  if (o.u) { const u = o.u.split('|'); UI_21.forEach((x, i) => D.ui[x] = u[i]); } more(D, o); for (const v in o.alt) more(D.alt[v], o.alt[v]);
}
function LN(code, u) { u = u.split('|'); UI_22.forEach((x, i) => DATA[code].ui[x] = u[i]); }
function LO(code, u) { u = u.split('|'); UI_23.forEach((x, i) => DATA[code].ui[x] = u[i]); }
// The third part, the reminders themselves, is only read by reminders/send.js: first the ones for any day, then as many for players who were away for days.
function LP(code, u) { u = u.split('|'); UI_24.forEach((x, i) => DATA[code].ui[x] = u[i]); }
function LT(code, u) { u = u.split('|'); UI_28.forEach((x, i) => DATA[code].ui[x] = u[i]); }
function LU(code, u) { u = u.split('|'); const D = DATA[code], put = (keys, o) => keys.forEach(k => o[k] = u.shift()); put(UI_29, D.ui); put(NAMES_29, D.names); put(UI_29B, D.ui); }
function LQ(code, u) { u = u.split('|'); UI_25.forEach((x, i) => DATA[code].ui[x] = u[i]); }
function LR(code, u) { u = u.split('|'); UI_26.forEach((x, i) => DATA[code].ui[x] = u[i]); }
function LS(code, u) { u = u.split('|'); UI_27.forEach((x, i) => DATA[code].ui[x] = u[i]); }
function LFX(code, u) { u = u.split('|'); UI_FX.forEach((x, i) => DATA[code].ui[x] = u[i]); }
function LC(code, u) { u = u.split('|'); UI_LC.forEach((x, i) => DATA[code].ui[x] = u[i]); }
function LSF(code, u) { u = u.split('|'); UI_30.forEach((x, i) => DATA[code].ui[x] = u[i]); }
function LNPC(code, u) { u = u.split('|'); UI_NPC.forEach((x, i) => DATA[code].ui[x] = u[i]); }
function LZ(code, u) { u = u.split('|'); UI_TR.forEach((x, i) => DATA[code].ui[x] = u[i]); }
// Slang conversations (js/convo.js), in the order of CONVOS. Every line is a turn: the question, then a good, a so-so and a bad reply, then what the other one
// answers to each. The last line is for sentences that make no sense. In languages without spaces, the replies still have them between the words.
// Versions have either all of it, or lines like "friend.0.ask text" for what is different.
function LV(code, u, text, alt) {
  const D = DATA[code], P = ['ask', 'good', 'ok', 'bad', 'goodA', 'okA', 'badA'], cv = s => {
    const o = {}, l = s.split('\n'); if (/^\w+(\.\d\.\w+)? /.test(l[0]) && !l[0].includes('|')) { for (const x of l) { const i = x.indexOf(' '); o[x.slice(0, i)] = x.slice(i + 1); } return o; }
    for (const c of LV.ORDER) for (let i = 0; i < 4; i++) l.shift().split('|').forEach((x, j) => o[`${c}.${i}.${P[j]}`] = x); [o.huh1, o.huh2] = l[0].split('|'); return o;
  };
  if (u) { u = u.split('|'); UI_CV.forEach((x, i) => D.ui[x] = u[i]); } D.cv = cv(text); for (const v in alt) ((D.alt ||= {})[v] ||= {}).cv = cv(alt[v]);
}
LV.ORDER = ['friend', 'food', 'trip', 'hotel', 'beach', 'party'];
function LH(code, u) { u = u.split('|'); UI_18.forEach((x, i) => DATA[code].ui[x] = u[i]); }
// Every word and phrase as another version of the language has it, see js/versions.js.
function ALT(code, id, o) { (DATA[code].alt ||= {})[id] = Object.fromEntries(Object.entries(o).map(([k, s]) => [k, s.split('|')])); }
const loading = {};
function loadLang(code) {
  if (DATA[code]) return Promise.resolve(DATA[code]);
  return loading[code] ||= new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = `lang/${code}.js`;
    s.onload = () => { Live.words(code); ok(DATA[code]); }; s.onerror = () => { delete loading[code]; s.remove(); no(new Error('language')); };
    document.head.append(s);
  });
}
let guestLang = (() => {
  for (const l of navigator.languages || []) { const c = l.toLowerCase() === 'ar-eg' ? 'arz' : l.split('-')[0]; if (APP_LANGS.includes(c)) return c; if (c === 'tl') return 'fil'; if (c === 'iw') return 'he'; }
  return 'en';
})();
const uiLang = () => S ? S.lang : guestLang;
function t(k, v) {
  const s = (DATA[uiLang()] || DATA.en).ui[k] ?? DATA.en.ui[k] ?? k;
  return v ? s.replace(/\{(\w)\}/g, (m, x) => v[x] ?? m) : s;
}
function applyDir() {
  const rtl = !!LANGS[uiLang()].rtl;
  document.documentElement.lang = uiLang();
  $$('[data-ui]').forEach(e => e.dir = rtl ? 'rtl' : 'ltr');
}

/* ---------- Player save (one per account) ---------- */
let S = null;
const newId = () => [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(36).padStart(2, '0')).join('');
const newPlayer = (name, tag, lang, av) => ({
  v: 4, v17: 1, v18: 1, v26: 1, v27: 1, pid: newId(), name, tag, lang, av, xp: 0, won: {}, rare: {}, fresh: {}, hide: {}, chal: null, coins: 0, owned: {}, pass: 'learner', passes: { learner: { xp: 0, got: {} } },
  prog: {}, learn: null, ver: {}, ach: {}, streak: { d: '', n: 0 }, up: Date.now(),
  st: { levels: 0, star: [0, 0, 0, 0, 0, 0], conts: {}, obj: 0, perfect: 0, perf4: 0, time: 0, combo: 0, allobj: 0, meet: {}, buy: 0, coins: 0, passes: 1, pets: 0, ufo: 0, char: 0, talk: 0, best: 0 },
  set: { dark: false, anim: !matchMedia('(prefers-reduced-motion: reduce)').matches, sound: true, skip: true, intro: true, pan: false }, v20: 1,
});
// Bring a save from an earlier version up to date.
function upgrade(p) {
  if (p) { p.set.intro ??= true; p.ver ||= {}; if (p.av.back == null) { const x = p.av.extra; p.av.back = p.av.neck = p.av.extra = ''; if (x) p.av[slotOf(x)] = x; } } // pets, back bling and neckwear shared one place before
  if (p && p.v >= 4 && p.av.look == null) { // some masks became whole faces, and ordinary passes got faces too: hand them over where the step was already claimed
    for (const id in p.owned) if (faceId(id) !== id) { p.owned[faceId(id)] = p.owned[id]; delete p.owned[id]; }
    p.av.look = ''; if (faceId(p.av.glasses) !== p.av.glasses) { p.av.look = faceId(p.av.glasses); p.av.glasses = ''; }
    for (const id in p.passes) for (const i in p.passes[id].got) { const r = PASS[id].rewards[i]; if (r && r.item && r.item.startsWith('look')) p.owned[r.item] ||= Date.now(); }
  }
  if (p && !p.v17) v17(p);
  if (p && !p.v18) v18(p);
  if (p && p.v >= 4 && !p.v20) v20(p);
  if (p && !p.v25) v25(p);
  if (p && !p.v26) v26(p);
  if (p && !p.v27) v27(p);
  if (!p || p.v >= 4) return p;
  if (p.v < 3) toV3(p);
  // Clothes could be any color before; the ones being worn stay unlocked.
  p.v = 4; p.v20 = 1; p.set.level = 'easy'; for (const k of TINT) if (!FREE_IDS.has(p.av[k])) p.owned[p.av[k]] ||= Date.now();
  for (const s of [p.st, ...Object.values(p.prog).map(x => x.s).filter(Boolean)]) while (s.star.length < 6) s.star.push(0);
  return p;
}
// 1.7: passes got their own props and dances, so hand over the new item for every step that was already claimed; the old ones stay. Beards became face accessories.
function v17(p) {
  p.v17 = 1; p.av.emote ||= STARTER.emote[0]; for (const id in p.passes) for (const i in p.passes[id].got) { const r = PASS[id]?.rewards[i]; if (r?.item && !FREE_IDS.has(r.item)) p.owned[r.item] ||= Date.now(); }
  p.un ||= {}; if (p.st.star[3]) p.un.hard = 1; if (p.st.star[4]) p.un.hard = p.un.insane = 1; if (p.set.level !== 'easy' && !p.un[p.set.level]) p.set.level = 'easy';
  if (!p.av.look && p.av.face > 6 && !p.av.glasses) p.av.glasses = 'glasses:beard:plain:53301c:ffffff';
}
// Harder and Insane are opened in every language separately. They stay open in the languages they were opened in.
// Four passes got an idle animation: whoever already claimed that step gets it, too.
function v25(p) { p.v25 = 1; for (const id in PASS_IDLES) PASS[id].rewards.forEach((r, i) => { if (r.item?.startsWith('idle') && p.passes?.[id]?.got[i]) p.owned[r.item] ||= Date.now(); }); }
// Taco, soda and burrito moved to the shop. Whoever had one of them on, picked or from the start, keeps it.
function v26(p) {
  p.v26 = 1; p.owned ||= {}; p.av.idles ||= [p.av.extra ? 'pet' : 'yawn', 'phone', 'taco', 'soda', 'selfie', 'chair', ...(p.av.extra ? [] : ['pet'])]; // petting only happens with a pet
  for (const k of ['taco', 'soda', 'burrito']) if (p.av.idles.includes(k)) p.owned[idleId(k)] ||= Date.now();
}
// Every pass got a new prop, and some a new animation. Whoever already claimed that step gets it, too; what was there before stays theirs.
function v27(p) {
  p.v27 = 1; p.owned ||= {}; const fresh = new Set([...Object.values(PASS_IDLES).map(idleId), ...Object.values(PASS_ENCORE).map(emoteId)]);
  for (const id in PASS_MORE) PASS[id].rewards.forEach((r, i) => { if (r.item && p.passes?.[id]?.got[i] && (fresh.has(r.item) || cut(r.item).s === PASS_MORE[id])) p.owned[r.item] ||= Date.now(); });
}
function v20(p) {
  p.v20 = 1; const had = p.un || {}, star = l => p.prog[l].s?.star || [], all = Object.keys(p.prog); let any = false;
  for (const l of all) { const u = {}; if (star(l)[3] || star(l)[4]) u.hard = 1; if (star(l)[4]) u.insane = 1; if (u.hard) { p.prog[l].un = u; any = true; } }
  if (!any && had.hard && all.length) p.prog[p.prog[p.learn?.lang] ? p.learn.lang : all.sort((a, b) => p.prog[b].n - p.prog[a].n)[0]].un = { ...had }; // no language was counted back then
  for (const l of all) if (p.prog[l].un?.[p.set.level]) p.prog[l].lv = p.set.level; delete p.un; delete p.set.level;
}
// Badges, rain and lightning are gone. A badge someone owned becomes another item with the same emblem.
function v18(p) {
  p.v18 = 1; delete p.av.badge; delete p.set.rain; delete p.set.boltDark; delete p.st.bolt; delete p.ach.a_bolt1; p.st.ufo ||= 0;
  for (const k of Object.keys(p.rare)) if (k.startsWith('badge:')) { p.rare[unbadge(k)] ||= p.rare[k]; delete p.rare[k]; }
  for (const id of Object.keys(p.owned)) if (id.startsWith('badge:')) { const n = unbadge(id); if (p.owned[n]) p.coins += 10; else p.owned[n] = p.owned[id]; delete p.owned[id]; } // the same thing twice turns into coins, as with gifts
}
function toV3(p) {
  if (p.v < 2) { p.set.dark = false; delete p.set.boltLight; } // light mode became the default
  p.v = 3; p.pid = newId(); p.won = {}; p.rare = {}; p.fresh = {}; p.hide = {}; p.chal = null; p.set.skip = true; p.av.title ||= STARTER.title[0];
  // Pass rewards changed, so hand over the new item for every step that was already claimed.
  for (const id in p.passes) for (const i in p.passes[id].got) { const r = PASS[id].rewards[i]; if (r && r.item) p.owned[r.item] ||= Date.now(); }
  // XP and coins are now also counted per language. Earlier ones go to the languages by levels played.
  const all = Object.values(p.prog).reduce((n, x) => n + x.n, 0) || 1; for (const x of Object.values(p.prog)) { x.xp ||= Math.round(p.xp * x.n / all); x.c ||= Math.round(p.st.coins * x.n / all); }
  // Achievements are now per language. What was earned before belongs to the language played most.
  const top = Object.values(p.prog).sort((a, b) => b.n - a.n)[0], old = p.ach; p.ach = {}; for (const x of Object.values(p.prog)) { x.x = {}; x.s = newCount(); x.ach = {}; }
  for (const a of ACH) if (old[a.id]) { if (a.g === 'other') p.ach[a.id] = old[a.id]; else if (top) top.ach[a.id] = old[a.id]; }
  if (top) { for (const k of ['star', 'obj', 'perfect', 'perf4', 'time', 'combo', 'allobj', 'best']) top.s[k] = p.st[k]; top.s.streak = { day: p.streak.day || 0, n: p.streak.n }; }
}
const animOn = () => S ? S.set.anim : !matchMedia('(prefers-reduced-motion: reduce)').matches;
// Names can be shared: the four digits tell players apart, like Dawson #5826.
const fullName = p => p.name + '#' + p.tag;
// A short code for a text, the same on every device (cyrb53).
function codeOf(s) {
  let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
const acctKey = n => 'jargon:save:' + n.toLowerCase();
function freeTag(name) { const used = new Set(localNames().map(n => n.toLowerCase())); let g; do g = String(rnd(10000)).padStart(4, '0'); while (used.has((name + '#' + g).toLowerCase())); return g; }
const localNames = () => { try { return Object.keys(localStorage).filter(k => k.startsWith('jargon:save:')).map(k => store.get(k)).filter(p => p && p.name).map(fullName); } catch { return []; } };
let saveTimer = 0;
function save() {
  if (!S || S.guest) return; // a guest is never stored
  S.up = Date.now(); Cloud.stored();
  if (Cloud.on && S.uid) { clearTimeout(saveTimer); saveTimer = setTimeout(() => Cloud.push().catch(() => { }), 2500); }
}

/* ---------- Cloud accounts: Firebase over plain HTTPS, no SDK ----------
   Players sign in with an email and a password; Firebase allows one account per email. The password is never kept
   on the device, and the email is only kept here, in Firebase's own list of accounts and next to the secret word (js/rescue.js), never in a save.
   Names are shared, so each name with its number is reserved in the "names" collection. */
const Cloud = {
  cfg: window.JARGON_FIREBASE,
  get on() { return !!(this.cfg && this.cfg.apiKey && this.cfg.projectId); },
  tok: null,
  get email() { return (this.tok ||= store.get('jargon:tok'))?.email || ''; },
  // Whose save this is: the account that is signed in, or the shared one while an admin plays as it.
  get me() { return Players.main ? MAIN.uid : this.tok?.uid; },
  auth(path) { return `${this.cfg.authHost || 'https:/'}/identitytoolkit.googleapis.com/v1/accounts:${path}?key=${this.cfg.apiKey}`; },
  docs() { return `${this.cfg.dbHost || 'https://firestore.googleapis.com'}/v1/projects/${this.cfg.projectId}/databases/(default)/documents`; },
  async post(url, body, form) {
    let r; try { r = await fetch(url, { method: 'POST', headers: { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' }, body: form ? new URLSearchParams(body) : JSON.stringify(body) }); } catch { throw new Error('NET'); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && j.error.message || 'NET').split(' ')[0]);
    return j;
  },
  keep(j) { this.tok = { email: j.email || this.email, id: j.idToken || j.id_token, ref: j.refreshToken || j.refresh_token, uid: j.localId || j.user_id, exp: Date.now() + (+(j.expiresIn || j.expires_in) - 120) * 1000 }; store.set('jargon:tok', this.tok); },
  async create(email, pw) { this.keep(await this.post(this.auth('signUp'), { email, password: pw, returnSecureToken: true })); return this.tok.uid; },
  async signIn(email, pw) { this.keep(await this.post(this.auth('signInWithPassword'), { email, password: pw, returnSecureToken: true })); return this.tok.uid; },
  // Reserves a name with its number. Keeps the wanted number if it is free, otherwise draws another.
  // The id only allows small letters, numbers and _, so any other name gets a short code made from its letters.
  nameDoc(name, tag) { const n = name.normalize('NFC').toLowerCase(); return `/names/${/^[a-z0-9_]{3,16}$/.test(n) ? n : 'x_' + codeOf(n)}.${tag}`; },
  async claim(name, tag, uid) {
    await this.token(); uid ||= this.me;
    for (let i = 0; i < 8; i++) {
      const at = this.nameDoc(name, tag);
      try { await this.call('PATCH', { fields: { uid: { stringValue: uid } } }, false, at + '?currentDocument.exists=false'); return tag; }
      catch (e) { if (!/^HTTP4/.test(e.message)) throw e; const d = await this.call('GET', null, false, at); if (!d) throw e; if (d.fields.uid.stringValue === uid) return tag; tag = freeTag(name); }
    }
    throw new Error('NET');
  },
  async token() {
    this.tok ||= store.get('jargon:tok');
    if (!this.tok) throw new Error('NOAUTH');
    if (Date.now() > this.tok.exp) this.keep(await this.post(`${this.cfg.authHost || 'https:/'}/securetoken.googleapis.com/v1/token?key=${this.cfg.apiKey}`, { grant_type: 'refresh_token', refresh_token: this.tok.ref }, true));
    return this.tok.id;
  },
  async call(method, body, keepalive, path = `/players/${this.me || ''}`) {
    const id = await this.token(); let r; if (path === '/players/') path += this.me;
    try { r = await fetch(this.docs() + path, { method, keepalive, headers: { Authorization: 'Bearer ' + id, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) }); } catch { throw new Error('NET'); }
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('HTTP' + r.status);
    return r.json();
  },
  async mine() { await this.token(); if (this.me !== S.uid) throw new Error('NOAUTH'); }, // never mix up two players' saves
  // The save online, and the last things admins changed in it, see js/players.js.
  async look() { const f = (await this.call('GET'))?.fields; return f?.save ? { far: JSON.parse(f.save.stringValue), ops: JSON.parse(f.ops?.stringValue || '[]') } : null; },
  async pull() { return (await this.look())?.far || null; },
  sheet: p => ({ save: { stringValue: JSON.stringify(p) }, name: { stringValue: fullName(p) }, rev: { integerValue: String(p.rev || 0) }, lock: { stringValue: Object.keys(p.lock || {}).sort().join() } }),
  // Keeps the save on this device, also after its name changed. The shared account is never kept here.
  stored(old) { if (Players.main) return; const k = acctKey(fullName(S)); if (old && old !== k) { store.del(old); store.set('jargon:cur', fullName(S)); } store.set(k, S); },
  async push(leaving) {
    clearTimeout(saveTimer); if (!S || !S.uid) return;
    await this.mine(); if (!leaving) await this.ownName();
    const send = () => { const fields = this.sheet(S); return this.call('PATCH', { fields }, leaving && fields.save.stringValue.length < 50000, `/players/${S.uid}?${Object.keys(fields).map(k => 'updateMask.fieldPaths=' + k).join('&')}`); };
    try { await send(); } catch (e) { if (leaving || e.message !== 'HTTP403' || !await this.caught()) throw e; await send(); }
    await this.publish().catch(() => { }); // the public part, for the leaderboards
    S.synced = S.up; this.stored();
  },
  // A save is refused while an admin's change is not on this device yet. True when that was it, and it is here now.
  async caught() { const who = S, x = await this.look(); return S === who && !!x && (x.far.rev || 0) > (S.rev || 0) && Players.merge(x.far, x.ops); },
  // A device that was away can still hold a name that was changed elsewhere, and that someone else may have by now.
  async ownName() {
    const who = S, d = await this.call('GET', null, false, this.nameDoc(S.name, S.tag)); if (d && d.fields.uid.stringValue === S.uid) return;
    const far = await this.pull(), old = acctKey(fullName(who)); if (S !== who) return;
    if (far && fullName(far).toLowerCase() !== fullName(who).toLowerCase()) { who.name = far.name; who.tag = far.tag; } else who.tag = await this.claim(who.name, who.tag);
    this.stored(old);
  },
  // Take whichever copy is newer: this device's unsent changes, or the one another device saved.
  async sync() {
    const who = S; await this.mine(); const x = await this.look(), far = x?.far, news = !!far && (far.rev || 0) > (S.rev || 0);
    if (S !== who) return false;
    if (news && far.up <= S.up && Players.merge(far, x.ops)) { if (S.up > far.up) await this.push(); return true; }
    if (far && (news || far.up > S.up)) { const old = acctKey(fullName(S)); S = { ...far, uid: S.uid, synced: far.up }; this.stored(old); return true; }
    const was = fullName(S); if (!far || S.up > far.up) await this.push();
    return S === who && fullName(S) !== was;
  },
  async remove(pw) {
    clearTimeout(saveTimer); await this.signIn(this.email, pw); await this.mine();
    await Social.wipe(); await Remind.wipe(); await this.call('DELETE', null, false, this.nameDoc(S.name, S.tag)).catch(e => { if (e.message !== 'HTTP403') throw e; }); // 403: not this player's name
    await this.call('DELETE', null, false, '/secrets/' + S.uid).catch(e => { if (e.message !== 'HTTP403') throw e; }); // 403: the newest rules are not published yet
    for (const at of ['/board/' + S.uid, '/players/' + S.uid]) await this.call('DELETE', null, false, at);
    await this.post(this.auth('delete'), { idToken: this.tok.id }); this.forget();
  },
  // What other players may see: name, character and scores. One number field per leaderboard, so Firestore can sort by it.
  async publish() {
    await this.call('PATCH', { fields: this.card(S) }, false, '/board/' + S.uid);
  },
  card(p) {
    const me = publicSelf(p), n = {}; for (const [l, x] of Object.entries({ all: me.all, ...me.langs })) for (const k of BOARDS) n[`${l}_${k}`] = { integerValue: String(x[k] || 0) };
    return { me: { stringValue: JSON.stringify(me) }, ...n };
  },
  // Players from a leaderboard, the best first or the lowest first.
  async listed(f, op, n, direction, limit) {
    const r = await this.call('POST', { structuredQuery: { from: [{ collectionId: 'board' }], where: this.score(f, op, n), orderBy: [{ field: { fieldPath: f }, direction }], limit } }, false, ':runQuery');
    return r.filter(x => x.document).map(x => { try { return { ...JSON.parse(x.document.fields.me.stringValue), uid: x.document.name.split('/').pop() }; } catch { return null; } });
  },
  score: (f, op, n) => ({ fieldFilter: { field: { fieldPath: f }, op, value: { integerValue: String(n) } } }),
  TOP: 50,
  top(lang, by) { return this.listed(`${lang}_${by}`, 'GREATER_THAN', 0, 'DESCENDING', this.TOP); },
  // For a player who is not among the best: how many have more than n, and a few players right above and below.
  async near(lang, by, n) {
    const f = `${lang}_${by}`, [c, up, down] = await Promise.all([
      this.call('POST', { structuredAggregationQuery: { structuredQuery: { from: [{ collectionId: 'board' }], where: this.score(f, 'GREATER_THAN', n) }, aggregations: [{ alias: 'n', count: {} }] } }, false, ':runAggregationQuery'),
      this.listed(f, 'GREATER_THAN', n, 'ASCENDING', 3), this.listed(f, 'LESS_THAN_OR_EQUAL', n, 'DESCENDING', 4)]);
    return { above: Number(c.find(x => x.result).result.aggregateFields.n.integerValue), l: [...up, ...down] };
  },
  async rename(name) {
    const who = S, old = this.nameDoc(S.name, S.tag); await this.mine();
    if (name.toLowerCase() !== S.name.toLowerCase()) { who.tag = await this.claim(name, S.tag); who.name = name; const up = who.up; who.up = Date.now(); try { await this.push(); } catch { who.up = up; return; } await this.call('DELETE', null, false, old).catch(() => { }); }
    who.name = name;
  },
  // Firebase signs every other device out when a password changes.
  async password(old, pw) { await this.signIn(this.email, old); this.keep(await this.post(this.auth('update'), { idToken: this.tok.id, password: pw, returnSecureToken: true })); },
  // Signs the current player in again, after the password was changed on another device.
  async again(email, pw) {
    const was = this.tok; await this.signIn(email, pw); if (this.me === S.uid) return;
    this.tok = was; was ? store.set('jargon:tok', was) : store.del('jargon:tok'); throw new Error('BAD');
  },
  forget() { this.tok = null; store.del('jargon:tok'); },
};
// True when this device has to sign in again, because the password was changed or the account was deleted elsewhere.
const signedOut = e => /^(TOKEN_EXPIRED|USER_NOT_FOUND|USER_DISABLED|INVALID_REFRESH_TOKEN|INVALID_ID_TOKEN|NOAUTH|HTTP401)$/.test(e.message);
// The text to show for an error from the account server.
const authErr = e => /^(INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND|USER_DISABLED|BAD)$/.test(e.message) ? 'pwBad' : /^(INVALID_EMAIL|MISSING_EMAIL)$/.test(e.message) ? 'emBad' : e.message === 'EMAIL_EXISTS' ? 'emTaken' : /^(WEAK_PASSWORD|PASSWORD_DOES_NOT_MEET)/.test(e.message) ? 'pwShort' : /^TOO_MANY/.test(e.message) ? 'pwMany' : 'netErr';
const cleanMail = v => v.trim().toLowerCase(), mailProblem = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanMail(v)) ? null : 'emBad';
const cleanPw = v => v.normalize('NFC'); // the same letters, however a keyboard types their accents
const pwProblem = v => [...cleanPw(v)].length < 8 ? 'pwShort' : null;

/* ---------- Username rules ---------- */
const NAME_MIN = 3, NAME_MAX = 24;
// A name without what can't be seen: hidden characters, blank letters, extra spaces and piles of accents.
const cleanName = v => [...String(v).normalize('NFC').replace(/[\u115f\u1160\u2800\u3164\uffa0]/g, ' ').replace(/(?![\u200c\u200d\s])\p{C}/gu, '').replace(/(\p{M}{4})\p{M}+/gu, '$1').replace(/\s+/g, ' ').trim()].slice(0, NAME_MAX).join('').trim();
// Any letters, signs and spaces are fine, as long as there are 3 of them and none of it is a swear word.
const nameProblem = n => [...cleanName(n).replace(/[\u200c\u200d]/g, '')].length < NAME_MIN ? 'uShort' : rude(n) ? 'uBad' : null;
// "Name#1234" in its two parts. The name may have a # of its own.
const cutName = v => { const s = String(v || '?#'), i = s.lastIndexOf('#'); return i < 0 ? [s, ''] : [s.slice(0, i), s.slice(i + 1)]; };
// A name as others see it: anything rude in it is replaced with $.
function maskName(n) {
  n = cleanName(n); if (!rude(n)) return n;
  const m = n.replace(/[\p{L}\p{M}\p{N}]+/gu, w => swear(w) ? '$'.repeat([...w].length) : w); return m === n || rude(m) ? '$'.repeat([...n].length) : m;
}
const LEET = { 0: 'o', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g' };
// Ordinary words and names that have a swear word inside.
const OKAY = /scunthorpe|shit(?=a(?!ss)|o)|ashit|harshit|bh(?:oo|u)shit|yoshit|snigger|niggl|niggel|niggard|poorni|poorness|rapp|dildora/g;
// Letters without their accents and fancy shapes, in small letters.
const plain = w => w.normalize('NFKD').replace(/[\u0300-\u036f\u0591-\u05c7\u0640\u064b-\u0652]/g, '').toLowerCase().normalize('NFC').replace(/ς/g, 'σ');
// Whether one word is a swear word, also with numbers for letters or letters repeated.
function swear(w) {
  w = plain(w).replace(OKAY, '-');
  const read = one => w.replace(/\d/g, d => d === '1' ? one : LEET[d] || ''), un = read('i'), forms = new Set();
  for (const f of [w, un, read('l'), w.replace(/\d/g, '')]) { forms.add(f); forms.add(f.replace(/(.)\1+/gu, '$1')); forms.add(f.replace(/(.)\1{2,}/gu, '$1$1')); }
  for (const f of forms) if (BLOCK.exact.has(f) || BLOCK.inside.some(b => f.includes(b))) return true; return false;
}
// A message as the other player sees it: swear words are replaced with stars.
const cleanText = s => s.replace(/[\p{L}\p{M}\p{N}]+/gu, w => /\p{L}/u.test(w) && swear(w) ? '*'.repeat([...w].length) : w);
// Whether there is a swear word in a name or in a few words.
function rude(n) {
  const s = String(n).normalize('NFKC').replace(/[\u200c\u200d]/g, ''), cut = v => v.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
  // Signs that stand for letters count as those letters, and so do capitals that start a new word.
  const signs = s.replace(/[@$!|](?=[\p{L}@$!|])|(?<=\p{L})[@$!|](?=.*\p{L})/gu, c => ({ '@': 'a', $: 's', '!': 'i', '|': 'i' })[c]);
  for (const v of new Set([s, signs])) {
    const bits = cut(v), short = v => [...v].length < 3; if (bits.length > 1 && bits.every(short) && swear(bits.join(''))) return true; // letters spaced out are read as one word
    for (const b of bits) if (/\p{L}|\d{3}/u.test(b) && (swear(b) || b.split(/(?<=\p{Ll})(?=\p{Lu})/u).some((x, _, l) => l.length > 1 && swear(x)))) return true;
  }
  return false;
}

/* ---------- What other players see ---------- */
const BOARDS = ['words', 'levels', 'coins', 'endless'];
const publicSelf = p => {
  const langs = {}; for (const [l, x] of Object.entries(p.prog)) if (x.n) langs[l] = { words: Object.keys(x.w).length, levels: x.n, coins: x.c || 0, endless: x.s?.endless || 0, ach: Object.keys(x.ach || {}) };
  // What came out of passes is sent as one number per four steps; the rest item by item.
  const got = {}, sent = new Set(); for (const id in p.passes) { const P = PASS[id], g = p.passes[id].got; if (!P || !Object.keys(g).length) continue; let s = ''; for (let i = 0; i < P.rewards.length; i += 4) { let n = 0; for (let j = 0; j < 4; j++) { const it = P.rewards[i + j]?.item; if (g[i + j] && it && p.owned[it]) { n |= 1 << j; sent.add(it); } } s += n.toString(16); } got[id] = s; }
  return { id: p.pid, name: p.name, tag: p.tag, av: p.av, all: { words: Object.values(langs).reduce((n, x) => n + x.words, 0), levels: p.st.levels, coins: p.st.coins, endless: Object.values(langs).reduce((n, x) => Math.max(n, x.endless), 0), xp: p.xp }, streak: p.st.best, langs, ach: Object.keys(p.ach), own: Object.keys(p.owned).filter(i => !sent.has(i)).sort((a, b) => p.owned[b] - p.owned[a]).slice(0, 800), got, count: Object.keys(p.owned).length };
};
// Whether something is the id of an item that exists, of kind k if that is given.
const itemOk = (v, k) => typeof v === 'string' && /^[a-z]+:[a-z0-9-]+:[a-z]+:[0-9a-f]{6}:[0-9a-f]{6}$/i.test(v) && (!v.startsWith('emote:') || EMOTE_NAMES.includes(cut(v).s)) && (!v.startsWith('idle:') || IDLE_NAMES.includes(cut(v).s)) && (!/:p-/.test(v) || !!propOf(cut(v).s) && propKind(cut(v).s) === cut(v).k) && (!k || v.startsWith(k + ':')) && (!/:[tbn]-/.test(v) || themeOf(cut(v).s)) && (!v.startsWith('look:') || WHOLE[cut(v).s]);
// Boards hold what other people's devices sent, so everything is checked before it is drawn.
function cleanPublic(x, uid = x && x.uid) {
  if (!x || typeof x !== 'object' || !/^\w{4,32}$/.test(x.id)) return null; const num = v => Math.max(0, Math.min(1e9, Math.floor(Number(v)) || 0)), item = (v, k) => itemOk(v, k) ? v : '';
  const a = x.av || {}, d = DEFAULT_AV(), known = l => { const has = new Set(Array.isArray(l) ? l : []); return ACH.filter(q => has.has(q.id)).map(q => q.id); }, row = v => Object.fromEntries([...BOARDS, 'xp'].map(k => [k, num(v && v[k])])), av = { skin: Math.min(SKINS.length - 1, num(a.skin)), face: Math.min(FACES - 1, num(a.face)), hair: Math.min(HAIR_STYLES - 1, num(a.hair)), hairC: /^[0-9a-f]{6}$/i.test(a.hairC) ? a.hairC : num(a.hairC) % HAIRS.length };
  for (const k of ['shirt', 'pants', 'shoes', 'scene', 'title', 'emote']) av[k] = item(a[k], k) || d[k]; for (const k of ['glasses', 'hat', 'look']) av[k] = item(k === 'look' && !a.look ? faceId(a.glasses) : faceId(a[k]), k); av.extra = av.back = av.neck = ''; for (const k of ['extra', 'back', 'neck']) { const x = item(a[k], 'extra'); if (x) av[slotOf(x)] = x; } if (!(cut(av.title).s in DATA.en.titles) && !themeOf(cut(av.title).s)) av.title = d.title;
  const won = Object.entries(x.got || {}).flatMap(([id, s]) => PASS[id] ? PASS[id].rewards.filter((r, i) => r.item && parseInt(String(s)[i >> 2], 16) >> i % 4 & 1).map(r => r.item) : []);
  const langs = {}; for (const l in x.langs || {}) if (LANGS[l]) langs[l] = { ...row(x.langs[l]), ach: known(x.langs[l]?.ach) };
  return { id: x.id, uid: /^\w{4,128}$/.test(uid) ? uid : '', name: maskName(x.name), tag: String(x.tag).replace(/\D/g, '').slice(0, 4), av, all: row(x.all), streak: num(x.streak), langs, ach: known(x.ach), own: [...new Set([...(Array.isArray(x.own) ? x.own : []).slice(0, 800).map(v => item(faceId(unbadge(v)))).filter(Boolean), ...won])], count: num(x.count) };
}

/* ---------- Sound: every effect is made in code, so there are no audio files ---------- */
const Sound = {
  ctx: null,
  start() { this.ctx ||= Start.ctx; if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { } } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => { }); },
  get ok() { return this.ctx && (!S || S.set.sound); },
  note(f, at, len, type = 'sine', vol = .15, to) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), n = c.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + len);
    g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(vol, n + .008); g.gain.exponentialRampToValueAtTime(.0008, n + len);
    o.connect(g).connect(c.destination); o.start(n); o.stop(n + len + .02);
  },
  noise(at, len, from, to, vol = .2, q = 1) {
    const c = this.ctx, b = c.createBuffer(1, c.sampleRate * len, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), n = c.currentTime + at; s.buffer = b; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(from, n); f.frequency.exponentialRampToValueAtTime(to, n + len);
    g.gain.setValueAtTime(.001, n); g.gain.linearRampToValueAtTime(vol, n + len * .3); g.gain.exponentialRampToValueAtTime(.0008, n + len);
    s.connect(f).connect(g).connect(c.destination); s.start(n);
  },
  play(k, v = 0) {
    if (!this.ok) return;
    const n = this.note.bind(this);
    ({
      tap: () => n(520, 0, .07, 'triangle', .12, 700), pop: () => n(300, 0, .12, 'sine', .2, 760), tile: () => n(640 + v * 30, 0, .06, 'triangle', .1),
      off: () => n(500, 0, .09, 'triangle', .1, 320), whoosh: () => this.noise(0, .7, 300, 1800, .16), down: () => this.noise(0, .6, 1600, 260, .14),
      pin: () => { n(900, 0, .16, 'sine', .14, 260); n(180, .14, .12, 'sine', .25, 90); },
      chalk: () => { for (let i = 0; i < 4; i++) this.noise(.12 + i * .27, .2, 2600 + i % 2 * 900, 3800, .1, 4); }, right: () => { n(660, 0, .12, 'triangle', .16); n(990, .1, .22, 'triangle', .16); }, wrong: () => { n(240, 0, .16, 'square', .06, 180); n(170, .14, .24, 'square', .06, 120); },
      coin: () => { n(988, 0, .08, 'square', .06); n(1319, .07, .3, 'square', .06); }, claim: () => [523, 659, 784, 1047].forEach((f, i) => n(f, i * .07, .18, 'triangle', .14)),
      win: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => n(f, i * .12, .26, 'triangle', .16)), star: () => n(1200, 0, .3, 'sine', .1, 1900),
      talk: () => n(260 + v * 40 + rnd(120), 0, .06, 'triangle', .07), splash: () => this.noise(0, .3, 1400, 400, .14, .7),
      alarm: () => { n(330, 0, .2, 'square', .06, 220); n(330, .22, .3, 'square', .06, 180); }, tick: () => n(1000, 0, .04, 'square', .04),
      turn: () => { this.noise(0, .32, 500, 1500, .1); n(420, 0, .16, 'triangle', .1, 640); }, ufo: () => { for (let i = 0; i < 5; i++) n(500 + i * 90, i * .11, .16, 'sine', .11, 900 + i * 90); n(1500, .6, .5, 'sine', .07, 700); },
      stumble: () => { n(300, 0, .16, 'triangle', .14, 150); this.noise(.12, .12, 500, 200, .12, .8); this.noise(.34, .1, 420, 180, .09, .8); }, crunch: () => { for (let i = 0; i < 5; i++) this.noise(i * .035, .05, 1500 + rnd(1800), 700, .11, 1.1); }, itch: () => { for (let i = 0; i < 3; i++) this.noise(i * .1, .06, 2600, 1500, .035, 1.2); }, chew: () => this.noise(0, .09, 700, 420, .04, .9), fizz: () => { this.noise(0, .04, 3200, 1800, .16, 1); this.noise(.05, .5, 5200, 7000, .035, .7); }, gulp: () => n(210, 0, .13, 'sine', .11, 130), burp: () => { n(96, 0, .3, 'sawtooth', .05, 72); n(140, .02, .26, 'square', .02, 90); }, snap: () => { this.noise(0, .03, 4200, 2600, .13, 1); this.noise(.07, .05, 3000, 1500, .1, 1); }, clack: () => { this.noise(0, .03, 2400, 1200, .13, 1.4); this.noise(.09, .04, 1700, 800, .1, 1.4); }, bounce: () => { n(150, 0, .13, 'sine', .22, 74); this.noise(0, .04, 500, 200, .1, .8); }, bubble: () => { n(520, 0, .09, 'sine', .05, 900); n(640, .12, .08, 'sine', .04, 1050); }, yum: () => { n(330, 0, .18, 'sine', .07, 440); n(440, .16, .3, 'sine', .07, 360); }, sputter: () => { for (const at of [0, .11, .19, .33]) this.noise(at, .06, 220, 120, .2, .7); }, rocket: () => { this.noise(0, 1.7, 260, 1500, .17, .5); n(90, 0, 1.4, 'triangle', .1, 330); }, pocket: () => this.noise(0, .22, 900, 2200, .05, .7), key: () => { n(1500 + rnd(500), 0, .025, 'square', .022); this.noise(0, .03, 2600, 1800, .05, 2); }, dizzy: () => { for (let i = 0; i < 9; i++) n(520 + i % 2 * 130 - i * 14, i * .17, .2, 'sine', .08, 640 - i % 2 * 160 - i * 14); }, pat: () => { for (let i = 0; i < 4; i++) this.noise(.45 + i * .3, .07, 300, 160, .13, .8); },
      erupt: () => { this.noise(0, 1.7, 90, 260, .5, .6); this.noise(.25, 1.1, 500, 1300, .16, .7); }, bell: () => [0, .75, 1.5].forEach(d => { n(311, d, 1.1, 'sine', .16); n(622, d, .8, 'sine', .06); n(933, d, .5, 'sine', .03); }), snow: () => this.noise(0, 1.5, 700, 180, .2, .6), fair: () => [784, 988, 1175, 1568, 1319].forEach((f, i) => n(f, i * .11, .34, 'sine', .09)),
      boom: () => [0, .45, .9].forEach(d => { n(260, d, .3, 'sine', .07, 1300); this.noise(d + .3, .5, 1500, 300, .16, .6); }), gust: () => this.noise(0, 1.4, 300, 900, .15, 1.4), stone: () => { this.noise(0, .5, 160, 90, .4, .7); this.noise(.2, .8, 380, 140, .2, .8); }, spray: () => this.noise(0, 1.5, 1500, 700, .17, .7),
      strum: () => [[262, 330, 392, 523], [220, 262, 330, 440], [175, 262, 349, 440], [196, 247, 294, 392]][(this.chord = (this.chord ?? -1) + 1) >> 2 & 3].forEach((f, i) => n(f, i * .022, .34, 'triangle', .07)),
      sent: () => n(620, 0, .16, 'sine', .08, 1240),
    })[k]?.();
  },
};
addEventListener('pointerdown', () => Sound.start(), true);
addEventListener('keydown', () => Sound.start(), true);

/* ---------- Speaking words out loud with the device's own voices ---------- */
const Voice = {
  list: [], refresh() { try { this.list = speechSynthesis.getVoices(); } catch { } },
  // Some voices speak a version of the language that would be wrong here, like Cantonese for Chinese.
  find(code, accents = []) {
    if (!this.list.length) this.refresh(); const tag = v => v.lang.replace('_', '-'), want = { yue: ['zh-HK', 'yue-HK'], fil: ['fil-PH', 'tl-PH'] }[code];
    return this.list.find(v => accents.includes(tag(v))) || (want ? this.list.find(v => want.includes(tag(v))) : this.list.find(v => tag(v).toLowerCase().split('-')[0] === LANGS[code].tts && tag(v) !== 'zh-HK') || code === 'he' && this.list.find(v => tag(v).startsWith('iw')) || undefined);
  },
  can(code) { return (!S || S.set.sound) && !!this.find(code); },
  // Browsers don't tell whether a voice sounds like a man or a woman, only what it is called.
  WOMEN: new Set('female woman samantha victoria karen moira tessa fiona kate serena susan allison ava zoe nicky joelle noelle catherine martha monica paulina marisol isabela angelica soledad jimena amelie audrey aurelie marie chantal anna petra helena alice federica emma paola joana luciana fernanda catarina milena katya alyona kyoko yuna sora suhyun tingting meijia sinji lili shanshan kanya narisa linh damayanti yelda zosia ewa alva klara ellen claire melina carmit laila mariam lekha kiyara piya ananya lesya vani geeta soumya zira hazel heera aria jenny michelle ana sonia libby natasha clara elvira dalia laura sabina hortense julie denise katja hedda elsa isabella irina svetlana huihui yaoyao xiaoxiao xiaoyi hanhan yating hsiaochen hiugaai tracy haruka ayumi nanami heami sunhi maria francisca raquel helia kalpana swara hoda salma zariyah zofia agnieszka emel filiz hoaimy achara premwadee athina hila hedvig sofie hillevi colette fenna hanna gadis uzma zuri rehema tanishaa nabanita aarohi shruti polina blessica'.split(' ')),
  MEN: new Set('male man david mark george james ravi guy ryan christopher eric roger steffan andrew brian prabhat william liam connor alvaro jorge pablo raul henri paul claude conrad killian stefan karsten michael diego cosimo giuseppe dmitry pavel kangkang yunxi yunyang yunjian yunxia zhiwei yunjhe danny wanlung ichiro keita injoon hyunsu antonio daniel duarte helder hemant madhur naayf shakir hamed marek adam tolga ahmet namminh niwat pattara stefanos nestoras avri asaf mattias bengt frank maarten ardi andika asad salman rafiki daudi bashkar pradeep manohar mohan ostap angelo alex tom aaron arthur gordon lee oliver rishi evan nathan juan carlos thomas nicolas jacques martin markus yannick viktor luca felipe joaquim yuri otoya hattori minsu xander krzysztof cem nikos maged majed tarik neel oskar'.split(' ')),
  sex(v) { const l = v.name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/(ting|mei|sin)-(ting|jia|ji)/, '$1$2').split(/[^a-z]+/); return l.some(x => this.WOMEN.has(x)) ? 'f' : l.some(x => this.MEN.has(x)) ? 'm' : ''; },
  // The voice for a man or a woman, and how high it speaks. It never changes the accent: without a fitting voice, the usual one speaks lower or higher.
  cast(code, accents, sex) {
    const v = this.find(code, accents), is = v && sex && this.sex(v); if (!v || !sex || is === sex) return [v, 1];
    const other = this.list.find(x => x.lang === v.lang && this.sex(x) === sex); return other ? [other, 1] : [v, sex === 'm' ? .65 : is === 'm' ? 1.5 : 1.15];
  },
  say(text, code, slow, accents = [], sex = '') {
    if (S && !S.set.sound) return false; const [v, pitch] = this.cast(code, accents, sex); if (!v) return false;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = slow ? .6 : .9; u.pitch = pitch; speechSynthesis.speak(u); return true; } catch { return false; }
  },
  stop() { try { speechSynthesis.cancel(); } catch { } },
};
try { Voice.refresh(); speechSynthesis.addEventListener?.('voiceschanged', () => Voice.refresh()); } catch { }
