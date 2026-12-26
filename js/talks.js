// Conversations. Every line has something to look at, so the player can tell what is going on and only one reply fits.
'use strict';
const PROPS = (() => {
  const K = 'stroke="#2b2733" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"', N = 'stroke="none"', T = (x, y, s, z, c = '#2b2733') => `<text x="${x}" y="${y}" font-family="Fredoka,sans-serif" font-weight="700" font-size="${z}" text-anchor="middle" fill="${c}" ${N}>${s}</text>`;
  // Drawn around the hand, which is at 0,0.
  const A = {
    coffee: '<path d="M-6 -56Q-12 -64 -5 -71M8 -56Q2 -64 9 -71" fill="none" stroke="#fff" stroke-width="4"/><path d="M-19 -42H19L14 8H-14Z" fill="#fff"/><path d="M-17 -26H17L15 -4H-15Z" fill="#c07a3e"/><rect x="-22" y="-50" width="44" height="9" rx="4" fill="#6b3f22"/><ellipse cx="0" cy="-15" rx="5" ry="7" fill="#5a3218" ' + N + '/>',
    price: '<path d="M0 8V-10" fill="none" stroke="#8a5a34" stroke-width="7"/><rect x="-32" y="-52" width="64" height="42" rx="8" fill="#fff"/>' + T(0, -22, '$10', 27, '#1f9d4d'),
    badge: '<rect x="-34" y="-46" width="68" height="50" rx="9" fill="#fff"/><path d="M-34 -30V-37Q-34 -46 -25 -46H25Q34 -46 34 -37V-30Z" fill="#ff5a1f"/>' + T(0, -5, 'Sam', 23),
    canada: '<path d="M-24 10V-58" fill="none" stroke="#8a5a34" stroke-width="5"/><rect x="-22" y="-58" width="66" height="40" rx="3" fill="#fff"/><path d="M-22 -58H-6V-18H-22ZM28 -58H44V-18H28Z" fill="#e02d3c"/><path d="M11 -53 14 -46 19 -48 17 -39 23 -42 21 -36 15 -31H12V-25H10V-31H7L1 -36 -1 -42 5 -39 3 -48 8 -46Z" fill="#e02d3c" ' + N + '/>',
    clock: '<circle cx="0" cy="-26" r="30" fill="#fff"/><path d="M0 -50V-46M0 -6V-2M-24 -26H-20M20 -26H24" fill="none"/><path d="M0 -26V-44M0 -26H15" fill="none" stroke-width="5"/><circle cx="0" cy="-26" r="3.500" fill="#e02d3c"/>',
    ticket: '<g transform="rotate(-10 0 -14)"><path d="M-36 -36H36V-24Q28 -18 36 -12V0H-36V-12Q-28 -18 -36 -24Z" fill="#ffd23f"/><path d="M16 -34V-2" fill="none" stroke-dasharray="4 5"/><rect x="-26" y="-28" width="32" height="18" rx="5" fill="#1c9cea"/><path d="M-22 -24H2V-17H-22Z" fill="#fff" ' + N + '/><circle cx="-19" cy="-8" r="3.500" fill="#2b2733"/><circle cx="-1" cy="-8" r="3.500" fill="#2b2733"/></g>',
    suitcase: '<path d="M-11 12V2Q-11 -4 -5 -4H5Q11 -4 11 2V12" fill="none" stroke-width="5"/><rect x="-32" y="10" width="64" height="46" rx="8" fill="#e8743b"/><path d="M-17 10V56M17 10V56" fill="none"/><circle cx="0" cy="34" r="8" fill="#ffd23f"/>',
    boxes: '<rect x="-34" y="-34" width="62" height="42" rx="3" fill="#d9a05b"/><path d="M-9 -34H4V-20H-9Z" fill="#f3d9ae"/><rect x="-27" y="-70" width="48" height="36" rx="3" fill="#e8b878"/><path d="M-8 -70H3V-58H-8Z" fill="#f7e3c0"/><rect x="-20" y="-97" width="34" height="27" rx="3" fill="#d9a05b"/>',
    toilet: '<path d="M0 8V-8" fill="none" stroke="#8a5a34" stroke-width="7"/><path d="M-36 -54H26L44 -31 26 -8H-36Z" fill="#1c9cea"/>' + T(-4, -22, 'WC', 27, '#fff'),
    map: '<path d="M-38 -48 -13 -56 13 -48 38 -56V-4L13 4 -13 -4 -38 4Z" fill="#fff"/><path d="M-13 -56V-4M13 -48V4" fill="none" stroke="#c9d3dc"/><path d="M16 -4V-32H-12" fill="none" stroke="#e02d3c" stroke-width="6"/><path d="M-10 -43 -26 -32 -10 -21Z" fill="#e02d3c" ' + N + '/>',
    calendar: '<rect x="-30" y="-52" width="60" height="56" rx="7" fill="#fff"/><path d="M-30 -36V-45Q-30 -52 -23 -52H23Q30 -52 30 -45V-36Z" fill="#e02d3c"/><path d="M-15 -58V-46M15 -58V-46" fill="none" stroke-width="5"/><path d="M-14 -18 -3 -7 16 -27" fill="none" stroke="#1f9d4d" stroke-width="7"/>',
    fish: '<ellipse cx="0" cy="-2" rx="46" ry="11" fill="#fff"/><path d="M-32 -14Q-10 -36 16 -16L34 -28V-2L16 -13Q-10 6 -32 -14Z" fill="#5db7e8"/><circle cx="-19" cy="-16" r="3" fill="#2b2733"/><path d="M-6 -22Q0 -14 -6 -7" fill="none"/>',
    phone: '<rect x="-15" y="-46" width="30" height="56" rx="7" fill="#2b3147"/><rect x="-10" y="-39" width="20" height="38" rx="2" fill="#8fe0ff" ' + N + '/>',
    book: '<path d="M0 -42Q-18 -52 -36 -44V2Q-18 -6 0 4 18 -6 36 2V-44Q18 -52 0 -42Z" fill="#fff"/><path d="M0 -42V4M-28 -33H-9M-28 -23H-9M-28 -13H-9M9 -33H28M9 -23H28M9 -13H28" fill="none"/>',
    pan: '<path d="M0 6V-14" fill="none" stroke-width="12"/><circle cx="0" cy="-38" r="27" fill="#565b6e"/><path d="M-15 -38Q-16 -54 0 -53 17 -54 15 -38 17 -24 2 -25 -14 -22 -15 -38Z" fill="#fff" ' + N + '/><circle cx="1" cy="-39" r="7.500" fill="#ffb21f" ' + N + '/>',
    sandwich: '<path d="M-34 -30Q-34 -54 0 -54T34 -30Z" fill="#e2a356"/><path d="M-37 -28Q-28 -18 -19 -26 -10 -18 0 -26 10 -18 19 -26 28 -18 37 -28V-32H-37Z" fill="#6cc04a"/><rect x="-34" y="-22" width="68" height="8" fill="#e0493c"/><path d="M-34 -14H34V-6Q34 2 26 2H-26Q-34 2 -34 -6Z" fill="#d8954a"/><path d="M-14 -45H-9M4 -47H9M18 -40H22" fill="none" stroke="#fff3d6"/>',
    umbrella: '<path d="M0 -74V2Q0 12 9 10" fill="none" stroke-width="5"/><path d="M-62 -66Q-56 -112 0 -114 56 -112 62 -66 51 -76 41 -66 31 -76 20 -66 10 -76 0 -66 -10 -76 -20 -66 -31 -76 -41 -66 -51 -76 -62 -66Z" fill="#e02d3c"/>',
    abc: '<rect x="-29" y="-56" width="58" height="62" rx="6" fill="#1c9cea"/><path d="M-20 -56V6" fill="none"/>' + T(5, -26, 'ABC', 20, '#fff') + T(5, -6, 'EN', 17, '#ffd23f'),
    plate: '<ellipse cx="0" cy="0" rx="42" ry="10" fill="#fff"/><path d="M-27 -4Q-24 -30 0 -30T27 -4Q0 4 -27 -4Z" fill="#ffcf5c"/><circle cx="-8" cy="-19" r="6" fill="#e0493c"/><circle cx="9" cy="-15" r="6" fill="#6cc04a"/>',
  };
  for (const k in A) A[k] = `<g class="prop" ${K}>${A[k]}</g>`; return A;
})();
const PLACES = (() => {
  const floor = c => `<rect y="216" width="400" height="84" fill="${c}"/>`, sky = c => `<rect width="400" height="300" fill="${c}"/>`, R = (x, y, w, h, f, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
  const tree = x => R(x - 5, 180, 10, 40, '#8a5a34') + `<circle cx="${x}" cy="166" r="30" fill="#5cb85a"/>`, cloud = (x, y, c = '#fff') => `<path d="M${x} ${y}a14 14 0 0 1 4-27 22 22 0 0 1 41-5 17 17 0 0 1 21 32Z" fill="${c}"/>`;
  const house = (x, c, r) => R(x, 130, 78, 86, c) + `<path d="M${x - 8} 132 ${x + 39} 96 ${x + 86} 132Z" fill="${r}"/>` + R(x + 12, 148, 20, 22, '#e8f7ff', 3) + R(x + 46, 148, 20, 22, '#e8f7ff', 3) + R(x + 30, 180, 20, 36, '#8a5a34', 3);
  const cafe = sky('#ffe6c4') + floor('#c98f5c') + `<path d="M0 40H400V66${'a25 16 0 0 1 -50 0'.repeat(8)}Z" fill="#e8574a"/>` + [1, 3, 5, 7].map(i => `<path d="M${i * 50} 40h50v26a25 16 0 0 1 -50 0Z" fill="#fff"/>`).join('');
  return {
    cafe: cafe + R(140, 98, 120, 7, '#a06a3c', 3) + [152, 180, 208, 236].map((x, i) => R(x, 80, 14, 18, ['#fff', '#7fc8f0', '#fff', '#ffd23f'][i], 4)).join('') + R(110, 178, 180, 70, '#9a5f36', 6) + R(102, 168, 196, 14, '#c98148', 6) + '<path d="M176 168V130q0-8 8-8h34q8 0 8 8v38Z" fill="#8f97a8"/>' + R(186, 134, 30, 12, '#2b3147', 3) + R(192, 154, 18, 14, '#fff', 3),
    diner: sky('#f6dcc0') + floor('#b9713f') + R(30, 50, 80, 70, '#9ad8f5', 8) + R(290, 50, 80, 70, '#9ad8f5', 8) + '<path d="M200 0V52" stroke="#5a4636" stroke-width="4"/><path d="M174 70Q176 50 200 50T226 70Z" fill="#e8574a"/><circle cx="200" cy="72" r="7" fill="#fff3a8"/><ellipse cx="200" cy="196" rx="72" ry="17" fill="#fff"/><path d="M128 196V222Q200 250 272 222V196Q200 226 128 196Z" fill="#e9eef5"/>' + R(197, 168, 6, 18, '#fff') + '<circle cx="200" cy="164" r="8" fill="#ff7a9c"/>',
    street: sky('#bfe9ff') + cloud(70, 70) + cloud(270, 56) + house(20, '#ffd58a', '#e8743b') + house(302, '#c9b6f2', '#7a4fe0') + tree(150) + tree(250) + floor('#8fd66e') + '<path d="M150 216H250L330 300H70Z" fill="#d9dde6"/>',
    station: sky('#cfe6f7') + floor('#b8bfcc') + R(0, 216, 400, 8, '#ffd23f') + R(-10, 104, 420, 100, '#e8574a', 18) + R(-10, 160, 420, 12, '#fff') + [20, 86, 152, 218, 284, 350].map(x => R(x, 118, 46, 32, '#dff4ff', 6)).join('') + [40, 130, 220, 310].map(x => `<circle cx="${x}" cy="206" r="11" fill="#2b2733"/>`).join('') + R(0, 34, 400, 12, '#6b7890') + R(196, 46, 8, 60, '#6b7890'),
    home: sky('#ffeccf') + floor('#d9a066') + R(150, 50, 100, 84, '#fff', 8) + R(157, 57, 86, 70, '#9ad8f5', 4) + R(197, 57, 6, 70, '#fff') + R(20, 150, 90, 66, '#8fb7e8', 14) + R(12, 176, 106, 40, '#6f9bd6', 12) + R(300, 96, 74, 120, '#e9eef5', 8) + R(300, 142, 74, 4, '#b8c3d2') + R(308, 112, 6, 20, '#8f9aad', 3) + R(308, 156, 6, 28, '#8f9aad', 3),
    rain: sky('#93a9c4') + cloud(40, 74, '#dfe6ef') + cloud(170, 60, '#cdd7e3') + cloud(300, 76, '#dfe6ef') + tree(150) + tree(250) + floor('#6fae62') + '<ellipse cx="200" cy="262" rx="70" ry="12" fill="#a9d3ee"/><path d="' + [...Array(26).keys()].map(i => `M${(i * 61) % 400} ${70 + (i * 47) % 170}l-5 16`).join('') + '" stroke="#e3f4ff" stroke-width="3" stroke-linecap="round" class="drops"/>',
    night: sky('#2b3a72') + '<circle cx="196" cy="112" r="28" fill="#ffe9a3"/><circle cx="208" cy="104" r="24" fill="#2b3a72"/><g fill="#fff">' + [[40, 40], [90, 80], [140, 36], [200, 70], [240, 30], [360, 110], [60, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.500"/>`).join('') + '</g>' + house(20, '#6a6fa8', '#474b85') + house(302, '#5d6299', '#3d4178') + floor('#35605a') + '<path d="M150 216H250L330 300H70Z" fill="#5a648c"/>',
    morning: sky('#ffe2b0') + '<circle cx="200" cy="200" r="62" fill="#ffc233"/>' + cloud(60, 80) + cloud(280, 70) + tree(60) + tree(340) + floor('#8fd66e'),
  };
})();
// One line: [they say, you reply, what you hold, what they hold, other replies that could also fit (never offered), another place].
// Numbers are phrases, counted from 0. The player always gives the reply.
const CHATS = [
  { at: 'cafe', say: [[16, 17, 'coffee', '', [28, 19, 8, 9, 40, 21, 38]], [18, 19, 'price', 'coffee', [17, 15, 38]], [8, 9, '', 'coffee', [28, 17, 40, 6, 8, 43]]] },
  { at: 'station', say: [[22, 23, 'clock', '', [43]], [24, 17, 'ticket', '', [28, 19, 21, 9, 40, 8, 38]], [8, 9, '', 'ticket', [28, 17, 40, 6, 8, 43]]] },
  { at: 'morning', say: [[1, 1, '', '', [3, 6, 8, 9, 43, 28]], [2, 3, '', '', [8, 9, 15]], [4, 5, 'badge', '', [6]]] },
  { at: 'street', say: [[5, 6, '', 'badge', [5, 8, 1, 9, 43, 28]], [12, 13, 'canada', '', [21, 15, 26]], [14, 15, 'abc', '', [28, 42]]] },
  { at: 'street', say: [[27, 28, '', 'boxes', [15, 17, 40, 35, 9]], [20, 21, 'toilet', '', [35, 28, 17, 26]], [8, 9, '', '', [28, 17, 40, 6, 8, 43]]] },
  { at: 'home', say: [[29, 17, 'sandwich', '', [28, 38, 40, 42, 21, 15, 9]], [30, 8, 'pan', 'sandwich', [9, 28, 6, 38, 17, 15, 3]], [7, 43, '', '', [8, 6, 9, 28, 3, 40], 'night']] },
  { at: 'rain', say: [[2, 3, '', '', [8, 9, 15]], [31, 32, 'umbrella', '', [38]], [25, 26, 'suitcase', '', [42, 21, 35]]] },
  { at: 'street', hard: 1, say: [[14, 15, 'abc', '', [28, 42]], [34, 35, 'map', '', [21, 28, 26]], [8, 9, '', 'map', [28, 17, 40, 6, 8, 43]]] },
  { at: 'diner', hard: 1, say: [[36, 28, 'calendar', 'phone', [17, 40, 43, 23, 21, 19, 8, 15, 9]], [37, 38, 'fish', '', [17, 42, 28, 19]], [30, 8, 'pan', 'plate', [9, 28, 6, 38, 17, 15, 3]]] },
  { at: 'home', hard: 1, say: [[2, 3, '', '', [8, 9, 15]], [41, 42, 'book', '', [26, 38], '', 'pan'], [7, 43, '', '', [8, 6, 9, 28, 3, 40], 'night']] },
  { at: 'station', hard: 1, say: [[2, 3, 'phone', 'phone', [8, 9, 15]], [39, 40, 'phone', 'phone', [43, 28, 17, 23, 26]], [8, 9, 'phone', 'phone', [28, 17, 40, 6, 8, 43]]] },
];
const REPLIES = [...new Set(CHATS.flatMap(c => c.say.map(x => x[1])))];
// Spanish as it is spoken in the Americas, used on the North and South America pins.
const REGION = { es: { conts: ['na', 'sa'], voice: ['es-MX', 'es-US'], w: { coche: 'carro', gafas: 'lentes', bolso: 'bolsa' }, p: [['billete', 'boleto'], ['Sigue recto', 'Sigue derecho']] } };
function regional(lang, cont) {
  const T = DATA[lang], r = REGION[lang]; if (!r || !r.conts.includes(cont)) return T;
  return { ...T, voice: r.voice, w: T.w.map(x => r.w[x] || x), p: T.p.map(x => r.p.reduce((s, [a, b]) => s.replace(a, b), x)) };
}
