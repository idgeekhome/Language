// The jointed character: hips, a bending spine, neck, shoulders, elbows, hands, knees and feet that all move on their own, and that can turn all the way around.
// The joints live in a small 3D space (x right, y down, z towards the viewer, in the same units as the 200 by 300 character sheet). Every frame they are turned,
// flattened, and the drawings from js/avatar.js are hung on them. Victory animations are only lists of where the joints go.
'use strict';
const Rig = (() => {
  const { sin, cos, abs, max, min, hypot, atan2, PI } = Math, DEG = PI / 180, TAU = PI * 2;
  const HIP = 206, CHEST = 150, UP = 29, LOW = 29, LEG = 31.2; // heights on the sheet, and how long the limbs are

  /* ---------- Moving ---------- */
  const ease = u => u * u * (3 - 2 * u), mix = (a, b, u) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * u) : a + (b - a) * u;
  // The value at a moment, from a list of [time, value]. `quick` jumps to each value in that many seconds and then holds it.
  function key(t, list, quick) {
    if (t <= list[0][0]) return list[0][1];
    for (let i = 1; i < list.length; i++) if (t < list[i][0]) { const [a, va] = list[i - 1], [b, vb] = list[i]; return mix(va, vb, quick ? ease(max(0, min(1, (t - (b - quick)) / quick))) : ease((t - a) / (b - a))); }
    return list.at(-1)[1];
  }
  const rest = () => ({
    x: 0, y: 0, roll: 0, k: 1, pv: HIP, // the whole character: place, turning on the screen, size, and the height it turns around
    yaw: 0, hx: 0, hy: 0, hz: 0, hr: 0, ht: 0, // which way it faces, then the hips: place, tilt, twist
    lean: 0, pitch: 0, bend: 0, curl: 0, tw: 0, // the spine: sideways, forwards, how much it curves either way, and the twist of the shoulders
    tilt: 0, nod: 0, turn: 0, // the head
    L: [-49, 50, 0], R: [49, 50, 0], eL: [-1, .2, -.5], eR: [1, .2, -.5], reach: 1, fL: 0, fR: 0, // hands seen from the middle of the chest, where the elbows point, a pointing finger
    lf: [-18, 0, 0], rf: [18, 0, 0], kL: [-.35, 0, 1], kR: [.35, 0, 1], la: 0, ra: 0, lt: 65, rt: 65, // feet: place and height above the ground, where the knees point, foot angle, how far the toes turn out
    sh: 1, abs: 0, prone: 0, slide: 0, side: 0, // the shadow, hands placed on the sheet instead of from the chest, lying on the belly, a move that is seen from the side
    shut: 0, open: 0, phone: 0, goal: 0, home: 0, dizzy: 0, rub: 0, dab: 0, low: 0, wob: 0, snack: 0, burn: 1, fold: 0, // closed eyes, open mouth, a phone in the hand, how far a hand reaches for the pet, how far the character turns back to the front, a taco in the other hand, how hard its rockets burn, hands that may stay right at the shoulders
  });
  const loop = (t, d) => ((t % d) + d) % d, beat = (t, d) => sin(t / d * TAU), both = (o, f) => { o.L = f(-1); o.R = f(1); };
  const EM = {
    idle(t) { const o = rest(), b = beat(t, 3.6); o.hy = .8 + b * .8; o.bend = 0; o.tilt = beat(t, 7.2) * 1.5; o.L = [-49 - b * .6, 50, 2]; o.R = [49 + b * .6, 50, 2]; return o; },
    // Crouch, then jump with both fists in the air.
    cheer(t) {
      const o = rest(), u = loop(t, 1.15), jump = u > .28 && u < .82 ? sin((u - .28) / .54 * PI) : 0, low = key(u, [[0, 6], [.2, 17], [.32, 0], [.8, 0], [.92, 12], [1.15, 6]]);
      o.y = -jump * 34; o.hy = low; o.pitch = low * .9; o.nod = -jump * 14 + low * .5; const up = key(u, [[0, 0], [.18, 0], [.36, 1], [.8, 1], [1.05, 0]]), pump = beat(t, .3) * 4 * up;
      both(o, m => mix([m * 38, 26, 26], [m * (54 + pump), -80 - pump, 8], up)); o.eL = [-1, .5, -.2]; o.eR = [1, .5, -.2]; o.reach = 1 + up * .55;
      o.lf = [-18 - jump * 6, jump * 12, -jump * 12]; o.rf = [18 + jump * 6, jump * 12, -jump * 12]; o.la = -jump * 22; o.ra = jump * 22; o.kL = [-.6, 0, 1]; o.kR = [.6, 0, 1]; return o;
    },
    // One hand waves from the elbow, the other rests on the hip.
    wave(t) {
      const o = rest(), s = beat(t, 1.8), w = beat(t, .6); o.hx = s * 5; o.hy = 2 + abs(s) * 2; o.hr = s * 4; o.lean = -s * 3; o.bend = s * 5; o.tilt = 7 + s * 5; o.tw = 6;
      o.reach = 1.2; o.R = [66 + w * 15, -38 + abs(w) * 4, 14]; o.eR = [1, .7, 0]; o.L = [-34, 46, 12]; o.eL = [-1, 0, -.1]; o.lf = [-19, 0, 0]; o.rf = [21, max(0, s) * 4, 0]; o.ra = max(0, s) * -14; return o;
    },
    // Steps from side to side and claps on every step.
    clap(t) {
      const o = rest(), c = loop(t, .55) / .55, shut = c < .28 ? ease(c / .28) : 1 - ease((c - .28) / .72), s = beat(t, 1.1); o.hx = s * 7; o.hy = 3 + abs(s) * 5 - shut * 2; o.hr = s * 3; o.bend = -s * 5; o.tilt = -s * 6; o.nod = shut * 4;
      both(o, m => [m * (7 + (1 - shut) * 30), 14 - shut * 4 + (1 - shut) * 8, 46]); o.eL = [-1, .7, 0]; o.eR = [1, .7, 0]; const l = max(0, s), r = max(0, -s); o.lf = [-20, l * 9, l * 4]; o.rf = [20, r * 9, r * 4]; o.la = -l * 10; o.ra = r * 10; return o;
    },
    // Hips one way, shoulders the other, on the balls of the feet.
    twist(t) {
      const o = rest(), s = beat(t, .84), d = 10 + 9 * (.5 - .5 * cos(t / 3.36 * TAU)); o.hy = d; o.hx = s * 4; o.ht = s * 34; o.tw = -s * 30; o.turn = s * 24; o.pitch = 8; o.hr = s * 5; o.bend = s * 4; o.tilt = -s * 4;
      both(o, m => [m * 34 - s * 12, 26 - m * s * 8, 30 + m * s * 16]); o.eL = [-1, .6, -.8]; o.eR = [1, .6, -.8]; o.lf = [-20, 0, 0]; o.rf = [20, 0, 0]; o.lt = 60 - s * 45; o.rt = 60 + s * 45; o.kL = [-.3 + s * .7, 0, 1]; o.kR = [.3 + s * .7, 0, 1]; return o;
    },
    // Points to the ceiling, then across to the floor, while the hips pop.
    disco(t) {
      const o = rest(), u = loop(t, 2.2), a = key(u, [[0, 1], [.35, 1], [.75, 0], [1.25, 0], [1.75, 1], [2.2, 1]]), p = beat(t, .55), side = a * 2 - 1; o.hx = -side * 9 + p; o.hr = -side * 7; o.hy = 4 + (1 - a) * 5 + abs(p); o.lean = side * 3; o.bend = side * 9; o.tw = side * 14; o.turn = side * 16; o.tilt = side * 9; o.nod = a * -10 + (1 - a) * 9;
      o.R = mix([-38, 40, 40], [62, -74, 14], a); o.R[2] += sin(a * PI) * 26; o.eR = [.8, .7, -.1]; o.reach = 1.15 + a * .3; o.fR = 1; o.L = [-33, 46, 10]; o.eL = [-1, 0, -.2]; o.lf = [-23, 0, 0]; o.rf = [25, (1 - a) * 2, 2]; o.ra = (1 - a) * -12; o.kR = [.35 + (1 - a) * -.8, 0, 1]; return o;
    },
    // Side-on: one foot slides back flat while the other stands on its toes. A spin at each end.
    moonwalk(t) {
      const T = 6.4, u = loop(t, T), half = u >= T / 2, v = u % (T / 2), dir = half ? -1 : 1, G = 2.5, g = min(1, v / G), o = rest(); o.yaw = dir * 66; o.x = dir * (22 - 44 * g);
      const c = loop(v, .84) / .84, foot = f => { const q = (f + 1) % 1; return q < .5 ? { z: 17 - 34 * q * 2, a: 0, h: 0 } : { z: -17 + 34 * (q - .5) * 2, a: 1, h: 5 }; }, l = foot(c), r = foot(c + .5);
      const spin = v > G ? ease((v - G) / (T / 2 - G)) : 0, still = v > G ? 1 - ease(min(1, (v - G) / .3)) : ease(min(1, v / .3));
      o.lf = [-9, l.h * still, l.z * still]; o.rf = [9, r.h * still, r.z * still]; o.la = l.a * 32 * dir * still; o.ra = r.a * 32 * dir * still; o.lt = o.rt = 12; o.hy = 7 * still + 2; o.pitch = 9 * still; o.nod = 7; o.kL = [-.1, 0, 1]; o.kR = [.1, 0, 1];
      const s = sin(c * TAU) * still; o.L = [-37, 44, -6 + s * 22]; o.R = [37, 44, 2 - s * 22]; o.eL = [-.5, .2, -1]; o.eR = [.5, .2, -1];
      if (spin) { o.yaw = dir * 66 + dir * spin * 588; const w = sin(min(1, spin) * PI); both(o, m => mix(o[m < 0 ? 'L' : 'R'], [m * 22, 16, 30], w)); o.y = -w * 5; } return o;
    },
    // Heavy steps with little arms, and a roar.
    stomp(t) {
      const o = rest(), u = loop(t, 2.8), step = q => { const v = loop(u - q, 1.4); return u < 2 && v < .62 ? sin(v / .62 * PI) : 0; }, l = step(0), r = step(.7), s = r - l, roar = key(u, [[1.9, 0], [2.1, 1], [2.55, 1], [2.8, 0]]), thud = u < 2.1 ? abs(beat(t, 1.4)) : 0;
      o.hx = s * 9; o.hy = 9 - thud * 3 - roar * 4; o.lean = s * 5; o.hr = -s * 7; o.bend = s * 6; o.pitch = 16 - roar * 22; o.nod = -roar * 24 + 4; o.tilt = s * -4 + roar * beat(t, .16) * 3; o.lf = [-24, l * 24, l * 14]; o.rf = [24, r * 24, r * 14]; o.la = l * -18; o.ra = r * 18; o.kL = [-1, 0, .8]; o.kR = [1, 0, .8];
      const p = beat(t, .35) * 4; both(o, m => mix([m * 17, 16 + p * m, 44], [m * 40, 0 + p * m, 38], roar)); o.eL = [-1, .5, 0]; o.eR = [1, .5, 0]; return o;
    },
    // Sharp moves that stop dead, with square elbows.
    robot(t) {
      const o = rest(), u = loop(t, 4), k = l => key(u, l.map((v, i) => [i * .5, v]).concat([[4, l[0]]]), .13), up = m => [m * 58, -22, 14], dn = m => [m * 58, 52, 10], fw = m => [m * 34, 28, 50];
      o.L = k([dn(-1), up(-1), up(-1), dn(-1), fw(-1), fw(-1), [-30, 24, 50], up(-1)]); o.R = k([up(1), up(1), dn(1), dn(1), [30, 24, 50], fw(1), fw(1), dn(1)]); o.eL = [-1, .05, -.3]; o.eR = [1, .05, -.3];
      o.tw = k([0, 22, 22, 0, -24, -24, 0, 0]); o.turn = k([0, 0, 30, -30, 0, 26, -26, 0]); o.lean = k([0, 0, 6, 6, 0, -6, -6, 0]); o.pitch = k([0, 0, 0, 14, 14, 0, 0, 0]); o.hy = k([1, 1, 7, 7, 1, 7, 7, 1]); o.tilt = k([0, 8, 0, 0, -8, 0, 0, 8]); o.lf = [-20, k([0, 0, 0, 0, 7, 0, 0, 0]), 0]; o.rf = [20, k([0, 0, 7, 0, 0, 0, 0, 0]), 0]; return o;
    },
    // A real backflip: crouch, tuck, land, arms up.
    flip(t) {
      const o = rest(), u = loop(t, 2.6), air = u > .62 && u < 1.42 ? (u - .62) / .8 : u >= 1.42 ? 1 : 0, h = air > 0 && air < 1 ? 4 * air * (1 - air) : 0, tuck = key(u, [[.66, 0], [.86, 1], [1.16, 1], [1.38, 0]]);
      o.side = 1; o.yaw = key(u, [[0, 0], [.22, 78], [1.75, 78], [2.05, 0]]); o.roll = -360 * (air < 1 ? ease(air) * .5 + air * .5 : 0); o.k = .82; o.pv = 146; o.y = 22 - h * 54; o.x = sin(o.roll * DEG) * -13; o.sh = 1 - h * .45;
      const low = key(u, [[.1, 0], [.45, 24], [.62, 0], [1.4, 0], [1.54, 22], [1.85, 0]]); o.hy = low; o.pitch = low * 1.5 + tuck * 40; o.curl = tuck * 26; o.nod = tuck * 26 - low * .4; o.lt = o.rt = key(u, [[0, 65], [.22, 14], [1.75, 14], [2.05, 65]]);
      const foot = m => mix([m * (18 - 8 * min(1, o.yaw / 78)), 0, 0], [m * 10, 34, 24], tuck), arm = m => key(u, [[0, [m * 49, 50, 2]], [.4, [m * 40, 36, -30]], [.54, [m * 58, 10, 34]], [.68, [m * 38, -48, 20]], [.88, [m * 24, 44, 40]], [1.18, [m * 24, 44, 40]], [1.42, [m * 34, 14, 40]], [1.8, [m * 48, 20, 6]], [2.02, [m * 56, -76, 8]], [2.35, [m * 56, -76, 8]], [2.6, [m * 49, 50, 2]]]); both(o, arm); o.lf = foot(-1); o.rf = foot(1); o.la = o.ra = 0; o.eL = [-1, .3, -.6]; o.eR = [1, .3, -.6]; o.reach = key(u, [[1.75, 1], [2.02, 1.5], [2.35, 1.5], [2.6, 1]]); return o;
    },
    // Tips over onto the head and spins, legs swinging, then gets up again.
    headspin(t) {
      const o = rest(), u = loop(t, 5.2), up = key(u, [[.25, 0], [.95, 1], [4.05, 1], [4.75, 0]]), on = key(u, [[.7, 0], [1.1, 1], [3.9, 1], [4.2, 0]]); o.roll = 180 * up; o.pv = 160; o.k = 1 - .2 * sin(up * PI); o.y = sin(up * PI) * 44 - up * 9; o.sh = 1;
      o.yaw = key(u, [[.9, 0], [4.05, 1]]) * 1440; const low = key(u, [[0, 0], [.3, 16], [.7, 0], [4.5, 0], [4.8, 14], [5.15, 0]]); o.hy = low; o.pitch = low;
      const c = beat(t, 1.5), leg = m => mix([m * 18, 0, 0], [m * (32 + 10 * c), 12 + 14 * max(0, m * c), m * 14 * beat(t, .75)], on); o.lf = leg(-1); o.rf = leg(1); o.kL = [-1, 0, .3]; o.kR = [1, 0, .3]; o.la = -30 * on; o.ra = 30 * on;
      both(o, m => mix([m * 49, 50 - low, 4], [m * 62, -14, 4], up)); o.eL = [-1, .5, 0]; o.eR = [1, .5, 0]; o.bend = c * 4 * on; return o;
    },
    // A skater's spin: arms out, pulled in to go faster, then a finish with one arm up.
    spin(t) {
      const o = rest(), u = loop(t, 3.4), g = key(u, [[.3, 0], [2.3, 1]]), inn = key(u, [[.5, 0], [.95, 1], [2, 1], [2.3, 0]]), wind = key(u, [[0, 0], [.3, 1], [.6, 0]]), end = key(u, [[2.15, 0], [2.4, 1], [3, 1], [3.4, 0]]); o.yaw = 1440 * g - 38 * wind; o.hy = wind * 12 + 1 - inn; o.y = -inn * 5; o.tw = -wind * 16;
      const open = key(u, [[0, 0], [.4, 1], [2.3, 1], [2.45, 0]]); both(o, m => mix(mix([m * 49, 50, 2], [m * 82, 2, 0], open), [m * 13, 14, 34], inn)); o.reach = 1.1 + end * .4; o.R = mix(o.R, [54, -78, 10], end); o.L = mix(o.L, [-66, 24, 14], end); o.eL = [-1, .6, 0]; o.eR = [1, .6, 0]; o.nod = -end * 8; o.tilt = end * -8; o.bend = end * 8;
      const air = key(u, [[.4, 0], [.7, 1], [2.1, 1], [2.35, 0]]); o.rf = mix([18, 0, 0], [6, 28, 8], air); o.rf = mix(o.rf, [30, 0, 4], end); o.lf = mix([-18, 0, 0], [-2, 0, 0], air); o.kR = [1, 0, .6]; o.lt = 65 - air * 45; o.ra = 22 * air; return o;
    },
    // Face into one elbow, the other arm straight out. Left, then right.
    dab(t) {
      const o = rest(), T = 3, u = loop(t, T), m = u < T / 2 ? 1 : -1, v = u % (T / 2), d = key(v, [[0, 0], [.16, -.12], [.34, 1], [1.12, 1], [1.5, 0]]), b = beat(t, .5) * (1 - max(0, d)); o.hx = -m * d * 7; o.hy = 3 + d * 8 + abs(b) * 3; o.lean = -m * d * 5; o.bend = -m * d * 7; o.pitch = d * 10; o.tw = -m * d * 12; o.turn = -m * d * 16; o.tilt = -m * d * 20; o.nod = d * 26;
      const cross = mix([-m * 46, 48, 6], [m * 26, -36, 56], d), out = mix([m * 46, 48, 6], [m * 88, -62, 6], d), eC = [-m * 1, -.75 * d + .2, .5], eO = [m, .5, -.2]; o.reach = 1 + .35 * max(0, d); if (m > 0) { o.L = cross; o.R = out; o.eL = eC; o.eR = eO; } else { o.R = cross; o.L = out; o.eR = eC; o.eL = eO; }
      o.lf = [-22, m < 0 ? 0 : d * 1, 0]; o.rf = [22, 0, 0]; o.la = m < 0 ? 0 : 0; return o;
    },
    // Straight arms swing from side to side with the hips going the other way. The arm that crosses the body goes in front of it one time and behind it the next.
    floss(t) {
      const o = rest(), H = .42, n = Math.floor(t / H), u = ease(min(1, loop(t, H) / H / .86)), to = n % 2 ? 1 : -1, s = mix(-to, to, u); o.hx = -s * 12; o.hr = s * 8; o.hy = 4 + sin(u * PI) * 2.5; o.lean = s * 3; o.bend = s * 5; o.tilt = -s * 3; o.tw = s * 5;
      // Which way an arm crosses changes only while it is out at its own side.
      both(o, m => { const w = (1 - s * m) / 2, k = Math.floor((n + (m > 0 ? 0 : 1) + (to === m ? -1 : 0)) / 2), z = (k + (m > 0 ? 0 : 1)) % 2 ? -1 : 1, near = min(1, w * 2.6); return [m * mix(70, z > 0 ? -20 : -8, w), mix(44, z > 0 ? 48 : 46, w), z * (z > 0 ? 36 : 34) * near]; }); o.eL = [-1, .2, 0]; o.eR = [1, .2, 0]; o.reach = 1.12;
      o.lf = [-20, 0, 0]; o.rf = [20, 0, 0]; o.kL = [-.3 - s * .5, 0, 1]; o.kR = [.3 - s * .5, 0, 1]; return o;
    },
    // Flat on the belly, a wave runs from the hands to the toes and back again.
    worm(t) {
      const o = rest(), T = 5.2, u = loop(t, T), slow = -cos(u / T * TAU); o.yaw = 90; o.prone = 1; o.slide = slow * 20 - 36; o.k = .66; o.pv = HIP; o.sh = 1.5; o.lt = o.rt = 0; const ph = -slow * 9.5, A = 40, F = 21; // F: how thick the body is, from its middle to the ground
      const lift = q => { const v = .5 + .5 * sin(q * 4.1 + ph); return A * v * v; }, hh = lift(.45), hc = lift(.75), hn = lift(1), hf = lift(-.02) * 1.15; o.y = 61; o.hz = -hh; o.abs = 1;
      const asin = v => Math.asin(max(-.9, min(.9, v))) / DEG, hm = lift(.6); o.p1 = asin((hh - hm) / 28); o.p2 = asin((hm - hc) / 28); o.nod = -18 - o.p2 + asin((hc - hn) / 40);
      o.lf = [-13, 3, -hf]; o.rf = [13, 3, -hf]; o.la = o.ra = -62; o.kL = [0, 0, 1]; o.kR = [0, 0, 1]; const hz = F - 6; o.L = [-34, CHEST - 26, hz]; o.R = [34, CHEST - 26, hz]; o.eL = [-1, .6, -1]; o.eR = [1, .6, -1]; o.shY = 1; return o;
    },
    // A deep bow with one arm across the belly, first to one side and then to the other.
    bow(t) {
      const o = rest(), u = loop(t, 3), m = loop(t, 6) < 3 ? 1 : -1, d = key(u, [[.2, 0], [.9, 1], [1.7, 1], [2.4, 0]]); o.pitch = d * 46; o.curl = d * 14; o.nod = d * 22; o.hz = -d * 12; o.hy = 1 + d * 5; o.lean = m * d * 5; const over = mix([m * 49, 50, 2], [-m * 12, 34, 34], d), wide = mix([-m * 49, 50, 2], [-m * 74, 8, -8], d);
      if (m > 0) { o.R = over; o.L = wide; } else { o.L = over; o.R = wide; } o.reach = 1 + d * .12; o.eL = [-1, .3, -.3]; o.eR = [1, .3, -.3]; o[m > 0 ? 'rf' : 'lf'] = [m * (18 + d * 6), 0, -d * 14]; return o;
    },
    // Heels together, hand to the brow, and a stamp.
    salute(t) {
      const o = rest(), u = loop(t, 3.2), h = key(u, [[.2, 0], [.55, 1], [2.1, 1], [2.45, 0]]), st = key(u, [[2.4, 0], [2.6, 1], [2.75, 0]]), near = key(u, [[0, 0], [.3, 1], [2.4, 1], [2.9, 0]]); o.pitch = -5 * h; o.nod = -4 * h; o.hy = .5 - h; o.R = mix([49, 50, 2], [45, -62, 26], h); o.eR = [1, .15 * h + .2, -.2]; o.reach = 1 + h * .22; o.L = [-47, 52, 2];
      o.lf = [-18 + near * 6, st * 26, st * 10]; o.rf = [18 - near * 6, 0, 0]; o.lt = o.rt = 65 - near * 20; o.y = h * -1.5; return o;
    },
    jacks(t) {
      const o = rest(), a = .5 - .5 * cos(t / .95 * TAU), hop = abs(sin(t / .95 * TAU)); o.y = -hop * 13; o.sh = 1 - hop * .15; o.hy = 6 - hop * 5; o.lf = [-17 - a * 21, 0, 0]; o.rf = [17 + a * 21, 0, 0]; o.la = -hop * 12; o.ra = hop * 12; o.reach = 1.1 + a * .42; both(o, m => a < .5 ? mix([m * 47, 50, 4], [m * 84, -14, 4], a * 2) : mix([m * 84, -14, 4], [m * 66, -80, 8], a * 2 - 1)); o.eL = [-1, .4, 0]; o.eR = [1, .4, 0]; o.nod = -a * 5; return o;
    },
    // Sticks that nobody can see: quick hits in front, then a crash to the side.
    drums(t) {
      const o = rest(), u = loop(t, 2.4), c = key(u, [[1.7, 0], [1.9, 1], [2.1, 1], [2.4, 0]]), l = max(0, sin(t * 15)) * (1 - c), q = max(0, -sin(t * 15)) * (1 - c), b = beat(t, .6); o.hy = 7 + abs(b) * 3; o.pitch = 9 - c * 6; o.nod = b * 7 - c * 12; o.tw = beat(t, 1.2) * 9 * (1 - c) + c * 26; o.lean = c * 6; o.L = mix([-24, 22 - l * 34, 44], [-6, -30, 46], c); o.R = mix([24, 22 - q * 34, 44], [64, -46, 24], c); if (u > 1.95 && u < 2.12) o.R[1] += 22;
      o.eL = [-1, .5, -.2]; o.eR = [1, .5, -.2]; o.lf = [-24, 0, 0]; o.rf = [24, abs(b) * 5, 4]; o.ra = -abs(b) * 10; o.kL = [-.7, 0, 1]; o.kR = [.7, 0, 1]; return o;
    },
    guitar(t) {
      const o = rest(), s = beat(t, .32), b = beat(t, .64), solo = key(loop(t, 5.1), [[2.4, 0], [2.8, 1], [4.6, 1], [5.1, 0]]); o.L = [-58 + solo * 12 + beat(t, 1.28) * 7, 2 - solo * 20, 26]; o.R = [16, 42 + s * 12, 36]; o.eL = [-.7, 1, -.2]; o.eR = [1, .1, -.6]; o.reach = 1.12; o.pitch = 6 - solo * 24; o.nod = b * 9 - solo * 12; o.lean = -4 - solo * 4; o.tw = -10; o.hy = 8 + abs(b) * 4 + solo * 8; o.hx = b * 3; o.tilt = b * 5; o.lf = [-27, 0, 0]; o.rf = [27, solo * 3, 6]; o.kL = [-.8, 0, 1]; o.kR = [.8, 0, 1]; o.open = solo * .5; return o;
    },
    // Hips go round and round while both arms make waves to one side, then to the other.
    hula(t) {
      const o = rest(), w = t / 1.1 * TAU, side = -cos(loop(t, 6.6) / 6.6 * TAU), s = max(-1, min(1, side * 3)), v = q => sin(t * 5.5 + q) * 9; o.hx = cos(w) * 10; o.hz = sin(w) * 7; o.hr = cos(w) * 8; o.ht = sin(w) * 12; o.hy = 6 + sin(w) * 2; o.lean = -cos(w) * 5; o.bend = -cos(w) * 9; o.turn = s * 26; o.tilt = s * 6; o.tw = s * 10;
      o.reach = 1.12; o.R = mix([-14, 6 + v(1), 44], [76, 4 + v(0), 14], (s + 1) / 2); o.L = mix([-76, 4 + v(0), 14], [14, 6 + v(1), 44], (s + 1) / 2); o.eL = [-1, .7, 0]; o.eR = [1, .7, 0]; o.lf = [-15, 0, 0]; o.rf = [15, 0, 0]; o.kL = [-.5 + cos(w) * .5, 0, 1]; o.kR = [.5 + cos(w) * .5, 0, 1]; return o;
    },
    // Wings flap, the head pecks, the tail wiggles.
    chicken(t) {
      const o = rest(), u = loop(t, 3.2); o.fold = 1; const wig = key(u, [[1.6, 0], [1.75, 1], [3, 1], [3.2, 0]]), f = sin(t * 15) * (1 - wig * .3), b = beat(t, .8); both(o, m => [m * 27, 2 + f * 4, 16]); o.eL = [-1, -.1 - f * .7, -.1]; o.eR = [1, -.1 - f * .7, -.1]; o.reach = .96; o.hy = 9 + abs(b) * 4 + wig * 9; o.pitch = 12 + wig * 8; o.nod = max(0, sin(t * 7.8)) * 15 * (1 - wig) - 8; o.hx = wig * sin(t * 17) * 8; o.ht = wig * sin(t * 17) * 16; o.kL = [-.9, 0, 1]; o.kR = [.9, 0, 1];
      const l = max(0, b) * (1 - wig), r = max(0, -b) * (1 - wig); o.lf = [-19, l * 15, l * 8]; o.rf = [19, r * 15, r * 8]; o.la = l * -14; o.ra = r * 14; return o;
    },
    // Running on the spot: one knee comes up while the other foot slides back.
    running(t) {
      const o = rest(), P = .92, foot = q => { const v = loop(t / P + q, 1); return v < .5 ? { z: mix(16, -20, ease(v * 2)), h: 0 } : { z: mix(-20, 16, ease(v * 2 - 1)), h: sin((v - .5) * TAU) * 26 }; }, l = foot(0), r = foot(.5), s = sin(t / P * TAU), turn = loop(t, 7.36) < 3.68 ? 1 : -1; o.yaw = turn * 52; o.pitch = 11; o.hy = 7 - abs(s) * 4; o.lf = [-9, l.h, l.z]; o.rf = [9, r.h, r.z]; o.kL = [-.1, 0, 1]; o.kR = [.1, 0, 1]; o.lt = o.rt = 16; o.tw = s * 10; o.nod = 2;
      o.L = [-32, 24 - s * 10, 22 + s * 26]; o.R = [32, 24 + s * 10, 22 - s * 26]; o.eL = [-.4, .6, -1]; o.eR = [.4, .6, -1]; return o;
    },
    // Front crawl on dry land, with a breath to the side.
    swim(t) {
      const o = rest(), w = t / 1.5 * TAU, arm = (m, q) => { const c = cos(w + q), s = sin(w + q); return [m * (36 + max(0, -c) * 22), -6 - s * 52, 14 + c * 48]; }, air = max(0, sin(t / 3 * TAU)) ** 3, k = beat(t, .5); o.yaw = 24; o.pitch = 26; o.nod = -14; o.L = arm(-1, 0); o.R = arm(1, PI); o.eL = [-1, -.3, -.4]; o.eR = [1, -.3, -.4]; o.reach = 1.2; o.tw = sin(w) * 20; o.turn = air * 46; o.tilt = air * 10; o.open = air * .7; o.hx = sin(w) * 4; o.hy = 7; o.bend = sin(w) * 4; o.lf = [-18, max(0, k) * 7, 0]; o.rf = [18, max(0, -k) * 7, 0]; return o;
    },
    // Shows off the muscles: both arms up, fists on the hips, then one side at a time.
    flex(t) {
      const o = rest(), k = l => key(loop(t, 6), l.map((v, i) => [i * 1.5, v]).concat([[6, l[0]]]), .34), pump = max(0, sin(t * 8.4)) * 3, up = m => [m * 50, -34 + pump, 14], hip = m => [m * 34, 44, 14], fwd = m => [m * 10, 22, 42]; o.L = k([up(-1), hip(-1), up(-1), fwd(-1)]); o.R = k([up(1), hip(1), fwd(1), up(1)]); o.eL = k([[-1, .3, 0], [-1, -.2, 0], [-1, .3, 0], [-1, .2, 0]]); o.eR = k([[1, .3, 0], [1, -.2, 0], [1, .2, 0], [1, .3, 0]]); o.reach = 1.12;
      o.turn = k([0, 0, -30, 30]); o.tw = k([0, 0, 16, -16]); o.pitch = -5; o.hy = k([3, 1, 6, 6]) - pump * .4; o.lean = k([0, 0, 6, -6]); o.nod = k([-4, -8, 4, 4]); o.lf = [-25, 0, 0]; o.rf = [25, 0, 0]; o.kL = [-.7, 0, 1]; o.kR = [.7, 0, 1]; return o;
    },
    // Deep down on one leg, kicking out the other.
    kicks(t) {
      const o = rest(), P = .56, m = Math.floor(t / P) % 2 ? 1 : -1, k = sin(loop(t, P) / P * PI); o.hy = 28 - (1 - k) * 5; o.y = -(1 - k) * 5; o.pitch = -4; o.lf = m < 0 ? [-18 - k * 32, k * 17, k * 30] : [-15 + k * 9, 0, 0]; o.rf = m > 0 ? [18 + k * 32, k * 17, k * 30] : [15 - k * 9, 0, 0]; o.la = m < 0 ? k * 34 : 0; o.ra = m > 0 ? -k * 34 : 0; o.kL = [-1, 0, .7]; o.kR = [1, 0, .7]; o.lean = -m * k * 5; o.hx = -m * k * 5;
      o.L = [13, 12, 36]; o.R = [-13, 16, 40]; o.eL = [-1, .1, .1]; o.eR = [1, .1, .1]; o.nod = -4; o.tilt = m * k * 4; return o;
    },
    cartwheel(t) {
      const o = rest(), u = loop(t, 2.7), m = loop(t, 5.4) < 2.7 ? 1 : -1, r = key(u, [[.5, 0], [1.75, 1]]), up = key(u, [[.05, 0], [.4, 1], [1.8, 1], [2.3, 0]]), w = sin(min(1, r) * PI); o.k = .82; o.pv = 166; o.y = 19; o.roll = m * 360 * r; o.x = m * (-24 + 48 * r) * up; o.reach = 1 + .5 * up; both(o, q => mix([q * 49, 50, 2], [q * 40, -88, 4], up)); o.eL = [-1, .3, 0]; o.eR = [1, .3, 0]; o.lf = [-18 - w * 30, w * 8, 0]; o.rf = [18 + w * 30, w * 8, 0]; o.la = w * 26; o.ra = -w * 26; o.sh = 1 + w * .3; o.lean = -m * (up - w) * 6; o.kL = [-1, 0, .4]; o.kR = [1, 0, .4]; return o;
    },
    // Up on the hands, a few steps like that, and down again.
    handstand(t) {
      const o = rest(), u = loop(t, 5), up = key(u, [[.3, 0], [1, 1], [4, 1], [4.6, 0]]), on = key(u, [[.8, 0], [1.2, 1], [3.8, 1], [4.1, 0]]), s = sin(u * 5.2) * on, low = key(u, [[0, 0], [.25, 14], [.6, 0], [4.4, 0], [4.7, 12], [5, 0]]), c = beat(t, 1.8) * on; o.roll = 180 * up; o.pv = 162; o.k = 1 - .18 * sin(up * PI) - .06 * up; o.y = 5 * up; o.reach = 1 + .5 * up; both(o, m => mix([m * 49, 50, 2], [m * 32, -92 + max(0, m * s) * 13, 4], up)); o.eL = [-1, .2, 0]; o.eR = [1, .2, 0]; o.x = s * 5; o.bend = s * 6; o.nod = -18 * up; o.hy = low; o.pitch = low;
      o.lf = [-16 - max(0, c) * 24, max(0, -c) * 26, max(0, -c) * 8]; o.rf = [16 + max(0, -c) * 24, max(0, c) * 26, max(0, c) * 8]; o.la = 30 * on; o.ra = -30 * on; o.sh = 1.1; return o;
    },
    // Sits cross-legged in the air with the hands on the knees and the eyes closed, and bobs up and down.
    float(t) {
      const o = rest(), b = beat(t, 3.4), a = key(t, [[0, 0], [1.5, 1]]), c = key(t, [[.25, 0], [1.5, 1]]); o.y = -a * (11 + b * 6); o.sh = 1 - a * (.3 + b * .05); o.hy = 1 + a * 6; o.lt = o.rt = 65 - c * 215;
      o.lf = mix([-18, 0, 0], [9, 43, 38], c); o.rf = mix([18, 0, 0], [-9, 47, 22], c); o.lf[2] += sin(c * PI) * 10; o.kL = mix([-.35, 0, 1], [-1, -.12, .25], c); o.kR = mix([.35, 0, 1], [1, -.12, .25], c); o.la = c * 6; o.ra = c * -6;
      both(o, m => mix([m * 49, 50, 2], [m * 47, 41 + b * .8, 24], a)); o.eL = [-1, .2, -.3]; o.eR = [1, .2, -.3]; o.shut = key(t, [[.5, 0], [1, 1]]); o.nod = 3 + b * 2; o.tilt = beat(t, 6.8) * 2; return o;
    },
    // Knees bent, side-on, arms out to keep the balance on a wave.
    surf(t) {
      const o = rest(), a = beat(t, 2.6), b = beat(t, 1.3), c = beat(t, 5.2); o.yaw = 58; o.turn = -44; o.hy = 15 + b * 4; o.y = -max(0, a) * 6; o.lean = a * 9; o.bend = -a * 12; o.hr = a * 5; o.pitch = 9 + b * 4; o.tw = -12 + a * 12; o.hx = -a * 6; o.lf = [-29, 0, 2]; o.rf = [29, 0, -2]; o.lt = 40; o.rt = 60; o.kL = [-1, 0, .7]; o.kR = [1, 0, .7]; o.la = a * 5; o.ra = a * 5;
      o.L = [-76, 8 - a * 20, 14 + c * 6]; o.R = [76, 2 + a * 22, 10 - c * 8]; o.eL = [-.4, .8, -.3]; o.eR = [.4, .8, -.3]; o.reach = 1.12; o.tilt = -a * 6; o.nod = 2; return o;
    },
    // One palm up, the other brushes over it again and again: money for everyone.
    rain(t) {
      const o = rest(), P = .42, q = loop(t, P) / P, s = q < .4 ? ease(q / .4) : 1 - ease((q - .4) / .6), b = beat(t, 1.68), n = Math.floor(t / 3.36) % 2 ? -1 : 1, d = key(loop(t, 3.36), [[0, 0], [.3, 1], [3.06, 1], [3.36, 0]]); o.hx = b * 7; o.hy = 6 + abs(b) * 4; o.hr = b * 5; o.bend = -b * 7; o.tilt = b * 6; o.nod = -5 + s * 6; o.turn = n * d * 16; o.tw = n * d * 12; o.pitch = -3;
      const palm = m => mix([m * 40, 34, 22], [m * 10, 25, 40], d), brush = m => mix([m * 40, 34, 22], [m * (5 + s * 32), 7 - s * 15, 42 + s * 8], d); if (n > 0) { o.L = palm(-1); o.R = brush(1); } else { o.R = palm(1); o.L = brush(-1); } o.eL = [-1, .6, 0]; o.eR = [1, .6, 0]; o.reach = 1.06;
      o.lf = [-22, max(0, b) * 5, 0]; o.rf = [22, max(0, -b) * 5, 0]; o.la = -max(0, b) * 9; o.ra = max(0, -b) * 9; o.kL = [-.6, 0, 1]; o.kR = [.6, 0, 1]; return o;
    },
    // Takes off with a fist in the air and flies, leaning into the curves.
    fly(t) {
      const o = rest(), u = loop(t, 6.4), a = key(u, [[.45, 0], [1, 1], [5.3, 1], [5.8, 0]]), low = key(u, [[0, 0], [.4, 17], [.6, 0], [5.6, 0], [5.95, 18], [6.4, 0]]), s = beat(u - 1, 2.15) * a, b = beat(t, 1.1); o.y = -a * (44 + b * 3); o.sh = 1 - a * .45; o.hy = low; o.yaw = a * 42; o.pitch = low * .9 + a * 42; o.curl = a * 8; o.nod = -a * 38; o.lean = s * 10; o.bend = s * 9; o.tilt = s * 4; o.x = s * 12; o.k = 1 - a * .1; o.reach = 1 + a * .4;
      o.R = mix([49, 50, 2], [29, -84, 14], a); o.L = mix([-49, 50, 2], [-34, 45, 8], a); o.eR = [1, .3, -.3]; o.eL = [-1, .1, -.3]; o.lf = mix([-18, 0, 0], [-10, 3, -40 + b * 3], a); o.rf = mix([18, 0, 0], [10, 9, -34 - b * 3], a); o.la = o.ra = -50 * a; o.lt = o.rt = 65 - a * 50; o.kL = [-.35, 0, 1]; o.kR = [.35, 0, 1]; return o;
    },
    // Swings a rope over the head, throws it and pulls it in.
    lasso(t) {
      const o = rest(), u = loop(t, 5.2), up = key(u, [[0, 0], [.4, 1], [3.1, 1], [3.35, 0], [5, 0], [5.2, 0]]), th = key(u, [[3.05, 0], [3.3, 1], [3.75, 1], [4.1, 0]]), pull = key(u, [[3.7, 0], [4.1, 1], [4.8, 1], [5.2, 0]]), w = t * 9.5, tug = pull * max(0, sin(t * 9)), b = beat(t, .66) * up;
      o.R = [49, 50, 2]; o.R = mix(o.R, [50 + cos(w) * 15, -82 + sin(w) * 4, 8 + sin(w) * 15], up); o.R = mix(o.R, [26, -16, 74], th); o.R = mix(o.R, [25, 24, 40 - tug * 18], pull); o.L = mix([-49, 50, 2], [-35, 46, 11], max(up, th)); o.L = mix(o.L, [-7, 26, 54 - tug * 18], pull); o.eR = [1, .4, -.2]; o.eL = [-1, .1, -.2]; o.reach = 1 + max(up * .5, th * .3, pull * .1);
      o.hx = cos(w) * -3 * up; o.hz = sin(w) * -2 * up; o.hy = 6 + abs(b) * 4 + pull * 7; o.pitch = th * 16 - pull * 12 - tug * 4; o.tw = -th * 22 + up * 6; o.nod = -up * 5 + pull * 6; o.lf = [-23, 0, th * 8 + pull * 9]; o.rf = [23, max(0, b) * 5, -th * 5]; o.kL = [-.8, 0, 1]; o.kR = [.8, 0, 1]; o.lean = -pull * 4; return o;
    },
    // The hands move around a ball of light, and then it bursts.
    magic(t) {
      const o = rest(), u = loop(t, 5), a = key(u, [[0, 0], [.5, 1], [3.1, 1], [3.45, 0]]), low = key(u, [[2.6, 0], [3.15, 1], [3.4, 0]]), up = key(u, [[3.15, 0], [3.45, 1], [4.4, 1], [5, 0]]), w = t * 3.4, s = beat(t, 2.4) * a;
      both(o, m => mix(mix([m * 49, 50, 2], [m * (17 + 5 * cos(w)) + 7 * sin(w * .5), 14 + m * sin(w) * 15 + low * 16, 45 - m * cos(w) * 4], a), [m * (62 + 5 * sin(t * 11)), -72 + 4 * cos(t * 11 + m), 16], up)); o.eL = [-1, .5, 0]; o.eR = [1, .5, 0]; o.reach = 1.04 + up * .45; o.hx = s * 6; o.hy = 4 + low * 14; o.bend = -s * 6; o.tilt = s * 7; o.turn = s * 9; o.nod = a * 8 + low * 6 - up * 15; o.pitch = a * 4 + low * 14 - up * 6; o.y = -key(u, [[3.2, 0], [3.42, 1], [3.7, 0]]) * 16;
      o.lf = [-20, 0, 0]; o.rf = [20, 0, 0]; o.lf[1] = o.rf[1] = 0; o.kL = [-.6, 0, 1]; o.kR = [.6, 0, 1]; o.open = up * .45; return o;
    },
    // Rows a boat: leans in, pulls the oars and rests for a moment.
    row(t) {
      const o = rest(), u = loop(t, 1.9), d = key(u, [[0, 0], [.75, 1], [1.05, 1], [1.9, 0]]), h = u < .9 ? 0 : sin(min(1, (u - .9) / .95) * PI), n = beat(t, 7.6) * 3; o.hy = 31 - d * 2; o.hz = -10 - d * 6; o.pitch = 30 - d * 46; o.curl = 14 - d * 12; o.nod = -18 + d * 26; o.lean = n; o.tilt = -n; o.yaw = 26; both(o, m => [m * (17 + d * 13), 22 + d * 4 - h * 13, 58 - d * 24]); o.eL = [-1, .3, -.6]; o.eR = [1, .3, -.6]; o.reach = 1.12;
      o.lf = [-17, 0, 17]; o.rf = [17, 0, 17]; o.la = o.ra = 0; o.kL = [-.45, -.3, 1]; o.kR = [.45, -.3, 1]; o.lt = o.rt = 30; return o;
    },
    // Breathes in, leans forward and roars like a dragon, with wings for arms.
    roar(t) {
      const o = rest(), u = loop(t, 4.2), inn = key(u, [[0, 0], [1, 1], [1.35, 1], [1.6, 0]]), out = key(u, [[1.35, 0], [1.65, 1], [3.3, 1], [4, 0]]), sh = sin(t * 34) * out, f = sin(t * 5.6) * inn, sw = sin((u - 1.65) * 1.9) * out;
      both(o, m => mix(mix([m * 49, 50, 2], [m * 72, -30 + f * 20, 0], inn), [m * 74, 4 + sin(t * 9) * 9, -22], out)); o.eL = [-1, -.2, -.3]; o.eR = [1, -.2, -.3]; o.reach = 1 + .24 * max(inn, out); o.hy = 4 - inn * 3 + out * 9; o.hz = -out * 8; o.pitch = -inn * 15 + out * 34; o.nod = -inn * 13 - out * 24; o.turn = sw * 26; o.tw = sw * 10; o.tilt = sh * 1.6; o.open = out + inn * .25; o.shut = inn * .6;
      o.lf = [-24, 0, -out * 4]; o.rf = [24, out * 0, out * 12]; o.kL = [-.9, 0, 1]; o.kR = [.9, 0, 1]; return o;
    },
    // Charges up with a hand in the sky, then throws a bolt of lightning.
    thunder(t) {
      const o = rest(), T = 3.3, u = loop(t, T), m = loop(t, T * 2) < T ? 1 : -1, up = key(u, [[0, 0], [.5, 1], [1.7, 1], [2.02, 0]]), th = key(u, [[1.78, 0], [2.02, 1], [2.6, 1], [3.2, 0]]), z = sin(t * 40) * up * key(u, [[.5, 0], [1.6, 1]]); const a = mix(mix([m * 49, 50, 2], [m * 48 + z, -86, -2], up), [m * 6, 12, 74], th), b = mix(mix([-m * 49, 50, 2], [-m * 52, 14, 40], up), [-m * 52, 34, -26], th);
      if (m > 0) { o.R = a; o.L = b; } else { o.L = a; o.R = b; } o.eL = [-1, .4, -.3]; o.eR = [1, .4, -.3]; o.reach = 1.02 + up * .48 + th * .24; o.tw = m * (up * 20 - th * 34); o.turn = -m * (up * 12 - th * 26); o.pitch = -up * 9 + th * 20; o.lean = -m * up * 5; o.nod = -up * 9; o.hy = 3 + up * 5 + th * 9; o.hz = -up * 5 + th * 5; o[m > 0 ? 'lf' : 'rf'] = [-m * 21, up * 6 * (1 - th), up * 9 + th * 11]; o[m > 0 ? 'rf' : 'lf'] = [m * 23, 0, -(up + th) * 7]; o.kL = [-.7, 0, 1]; o.kR = [.7, 0, 1]; o.open = th * .5; return o;
    },
    // Hops over a rope that the wrists swing around, on both feet and then on one at a time.
    skip(t) {
      const o = rest(), P = .56, u = loop(t, P) / P, hop = sin(u * PI), w = (u + .5) * TAU, one = loop(t, P * 16) >= P * 8, n = Math.floor(t / P) % 2 ? 1 : -1, k = one ? hop : 0; o.y = -hop * 19; o.sh = 1 - hop * .25; o.hy = 6 - hop * 5; o.nod = -2 + hop * 3; both(o, m => [m * (52 + 3 * cos(w)), 35 + 8 * sin(w), 13 + 10 * cos(w)]); o.eL = [-.8, .3, -.7]; o.eR = [.8, .3, -.7];
      o.lf = [-13, n < 0 ? k * 17 : 0, n < 0 ? -k * 12 : 0]; o.rf = [13, n > 0 ? k * 17 : 0, n > 0 ? -k * 12 : 0]; o.la = -hop * 18; o.ra = hop * 18; o.tilt = beat(t, P * 4) * 3; return o;
    },
    // Two punches and a high kick, with a proper guard in between.
    karate(t) {
      const o = rest(), u = loop(t, 4.4), p1 = key(u, [[.5, 0], [.64, 1], [.95, 1], [1.15, 0]]), p2 = key(u, [[1.15, 0], [1.3, 1], [1.62, 1], [1.85, 0]]), k = key(u, [[2.1, 0], [2.42, 1], [2.8, 1], [3.15, 0]]), g = key(u, [[0, 0], [.35, 1], [3.7, 1], [4.3, 0]]);
      const guard = m => mix([m * 49, 50, 2], [m * 23, m > 0 ? 2 : 12, m > 0 ? 34 : 44], g); o.L = mix(guard(-1), [-6, -2, 82], p1); o.R = mix(guard(1), [6, -2, 82], p2); o.R = mix(o.R, [58, 26, -8], k); o.L = mix(o.L, [-34, 0, 32], k); o.eL = [-1, .6, -.2]; o.eR = [1, .6, -.2]; o.reach = 1 + .22 * max(p1, p2); o.yaw = g * -24; o.tw = p1 * 26 - p2 * 26 - k * 12; o.turn = g * 16 - p1 * 20 + p2 * 20; o.pitch = g * 5 - k * 17; o.lean = -k * 13; o.hx = -k * 7; o.hy = g * 9 + (p1 + p2) * 3 - k * 7; o.nod = -k * -8;
      o.lf = [-18 - g * 6 + k * 14, 0, g * 9 - k * 9]; o.rf = mix([18 + g * 6, 0, -g * 9], [44, 78, 38], k); o.kL = [-.6, 0, 1]; o.kR = [.7, -.2 * k, 1]; o.ra = -k * 48; o.open = max(p1, p2, k) * .45; return o;
    },
    // Lifts something very heavy: down, up to the chest, over the head, shaking, and drops it.
    lift(t) {
      const o = rest(), u = loop(t, 6), d = key(u, [[0, 0], [.7, 1], [1.2, 1], [1.8, 0], [4.7, 0], [5.05, .7], [5.6, 0]]), c = key(u, [[1.2, 0], [1.85, 1], [2.5, 1], [2.95, 0]]), up = key(u, [[2.5, 0], [2.95, 1], [4.35, 1], [4.7, 0]]), z = sin(t * 31) * up, dip = key(u, [[2.1, 0], [2.45, 1], [2.75, 0]]), end = key(u, [[4.35, 0], [4.7, 1], [5.3, 0]]);
      both(o, m => { let q = mix([m * 49, 50, 2], [m * 34, 64, 40], max(d, end)); q = mix(q, [m * 32, 6, 34], c); return mix(q, [m * 52, -82 + z * 1.5, 8], up); }); o.eL = [-1, .5, -.2]; o.eR = [1, .5, -.2]; o.reach = 1 + .14 * max(d, end) + .5 * up; o.hy = 2 + d * 24 + dip * 14 + z * .7 + end * 4; o.hz = -d * 12; o.pitch = d * 36 - c * 5 - up * 3; o.nod = -d * 15 - up * 9; o.shut = key(u, [[2.55, 0], [2.7, .7], [4.2, .7], [4.4, 0]]); o.open = up * .3;
      o.lf = [-26, 0, 0]; o.rf = [26, 0, 0]; o.kL = [-1, 0, .8]; o.kR = [1, 0, .8]; o.lean = z * .8; return o;
    },
    // Quick feet: heels and toes turn in and out while the whole body glides from side to side.
    shuffle(t) {
      const o = rest(), P = .5, s = beat(t, P * 2), g = beat(t, P * 8), dir = cos(t / P / 8 * TAU), k = max(0, s), q = max(0, -s); o.x = g * 20; o.hy = 7 - abs(s) * 3; o.lean = dir * 6; o.bend = -dir * 5; o.tilt = -dir * 5; o.hr = s * 4; o.tw = s * 9; o.lt = o.rt = 65; o.lt = 40 + s * 45; o.rt = 40 - s * 45; o.lf = [-16 - k * 6, k * 11, k * 3]; o.rf = [16 + q * 6, q * 11, q * 3]; o.la = -k * 14; o.ra = q * 14; o.kL = [-.5 + s * .5, 0, 1]; o.kR = [.5 + s * .5, 0, 1];
      o.L = [-40 - s * 8, 24 + s * 13, 28 - s * 12]; o.R = [40 - s * 8, 24 - s * 13, 28 + s * 12]; o.eL = [-1, .5, -.5]; o.eR = [1, .5, -.5]; o.nod = abs(s) * 5 - 2; return o;
    },
    // Arms straight ahead, dragging one foot after the other.
    zombie(t) {
      const o = rest(), P = 1.8, s = beat(t, P), v = beat(t, P / 2), l = max(0, s), r = max(0, -s); o.lean = s * 8; o.bend = -s * 5; o.hx = s * 6; o.hy = 4 + abs(s) * 3; o.pitch = 7 + v * 2; o.tilt = -s * 14; o.nod = 5 + v * 3; o.turn = beat(t, P * 2) * 12; o.tw = s * 8; o.L = [-20 + s * 3, 0 + v * 5, 74]; o.R = [20 + s * 3, -7 - v * 5, 72]; o.eL = [-1, .6, 0]; o.eR = [1, .6, 0]; o.reach = 1.16; o.lf = [-17, l * 11, l * 10 - 4]; o.rf = [17, r * 7, r * 12 - 3]; o.la = l * 12; o.ra = r * 14; o.lt = 80; o.rt = 40; o.open = .35 + .2 * v; o.shut = .35; return o;
    },
    // Up on one toe, two turns with the arms in a ring, then a leg stretched out behind.
    ballet(t) {
      const o = rest(), u = loop(t, 5.2), g = key(u, [[.5, 0], [2.4, 1]]), up = key(u, [[.2, 0], [.6, 1], [2.3, 1], [2.7, 0]]), a = key(u, [[2.7, 0], [3.3, 1], [4.5, 1], [5.1, 0]]); o.yaw = 720 * g; o.y = -up * 6; o.hy = key(u, [[0, 1], [.25, 9], [.6, 0], [2.4, 0], [2.7, 7], [3.2, 0]]); both(o, m => add(mix([m * 49, 50, 2], [m * 25, -76, 14], up), [m, 0, 0], sin(up * PI) * 42)); o.reach = 1 + up * .35 + a * .2; o.eL = [-1, .3, .3]; o.eR = [1, .3, .3]; o.rf = mix(mix([18, 0, 0], [3, 33, 9], up), [62, 46, -8], a); o.lf = mix(mix([-18, 0, 0], [-1, 0, 0], up), [-4, 0, 0], a); o.kR = [1, 0, .4]; o.la = -18 * up; o.ra = 30 * up - 40 * a;
      o.lean = -a * 21; o.hx = -a * 3; o.L = mix(o.L, [-80, -34, 12], a); o.R = mix(o.R, [66, 0, -4], a); o.tilt = a * 10; return o;
    },
  };
  const BITES = [2.9, 4.2, 5.5, 6.8];
  const typing = t => t > 2.5 && t < 9.2 && !(t > 5.4 && t < 6.5);
  // Small things to do in between: petting, and what a character does when nothing has happened for a while. [seconds, pose]
  const EXTRA = {
    // Draws on the board that stands to the right.
    draw: [1.7, t => {
      const o = EM.idle(t), w = key(t, [[0, 0], [.3, 1], [1.35, 1], [1.7, 0]]); o.yaw = 46 * w; o.turn = 12 * w; o.nod = -5 * w; o.lean = 4 * w; o.R = mix(o.R, [40 + 9 * sin(t * 11), -44 + 20 * sin(t * 6.5), 60], w); o.eR = [1, .4, -.2]; o.reach = 1 + .25 * w; return o;
    }],
    pet: [2.1, t => {
      const o = rest(), w = key(t, [[0, 0], [.4, 1], [1.7, 1], [2.1, 0]]), rub = sin(max(0, t - .4) * 9.5) * key(t, [[.4, 0], [.6, 1], [1.5, 1], [1.7, 0]]); o.home = w; o.goal = w; o.rub = rub * 9; o.low = w; o.yaw = 0; o.nod = 6 * w; o.reach = 1 + .3 * w; o.eR = [1, -.2, .3]; o.eL = [-1, -.2, .3]; o.turn = 0; o.wob = rub * 2; return o;
    }],
    // Seen from behind: down on the knees, a look over the shoulder and quick pats, bouncing along.
    petBack: [2.5, t => {
      const o = rest(), w = key(t, [[0, 0], [.42, 1], [2, 1], [2.5, 0]]), p = max(0, sin((t - .42) / .3 * PI)) * (t > .42 && t < 1.9 ? 1 : 0); o.goal = w; o.low = w; o.dab = -p * 15; o.hy = w * (9 - p * 3); o.nod = 4 * w; o.wob = p * 4; o.reach = 1 + .36 * w; o.eR = [1, -.4, .1]; o.eL = [-1, -.4, .1]; o.hx = beat(t, .3) * w * 1.6; o.ht = beat(t, .6) * w * 9; o.look = w; return o;
    }],
    yawn: [5.4, t => {
      const o = rest(), w = key(t, [[.3, 0], [1.5, 1], [3.7, 1], [4.7, 0]]), y = key(t, [[.5, 0], [1.4, 1], [2.9, 1], [3.6, 0]]), s = key(t, [[1.4, 0], [2.1, 1], [2.8, -1], [3.5, 0]]); o.open = y; o.shut = key(t, [[.4, 0], [1, 1], [3.4, 1], [3.8, 0], [4.2, 0], [4.3, 1], [4.4, 0]]);
      o.nod = -10 * w; o.hy = 1 - w * 2; o.lean = s * 7; o.bend = s * 10; o.tilt = s * 5; o.hx = -s * 5; o.reach = 1 + .5 * w; both(o, m => key(t, [[0, [m * 49, 50, 0]], [.8, [m * 36, 8, 34]], [1.6, [m * 52, -78, 6]], [3.6, [m * 58, -74, 6]], [4.3, [m * 78, 4, 6]], [5.2, [m * 49, 50, 0]]])); o.eL = [-1, .4, 0]; o.eR = [1, .4, 0]; return o;
    }],
    // An itch on the head: the hand goes up and scratches in two bursts, the head leans into it.
    itchHead: [4.8, t => {
      const o = rest(), w = key(t, [[.2, 0], [.9, 1], [3.7, 1], [4.5, 0]]), on = key(t, [[.9, 0], [1.05, 1], [2, 1], [2.15, 0], [2.45, 0], [2.6, 1], [3.5, 1], [3.65, 0]]), s = sin(t * 24) * on;
      o.R = key(t, [[.2, [49, 50, 2]], [.55, [80, -14, 16]], [.9, [60, -72, 14]], [3.7, [60, -72, 14]], [4.1, [80, -14, 14]], [4.6, [49, 50, 2]]]); o.R = [o.R[0] - s * 2, o.R[1] + s * 7, o.R[2] + s * 2]; o.eR = [1, .5, .2]; o.reach = 1 + .42 * w; o.tilt = 5 * w + s * 1.2; o.nod = 4 * w; o.hx = 2 * w; o.bend = 3 * w; o.shut = key(t, [[1.1, 0], [1.3, .55], [3.4, .55], [3.7, 0]]); return o;
    }],
    // An itch on the arm: one arm comes forward and the other hand rubs up and down along it.
    itchArm: [4.6, t => {
      const o = rest(), w = key(t, [[.2, 0], [.9, 1], [3.5, 1], [4.3, 0]]), on = key(t, [[.9, 0], [1.1, 1], [2, 1], [2.15, 0], [2.4, 0], [2.55, 1], [3.3, 1], [3.45, 0]]), s = sin(t * 21) * on;
      o.L = mix([-49, 50, 2], [-22, 30, 44], w); o.eL = [-1, .2, .1]; o.R = mix([49, 50, 2], [-34 + s * 5, 19 - s * 5, 41 + s * 4], w); o.eR = [1, .3, .5]; o.reach = 1 + .16 * w; o.nod = 11 * w; o.turn = -13 * w; o.tilt = -4 * w; o.tw = -7 * w + s * .8; o.hy = w; return o;
    }],
    // The phone comes out of the back pocket: the hand goes behind the hip, where the body hides it, and brings the phone around. It goes back the same way.
    phone: [11.6, t => {
      const o = rest(), w = key(t, [[1.3, 0], [2, 1], [9.6, 1], [10.2, 0]]), dig = key(t, [[.1, 0], [.6, 1], [1.1, 1], [1.7, 0]]) + key(t, [[9.8, 0], [10.4, 1], [10.8, 1], [11.4, 0]]), type = typing(t) ? 1 : 0, tap = type * max(0, sin(t * 17)), side = type * sin(t * 5.3) * 5, think = key(t, [[5.4, 0], [5.7, 1], [6.3, 1], [6.6, 0]]);
      o.phone = t > .85 && t < 10.6 ? 1 : 0; o.nod = w * (15 - think * 22) + dig * 3; o.pitch = w * 3; o.hy = 1 + w; o.hx = w * 4 + dig * 5; o.tilt = w * 3 + think * 6 - dig * 5; o.tw = dig * 13; o.lean = -dig * 3; o.turn = -dig * 16; o.rf = [18 + w * 3, 0, w * 3];
      const wiggle = dig * sin(t * 15) * 1.6; o.L = key(t, [[0, [-49, 50, 0]], [.25, [-55, 48, -10]], [.65, [-24, 57, -27]], [1.05, [-24, 57, -27]], [1.4, [-54, 48, -8]], [2, [-9, 30, 44]], [9.5, [-9, 30, 44]], [10.05, [-54, 48, -8]], [10.4, [-24, 57, -27]], [10.75, [-24, 57, -27]], [11.1, [-55, 48, -10]], [11.5, [-49, 50, 0]]]); o.L = [o.L[0], o.L[1] + wiggle, o.L[2]];
      o.R = key(t, [[1.6, [49, 50, 0]], [2.2, [19, 24, 50]], [9.3, [19, 24, 50]], [9.9, [49, 50, 0]]]); o.R = [o.R[0] - side * w, o.R[1] + tap * 5 * w, o.R[2]]; o.eL = [-1, .6, -.2 - dig * .6]; o.eR = [1, .6, -.2]; return o;
    }],
    // Pushed: thrown back with waving arms, two quick steps to stay up, and forward again to the old place.
    stumble: [2.1, t => {
      const o = rest(), back = key(t, [[0, 0], [.18, .55], [.5, 1], [1.15, 1], [1.8, 0]]), fall = key(t, [[0, 0], [.16, 1], [.42, .75], [.7, -.35], [1, .15], [1.3, 0]]), wave = key(t, [[0, 0], [.14, 1], [.75, .8], [1.2, 0]]), spin = t * 15, wob = sin(t * 11) * key(t, [[0, 0], [.2, 1], [1.2, 0]]);
      o.home = 1; o.pv = 276; o.k = 1 - back * .13; o.y = -back * 9; o.sh = 1 - back * .13; o.pitch = -fall * 30; o.curl = fall * 16; o.nod = key(t, [[0, 0], [.12, 16], [.4, -12], [.75, 10], [1.2, 0]]); o.hz = fall * 6; o.hy = 2 + back * 5 + max(0, fall) * 5; o.hx = wob * 5; o.lean = wob * 7; o.bend = -wob * 6; o.tilt = -wob * 9; o.tw = wob * 12;
      both(o, m => mix([m * 49, 50, 0], [m * (56 + 8 * sin(spin + m)), -16 + 26 * cos(spin + m * .8), 22 + 10 * sin(spin * .8 + m)], wave)); o.eL = [-1, .5, -.2]; o.eR = [1, .5, -.2]; o.reach = 1 + .18 * wave;
      const up = (a, b) => t > a && t < b ? sin((t - a) / (b - a) * PI) : 0, l1 = up(.04, .3), r1 = up(.26, .54), l2 = up(.5, .72), r2 = up(1.2, 1.45), l3 = up(1.42, 1.7); o.lf = [-18 - back * 8, (l1 * 24 + l2 * 12 + l3 * 11), l1 * 22 + l3 * 12]; o.rf = [18 + back * 8, r1 * 20 + r2 * 11, r1 * 16 + r2 * 12]; o.la = -l1 * 16; o.ra = r1 * 14; o.open = key(t, [[0, 0], [.1, .55], [.6, .45], [1, 0]]); return o;
    }],
    // Pushed from behind: lurches away on one leg with the arms flung back, catches itself, and looks around to see who that was.
    trip: [3.1, t => {
      const o = rest(), go = key(t, [[0, 0], [.2, .6], [.62, 1], [2.3, 1], [2.9, 0]]), fall = key(t, [[0, 0], [.18, 1], [.5, .85], [.85, -.12], [1.1, 0]]), fling = key(t, [[0, 0], [.14, 1], [.55, .9], [1, 0]]), see = key(t, [[1, 0], [1.4, 1], [2.1, 1], [2.5, 0]]), hop = (a, b) => t > a && t < b ? sin((t - a) / (b - a) * PI) : 0, h1 = hop(.08, .34), h2 = hop(.36, .62), h3 = hop(.64, .86);
      o.pv = 276; o.k = 1 - go * .15; o.y = -go * 12 - (h1 + h2) * 5; o.sh = 1 - go * .15; o.pitch = fall * 36; o.curl = fall * 12; o.nod = -fall * 18; o.hy = 2 + fall * 7; o.lean = sin(t * 12) * fall * 7; o.tilt = -sin(t * 12) * fall * 8; both(o, m => mix([m * 49, 50, 0], [m * 66, -4 + 12 * sin(t * 15 + m), -34], fling)); o.eL = [-1, .2, .5]; o.eR = [1, .2, .5]; o.reach = 1 + .2 * fling;
      o.lf = [-18, h1 * 12 + h3 * 16, -h1 * 10 + h3 * 8]; o.rf = [18, fling * 27 + h2 * 6, -fling * 24]; o.la = -h1 * 20; o.ra = fling * 26; o.kL = [-.3, 0, 1]; o.kR = [.3, 0, 1]; o.tw = see * 42; o.turn = see * 74; o.ht = see * 16; o.R = mix(o.R, [34, 44, 12], see); o.eR = mix(o.eR, [1, -.2, -.3], see); return o;
    }],
    // Turned around while still stumbling: spins far too fast and sways with swirling eyes until the stars are gone.
    dizzy: [5, t => {
      const o = rest(), s = key(t, [[1.1, 0], [1.6, 1], [3.6, .8], [4.8, 0]]), w = t * 4.1, spin = min(1, t / 1.7), out = key(t, [[0, 0], [.25, 1], [1.2, 1], [1.8, 0]]); o.yaw = 1080 * (1 - (1 - spin) ** 2.2); o.dizzy = key(t, [[.7, 0], [1.2, 1], [4.2, 1], [4.7, 0]]); o.hx = sin(w) * 11 * s; o.hz = cos(w) * 7 * s; o.lean = sin(w + .5) * 11 * s; o.bend = -sin(w) * 9 * s; o.pitch = cos(w) * 8 * s; o.tilt = sin(w + 1.1) * 15 * s; o.nod = cos(w + 1) * 9 * s; o.hy = 3 + s * 6 + out * 3; o.roll = sin(w * .5) * 3 * s; o.open = s * .3;
      both(o, m => mix(mix([m * 49, 50, 2], [m * 78, 4, 0], out), [m * (52 + 9 * sin(w + m)), 26 + 13 * cos(w + m), 16], s)); o.reach = 1.06; o.eL = [-1, .4, 0]; o.eR = [1, .4, 0]; const a = max(0, sin(w)) * s, b = max(0, -sin(w)) * s; o.lf = [-18 + a * 13, a * 10 + out * max(0, sin(t * 16)) * 7, a * 9]; o.rf = [18 - b * 13, b * 10 + out * max(0, -sin(t * 16)) * 7, b * 9]; return o;
    }],
    // A taco from the pocket: a good look at it, four bites with plenty of chewing, and a rub over the belly.
    taco: [10.2, t => {
      const o = rest(), dig = key(t, [[.1, 0], [.6, 1], [1.1, 1], [1.7, 0]]), up = key(t, [[1.2, 0], [1.9, 1], [7.1, 1], [7.7, 0]]), eat = BITES.reduce((v, b) => max(v, key(t, [[b - .5, 0], [b - .06, 1], [b + .1, 1], [b + .55, 0]])), 0), last = BITES.findLast(b => b <= t), chew = last && t < last + 1.15 ? sin(min(1, (t - last) / 1.15) * PI) : 0, yum = key(t, [[7.7, 0], [8.2, 1], [9.4, 1], [9.9, 0]]), see = key(t, [[1.7, 0], [2, 1], [2.3, 1], [2.6, 0]]);
      o.eaten = t; o.snack = t > .85 && t < BITES[3] + .02 ? 1 : 0; o.hy = 1 + eat * 1.5 + abs(sin(t * 7)) * chew * 1.2; o.open = max(key(eat, [[.45, 0], [.85, 1]]) * (BITES.some(b => t > b - .5 && t < b) ? 1 : 0), chew * (.16 + .16 * sin(t * 15))); o.nod = eat * 9 + see * 12 - yum * 6 + chew * sin(t * 15) * 1.5; o.pitch = eat * 6 - yum * 4; o.tilt = -see * 7 + sin(t * 5) * yum * 6 + dig * 5; o.turn = dig * 16 + see * 12; o.tw = -dig * 13 - eat * 6; o.hx = -dig * 5 + sin(t * 5) * yum * 4; o.lean = dig * 3; o.shut = max(yum, chew * .8);
      const w = [sin(t * 9) * 11 * yum, cos(t * 9) * 8 * yum]; o.R = key(t, [[0, [49, 50, 0]], [.25, [55, 48, -10]], [.65, [24, 57, -27]], [1.05, [24, 57, -27]], [1.4, [54, 48, -8]], [2, [27, 6, 47]], [7.1, [27, 6, 47]], [7.8, [2, 36, 31]], [9.4, [2, 36, 31]], [10, [49, 50, 0]]]); o.R = mix(o.R, [14, -13, 54], eat); o.R = [o.R[0] + w[0], o.R[1] + w[1], o.R[2]]; o.L = mix([-49, 50, 0], [-32, 45, 18], up * .7); o.eR = [1, .45, -.2 - dig * .6]; o.eL = [-1, .2, -.4]; o.reach = 1 + .13 * eat; return o;
    }],
    // A tap while the rockets are on: they cough, then burn at full power. Up in a spiral with one fist first, over the top, and a wobbly way back down.
    rocket: [3.5, t => {
      const o = rest(), low = key(t, [[0, 0], [.2, 1], [.5, .8], [.66, 0]]), go = key(t, [[.45, 0], [.8, 1], [1.9, 1], [2.35, 0]]), fly = key(t, [[.45, 0], [.95, .8], [1.5, 1], [2.45, 0]]), back = key(t, [[2, 0], [2.3, 1], [2.7, .6], [3.4, 0]]), wob = sin(t * 13) * back; o.yaw = 1080 * key(t, [[.5, 0], [2.05, 1]]); o.burn = t < .5 ? .25 + .9 * abs(sin(t * 31)) * (t < .42 ? 1 : 0) : 1 + go * 1.1; o.k = 1 - .16 * fly; o.pv = 160;
      o.y = low * 9 - fly * 44 + back * 8; o.x = sin(key(t, [[.5, 0], [2.3, 1]]) * TAU) * 20; o.roll = sin(key(t, [[.6, 0], [2.2, 1]]) * TAU) * 24 + wob * 7; o.pitch = low * 12 - go * 5; o.nod = -go * 14 + low * 8; o.hy = low * 12; o.sh = 1 - fly * .3; o.shut = key(t, [[.08, 0], [.16, 1], [.4, 1], [.5, 0]]); o.open = max(go * .75, back * .5);
      o.R = mix(mix([49, 50, 2], [60, -88, 8], go), [66 + 6 * sin(t * 17), -6 + 18 * cos(t * 17), 16], back); o.L = mix(mix([-49, 50, 2], [-36, 44, 12], go), [-66 - 6 * sin(t * 17), -6 - 18 * cos(t * 17), 16], back); o.eL = [-1, .2, -.3]; o.eR = [1, .4, 0]; o.reach = 1 + go * .5; o.lf = [-15 - back * 6, go * 5 + max(0, wob) * 14, -go * 10]; o.rf = [15 + back * 6, go * 15 + max(0, -wob) * 14, -go * 16]; o.la = -go * 20; o.ra = go * 20; o.tilt = -wob * 9; return o;
    }],
    joy: [1.15, t => EM.cheer(t)],
    // A shake of the head with open hands.
    no: [1.5, t => { const o = rest(), w = key(t, [[0, 0], [.25, 1], [1.15, 1], [1.5, 0]]); o.turn = sin(t * 13) * 24 * w; o.nod = 7 * w; o.hy = 1 + w * 2; o.pitch = 3 * w; both(o, m => mix([m * 49, 50, 0], [m * 60, 18, 26], w)); o.eL = [-1, .7, 0]; o.eR = [1, .7, 0]; return o; }],
    // Walks into a scene from the side, then turns towards the other one. The place on the floor is st.away, counted down in put().
    walk: [1.7, t => {
      const o = rest(), P = .62, go = key(t, [[0, 1], [1.05, 1], [1.4, 0]]), foot = q => { const v = loop(t / P + q, 1); return v < .5 ? { z: mix(17, -17, v * 2), h: 0 } : { z: mix(-17, 17, ease(v * 2 - 1)), h: sin((v - .5) * TAU) * 13 }; }, l = foot(0), r = foot(.5), s = sin(t / P * TAU);
      o.side3 = go; o.pitch = 5 * go; o.hy = 1 + (2 - abs(s) * 3) * go; o.lf = mix([-18, 0, 0], [-10, l.h, l.z], go); o.rf = mix([18, 0, 0], [10, r.h, r.z], go); o.la = -l.h * go; o.ra = r.h * go; o.tw = s * 9 * go; o.L = mix([-49, 50, 0], [-44, 46, -s * 26], go); o.R = mix([49, 50, 0], [44, 46, s * 26], go); return o;
    }],
  };
  // Sounds that go with them: [seconds, sound]. Every time the thumb comes down on the phone there is a click.
  const CUES = { itchHead: [1.05, 1.4, 1.75, 2.6, 2.95, 3.3].map(t => [t, 'itch']), itchArm: [1.1, 1.45, 1.8, 2.5, 2.85, 3.15].map(t => [t, 'itch']), stumble: [[0, 'stumble']], trip: [[0, 'stumble'], [.4, 'pop']], petBack: [[0, 'pat']], dizzy: [[.9, 'dizzy']], phone: [[.7, 'pocket'], [9.25, 'sent'], [10.45, 'pocket']], taco: [[.7, 'pocket'], ...BITES.flatMap(b => [[b - .03, 'crunch'], [b + .4, 'chew'], [b + .75, 'chew']]), [8.2, 'yum']], rocket: [[0, 'sputter'], [.5, 'rocket'], [2.3, 'pop']] }; for (let t = PI / 2 / 17; t < 9.3; t += TAU / 17) if (typing(t)) CUES.phone.push([t, 'key']);
  // Between two poses: 0 is the first, 1 the second.
  const blend = (a, b, u) => { const o = { ...b }; for (const k in a) if (k !== 'props') o[k] = k in b ? mix(a[k], b[k], u) : a[k]; if (b.props && u < .99) o.props = b.props.map(([n, h, p, r, z, c]) => [n, h, p, r, Array.isArray(z) ? z.map(v => v * u) : z * u, c]); return o; };
  const POSTER = { idle: 0, cheer: .55, wave: .15, clap: .16, twist: .21, disco: .2, moonwalk: .6, stomp: 1, robot: .3, flip: 1, headspin: 1.6, spin: 2.7, dab: .8, floss: .3, worm: .9, bow: 1.2, salute: 1, jacks: .48, drums: 2, guitar: 3.4, hula: .8, chicken: .3, running: .3, swim: .5, flex: .6, kicks: .28, cartwheel: .95, handstand: 2, float: 2, ballet: 3.8, surf: .65, rain: 1.5, fly: 2.2, lasso: 1, magic: 3.8, row: .3, roar: 2.4, thunder: 1.2, skip: .28, karate: 2.6, lift: 3.6, shuffle: .25, zombie: .45 }; // the moment shown when motion is off

  /* ---------- Drawing ---------- */
  // The back of a hat: the same hat without the faces, badges and signs on its front, and closed where a face looks out.
  const backs = new Map();
  function hatBack(id, art, brim) {
    if (backs.has(id)) return backs.get(id); const box = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); box.setAttribute('style', 'position:absolute;width:200px;height:300px;left:-999px;top:0;visibility:hidden'); box.setAttribute('viewBox', '0 0 200 300'); box.innerHTML = art; document.body.append(box);
    let base = null, area = 0; const all = [...box.querySelectorAll('path,circle,rect,ellipse')].filter(e => !e.closest('defs,pattern,clipPath')).map(e => { const r = e.getBoundingClientRect(), solid = e.getAttribute('fill') !== 'none' && !e.getAttribute('opacity') && !e.getAttribute('fill-opacity'); if (solid && r.width * r.height > area) { area = r.width * r.height; base = r; } return [e, r, solid]; });
    if (base) for (const [e, r] of all) { const cy = r.top + r.height / 2, inside = r.left > base.left + 2 && r.right < base.right - 2 && r.top > base.top + 2 && r.bottom < base.bottom + 6; if (inside && r.width < base.width * .72 && r.width * r.height < area * .45 && cy > base.top + base.height * .12) e.remove(); }
    const big = base && all.find(x => x[1] === base)[0], fill = big && big.getAttribute('fill'), out = (brim > 900 && fill && fill !== 'none' ? `<path d="M50 82Q50 36 100 36T150 82V112Q146 134 100 134T50 112Z" fill="${fill}"/>` : '') + box.innerHTML; box.remove(); backs.set(id, out); return out;
  }
  // Hair seen from behind.
  function hairRear(style, c) {
    const C = '#' + c, D = shade(c, -.15), cap = b => `<path d="M49 94Q42 31 100 29 158 31 151 94L150 ${b - 12}Q${b > 118 ? 130 : 140} ${b} 100 ${b + 2}T50 ${b - 12}Z" fill="${C}"/>`, lines = `<path d="M80 46Q70 80 78 112M100 42V116M120 46Q130 80 122 112" fill="none" stroke="${D}" stroke-width="3" stroke-linecap="round"/>`;
    switch (style) {
      case 1: case 2: return cap(120) + lines;
      case 3: return [[56, 66, 15], [66, 46, 17], [84, 36, 18], [104, 34, 18], [124, 39, 18], [140, 54, 16], [148, 74, 13], [52, 88, 13], [76, 66, 19], [102, 60, 20], [126, 68, 19], [64, 96, 17], [90, 92, 20], [116, 94, 20], [140, 96, 16], [74, 114, 14], [100, 116, 15], [126, 114, 14]].map(([x, y, q], i) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${i % 3 ? C : D}"/>`).join('');
      case 4: return `<path d="M44 90Q40 28 100 28T156 90L162 156Q100 176 38 156Z" fill="${C}"/><path d="M78 48Q64 100 68 158M100 40V162M122 48Q136 100 132 158" fill="none" stroke="${D}" stroke-width="3.500" stroke-linecap="round"/>`;
      case 5: return cap(116) + `<path d="M60 104Q76 60 100 44 124 60 140 104M100 50V112" fill="none" stroke="${D}" stroke-width="3"/><circle cx="100" cy="26" r="20" fill="${C}"/><circle cx="100" cy="26" r="11" fill="none" stroke="${D}" stroke-width="3"/>`;
      case 6: return cap(116) + `<path d="M64 100Q78 70 100 62 122 70 136 100" fill="none" stroke="${D}" stroke-width="3"/>`;
      case 7: return `<path d="M85 60Q76 6 100 4T115 60L112 116Q100 128 88 116Z" fill="${C}"/><path d="M100 14V114" stroke="${D}" stroke-width="3"/>`;
      case 8: return `<circle cx="100" cy="74" r="66" fill="${C}"/><path d="M62 52q8-12 20-12M118 40q12 4 18 14M66 100q6 10 16 12M116 114q12-4 18-14M90 76q10-8 20 0" fill="none" stroke="${D}" stroke-width="4" stroke-linecap="round"/>`;
      case 9: return `<path d="M42 90Q38 28 100 28T158 90L156 128Q100 144 44 128Z" fill="${C}"/><path d="M78 46Q66 90 70 130M100 38V134M122 46Q134 90 130 130" fill="none" stroke="${D}" stroke-width="3.500" stroke-linecap="round"/>`;
      case 10: return `<path d="M40 92Q38 24 100 24T160 92L168 164Q100 188 32 164Z" fill="${C}"/><path d="M58 136Q100 158 142 136M52 152Q100 174 148 152" fill="none" stroke="${D}" stroke-width="3.500"/>`;
    } return '';
  }
  // The back of a shirt, in the same place as its front.
  function shirtBack(sh) {
    const { s, p, a, b, dk } = sh, B = '#' + b, line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    const own = { hoodie: `<path d="M70 134Q66 166 100 174 134 166 130 134Z" fill="${dk}"/><path d="M80 136Q80 156 100 160 120 156 120 136Z" fill="${shade(a, -.32)}"/>`, jacket: line('M68 160Q100 168 132 160', dk, 3.5) + `<path d="M80 133H120L118 142Q100 147 82 142Z" fill="${B}"/>`, polo: `<path d="M80 132H120L124 143Q100 150 76 143Z" fill="${B}"/>`, suit: `<path d="M82 132H118L120 141Q100 147 80 141Z" fill="${dk}"/>` + line('M100 184V210', dk, 3),
      robe: `<path d="M80 132H120L118 142Q100 148 82 142Z" fill="${B}"/>`, armor: `<path d="M58 158Q58 134 84 134L86 146Q70 148 68 160ZM142 158Q142 134 116 134L114 146Q130 148 132 160Z" fill="${shade(a, .12)}"/><path d="M76 148H124V184H76Z" fill="${shade(a, .25)}"/><path d="M100 148V184" stroke="${dk}" stroke-width="3"/><rect x="65" y="190" width="70" height="9" fill="${B}"/>`, vest: line('M76 140Q80 176 78 206M124 140Q120 176 122 206', dk, 3) }[s] || line('M84 137Q100 144 116 137', dk, 3.5);
    return own + (sh.em ? `<g transform="translate(100 180) scale(1.25)">${sh.em}</g>` : isEmblem(p) ? emblem(p, 100, s === 'hoodie' ? 192 : 176, s === 'hoodie' ? 1 : 1.7, b) : '');
  }
  const g = (n, x = '', at = '') => `<g data-j="${n}"${at}>${x}</g>`;
  // With WebGL the character is a 3D model (js/model.js): the drawing underneath only holds the pet and the places that can be tapped.
  const figs = new Map(); let figN = 0;
  function draw(a, o = {}) {
    if (!Model.start()) return flat(a, o); const id = 'f' + ++figN, F = Model.dress(a), name = (/\bem-(\w+)/.exec(o.cls) || [])[1] || 'idle'; figs.set(id, { F, o, a }); if (figs.size > 300) figs.delete(figs.keys().next().value);
    return `<span class="av rig m3 ${o.cls || ''}" data-em="${EM[name] ? name : 'cheer'}" data-fig="${id}"${HOVERS(a) ? ' data-hover="1"' : ''} aria-hidden="true"><canvas></canvas>${Depth.on(`<svg viewBox="0 -30 200 320"><path data-j="body" data-flat="" d="M60 30Q100 4 140 30L156 130 158 204 140 280H60L42 204 44 130Z" fill="#fff" opacity="0"/>${F.P && a.extra ? petOf(a) : ''}</svg>`)}</span>`;
  }
  const petOf = a => { const P = partsOf(a).pet; return P ? `<g class="mypet">${P}</g>` : ''; };
  function flat(a, o = {}) {
    const P = partsOf(a), { SK, dk, sh, ex, sleeve } = P, n = ++uid, pid = baseId(a.pants), ps = cut(pid).s, skirt = ps === 'skirt', robe = sh.s === 'robe', pants = drawPants(a.pants), shoe = drawShoes(a.shoes, 1), hairy = (P.hairBack || P.hairFront) && a.hair, long = sh.arm && !/Q60 158/.test(sh.arm), rear = hairy ? P.under(hairRear(a.hair, hairHex(a.hairC)), a.hair === 8) : '';
    const line = (y, c, w, y0 = 0) => `<path d="M0 ${y0}V${y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    // The parts of a limb in three layers, dark edge, color and light streak, so that both halves melt together at the joint.
    const limbs = (n, parts, c, w) => [[shade(c.slice(1), -.2), w, ''], [c, w * .72, 'm'], [shade(c.slice(1), .2), w * .26, 'h']].map(([q, v, s]) => parts.map(([k, y]) => g(n + k + s, line(y, q, v))).join('')).join('');
    const arm = k => g('a' + k, limbs('a' + k, [['1s', UP], ['2s', LOW - 3]], SK, 18) + (sh.arm ? limbs('a' + k, long ? [['1c', UP], ['2c', LOW - 14]] : [['1c', 17]], sleeve, 22) : '') + g('a' + k + 'h', `<path data-j="a${k}f" d="M0 0V20" stroke="${SK}" stroke-width="8" stroke-linecap="round"/><circle cy="1" r="10" fill="${SK}"/><ellipse cx="${k === 'L' ? 8 : -8}" cy="-3" rx="4.500" ry="6.500" fill="${SK}"/>`));
    const clip = (id, d, m) => `<clipPath id="${id}"><path d="${d}"${m > 0 ? ' transform="translate(200) scale(-1 1)"' : ''}/></clipPath>`;
    const leg = (k, m) => { const X = m < 0 ? -81 : -119, piece = (nm, d, y) => clip(nm + k + n, d, m) + `<g clip-path="url(#${nm}${k}${n})" transform="translate(${X} ${y})">${pants}</g>`; return g('l' + k, limbs('l' + k, [['1s', LEG], ['2s', LEG - 2]], SK, 20) + g('l' + k + 'o', shoe) + (skirt ? '' : (ps === 'shorts' ? '' : g('l' + k + 'k', `<circle r="14.500" fill="#${cut(pid).a}"/>`)) + g('l' + k + '1p', piece('t', 'M30 199H100V238.500H30ZM61 238A20 20 0 1 1 101 238 20 20 0 1 1 61 238Z', -HIP)) + (ps === 'shorts' ? '' : g('l' + k + '2p', piece('u', 'M30 238H100V290H30ZM61 239A20 20 0 1 1 101 239 20 20 0 1 1 61 239Z', -HIP - 32))))); };
    const hem = robe ? `<path data-j="rk" fill="${sh.fill}"/><path data-j="rh" fill="none" stroke="#${sh.b}" stroke-width="5"/><g data-j="belt"><rect x="-36" y="-20" width="72" height="11" fill="#${sh.b}"/></g><g data-j="ties"><path d="M-8-10-14 14M-3-10-2 16" stroke="#${sh.b}" stroke-width="6"/></g>` : '';
    const skirtIn = skirt ? `<defs>${(/<defs>(.*?)<\/defs>/s.exec(pants) || [])[1] || ''}</defs><path data-j="skt" fill="${(/<path d="M66 204H134L146 246Q100 258 54 246Z" fill="([^"]+)"/.exec(pants) || [])[1] || '#' + cut(pid).a}"/>${g('sd', pants.replace(/<path d="M66 204H134L146 246Q100 258 54 246Z"[^>]*>/, ''))}` : clip('pl' + n, 'M40 190H160V214L128 222 100 229 72 222 40 214Z') + `<g data-j="pp"><g clip-path="url(#pl${n})" transform="translate(-100 -206)">${pants}</g></g>`;
    const front = (robe ? sh.deco.replace(/<path d="M65 196H135L141 246[^>]*>/, '').replace(/<path d="M60 243[^>]*>/, '').replace(/<rect x="64.500" y="186"[^>]*>/, '').replace(/<path d="M92 196 86 220[^>]*>/, '') : sh.deco) + (P.bib ? drawPants(a.pants, 1) : '');
    const bibBack = P.bib ? (() => { const c = '#' + cut(pid).a, d = shade(cut(pid).a, -.18); return `<path d="M82 138 118 190M118 138 82 190" stroke="${d}" stroke-width="7"/><path d="M76 188H124V208H76Z" fill="${c}"/>`; })() : '';
    const seat = skirt || robe ? '' : g('seat', `<path d="M-26 8H-8V19Q-17 25-26 19ZM8 8H26V19Q17 25 8 19Z" fill="#000" opacity=".16"/>`);
    const ear = k => g('e' + k, `<circle r="10" fill="${SK}"/><circle r="5" fill="${dk}" data-j="i${k}"/>`), noEar = P.brim > 900 && a.hat || hairy && [4, 8, 9, 10].includes(a.hair);
    const hood = P.hat && P.brim > 900, head = g('sk', `<rect x="51" y="40" width="98" height="94" rx="44" fill="${SK}"/>`) + (noEar ? '' : ear('L') + ear('R')) + g('fc', P.face + g('dz', [79, 121].map((x, i) => `<g transform="translate(${x} 92)"><circle r="14" fill="#fff" stroke="#3a3a52" stroke-width="2"/>${g('d' + i, '<path d="M0 0Q3-4 6 0T0 7-8 0 0-10 11 0" fill="none" stroke="#5a4fb0" stroke-width="3" stroke-linecap="round"/>')}</g>`).join(''), ' style="display:none"')) + g('hf', P.hairFront) + `<clipPath id="hr${n}"><path data-j="cr"/></clipPath>` + (rear ? `<g data-j="hr" clip-path="url(#hr${n})">${rear}</g>` : '') + (P.hat ? g('ht', P.hat) + g('hk', g('hq', hatBack(a.hat, P.hat, P.brim)), hood ? ` clip-path="url(#hr${n})"` : '') : '');
    const name = (/\bem-(\w+)/.exec(o.cls) || [])[1] || 'idle';
    return Depth.on(`<svg class="av rig ${o.cls || ''}" data-em="${EM[name] ? name : 'cheer'}" data-hair="${a.hair}"${HOVERS(a) ? ' data-hover="1"' : ''}${hood ? ' data-hood="1"' : ''} viewBox="0 -30 200 320" style="--skin:${SK};--nose:${dk}" aria-hidden="true"><ellipse data-j="shadow" cx="100" cy="281" rx="52" ry="7" fill="#000" opacity=".12"/><defs>${sh.defs}</defs>${g('all', g('bl', ex.back) + g('h0', g('hb', P.hairBack)) + arm('L') + arm('R') + leg('L', -1) + leg('R', 1) + g('pel', skirtIn + hem + seat) + g('tor', `<rect x="-12" y="-30" width="24" height="24" rx="8" fill="${dk}"/><path data-j="body" data-flat="" fill="${sh.fill}"/>${robe ? '' : '<path data-j="hem" fill="#000" opacity=".12"/>'}${g('df', front)}${g('db', shirtBack(sh) + bibBack)}<path data-j="bv" fill="url(#d-body)"/>`) + g('hd', head) + g('nk', ex.front) + g('sr', [0, 1, 2, 3].map(i => g('s' + i, `<path d="${EMBLEM.star}" fill="#ffd23f" stroke="#c98a12" stroke-width="1.500"/>`)).join(''), ' style="display:none"') + g('ph', `<g data-j="phb"><rect x="-11" y="-19" width="22" height="38" rx="5" fill="#23304a"/><rect x="-9" y="-17" width="18" height="34" rx="3.500" fill="#3d4d73"/><rect x="-7" y="-15" width="9" height="9" rx="3" fill="#23304a"/><circle cx="-2.500" cy="-10.500" r="2.300" fill="#8fd0ff"/></g><g data-j="phf"><rect x="-11" y="-19" width="22" height="38" rx="5" fill="#23304a"/><rect x="-9" y="-16" width="18" height="32" rx="2.500" fill="#bfe9ff"/><path d="M-6-10H4M-2-4H6M-6 2H3M-6 10H6" stroke="#1c7fe0" stroke-width="3" stroke-linecap="round"/></g>`))}${P.pet ? `<g class="mypet">${P.pet}</g>` : ''}</svg>`);
  }

  /* ---------- Placing the joints ---------- */
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], f = v => +v.toFixed(2);
  // A limb of two bones from a to b: where the joint in the middle goes, and where the end really gets to.
  function limb(a, b, l1, l2, pole, soft) {
    let d = add(b, a, -1), n = hypot(...d) || .01; const most = (l1 + l2) * .999; if (n > most) { b = add(a, d, most / n); d = add(b, a, -1); n = most; } const u = d.map(v => v / n), x = (l1 * l1 - l2 * l2 + n * n) / (2 * n), h = Math.sqrt(max(0, l1 * l1 - x * x)), q = pole[0] * u[0] + pole[1] * u[1] + pole[2] * u[2];
    let w = add(pole, u, -q), m = hypot(...w) || 1; const near = .5 * hypot(...pole); if (soft && m < near) { const c = [0, .35, -1], g = add(c, u, -dot(c, u)); w = add(w, g, 1 - m / near); m = hypot(...w) || 1; } w = w.map(v => v / m); return [add(add(a, u, x), w, h), b];
  }
  function apply(st, p) {
    const B = st.b, set = (n, k, v) => { const e = B[n]; if (e && e['_' + k] !== v) { e['_' + k] = v; e.setAttribute(k, v); } }, tr = (n, v) => set(n, 'transform', v), show = (n, on) => { const e = B[n]; if (e && e._on !== on) { e._on = on; e.style.display = on ? '' : 'none'; } };
    const spun = st.turn - 360 * Math.round(st.turn / 360), yaw = (p.yaw + st.turn - spun * p.home) * DEG, C = cos(yaw), S = sin(yaw), T = cos(st.turn * DEG), flip = p.side && S < 0 ? -1 : 1, lie = p.prone ? v => [v[0], HIP + v[2], HIP - v[1] + p.slide] : v => v, out = q => { const v = lie(q); return [100 + v[0] * C + v[2] * S, v[1], v[2] * C - v[0] * S]; }; // out: turned the way the character faces
    if (p.prone) p.nod -= 48 * abs(C); p.x *= p.side ? flip : T; p.roll *= flip; p.la = p.prone ? p.la * S + 90 * S : p.side ? p.la : p.la * T; p.ra = p.prone ? p.ra * S + 90 * S : p.side ? p.ra : p.ra * T;
    const wide = (a, k) => hypot(cos(a), k * sin(a));
    tr('all', `translate(${f(100 + p.x)} ${f(p.pv + p.y)}) rotate(${f(p.roll)}) scale(${p.k}) translate(-100 ${-p.pv})`);
    set('shadow', 'cx', f(100 + p.x)); set('shadow', 'rx', f(52 * p.sh * max(.6, 1 + min(0, p.shY ? 0 : p.y) / 140)));
    // hips, spine, neck and head
    const up = (r, b) => [sin(r * DEG) * cos(b * DEG), -cos(r * DEG) * cos(b * DEG), sin(b * DEG)], H = [p.hx, HIP + p.hy, p.hz], u1 = up(p.lean - p.bend / 2, p.p1 ?? p.pitch - p.curl / 2), u2 = up(p.lean + p.bend / 2, p.p2 ?? p.pitch + p.curl / 2), M = add(H, u1, 28), K = add(M, u2, 28), N = add(K, u2, 16), uh = up(p.lean + p.bend / 2 + p.tilt, (p.p2 ?? p.pitch + p.curl / 2) + p.nod), D = add(N, uh, 46);
    const across = (tw, r) => [cos(tw * DEG) * cos(r * DEG), sin(r * DEG), -sin(tw * DEG)], rs = across(p.tw, p.lean + p.bend / 2), rh = across(p.ht, p.hr), h2 = out(H), m2 = out(M), k2 = out(K), n2 = out(N), d2 = out(D), h0 = out(add(N, uh, 0));
    const ang = (a, b) => atan2(b[0] - a[0], -(b[1] - a[1])) / DEG, len = (a, b) => hypot(b[0] - a[0], b[1] - a[1]), aC = len(m2, n2) > 6 ? ang(m2, n2) : 0, aH = len(h0, d2) > 6 ? ang(h0, d2) : aC, sC = max(.45, min(1.05, len(h2, k2) / 56));
    const yC = yaw + p.tw * DEG, yP = yaw + p.ht * DEG, yH = yC + p.turn * DEG, cC = cos(yC), qC = sin(yC), cH = cos(yH), qH = sin(yH), cP = cos(yP);
    // chest: the outline follows the curve of the spine
    const rad = aC * DEG, rc = cos(rad), rn = sin(rad), wT = wide(yC, .68), wP = wide(yP, .66), local = v => { const x = v[0] - k2[0], y = v[1] - k2[1]; return f(x * rc + y * rn) + ' ' + f(-x * rn + y * rc); };
    const skin = (x, y) => { const u = (HIP - y) / 56, a = 2 * (u - .5) * (u - 1), b = -4 * u * (u - 1), c = 2 * u * (u - .5), da = 4 * u - 3, db = 4 - 8 * u, dc = 4 * u - 1, q = [0, 1].map(i => a * h2[i] + b * m2[i] + c * k2[i]); let tx = da * h2[0] + db * m2[0] + dc * k2[0], ty = da * h2[1] + db * m2[1] + dc * k2[1]; const l = hypot(tx, ty); if (l < 8) { tx = rn; ty = -rc; } else { tx /= l; ty /= l; } const w = (x - 100) * (wP + (wT - wP) * max(0, min(1, u))); return local([q[0] - ty * w, q[1] + tx * w]); }, path = d => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => skin(+x, +y));
    tr('tor', `translate(${f(k2[0])} ${f(k2[1])}) rotate(${f(aC)})`); const coat = path('M66 152Q66 135 84 134L116 134Q134 135 134 152L135 180 136 210Q100 220 64 210L65 180Z'); set('body', 'd', coat); set('bv', 'd', coat); if (B.hem) set('hem', 'd', path('M64 204 64 210Q100 220 136 210L135.7 204Q100 214 64 204Z'));
    const facing = cC >= 0, dx = 16 * qC, ds = max(.12, wT - .44 * abs(qC)); show('df', facing); show('db', !facing); tr('df', `translate(${f(dx)} 0) scale(${f(ds)} ${f(sC)}) translate(-100 ${-CHEST})`); tr('db', `translate(${f(-dx)} 0) scale(${f(ds)} ${f(sC)}) translate(-100 ${-CHEST})`);
    tr('nk', `translate(${f(k2[0] + dx)} ${f(k2[1])}) rotate(${f(aC)}) scale(${f((facing ? 1 : -1) * ds)} ${f(sC)}) translate(-100 ${-CHEST})`); tr('bl', `translate(${f(k2[0] - 20 * qC)} ${f(k2[1])}) rotate(${f(aC)}) scale(${f((facing ? 1 : -1) * (.36 + .64 * abs(cC)))} ${f(max(.7, sC))}) translate(-100 ${-CHEST})`);
    // head: the face slides around it, hair and hat show their other side
    const hd = `translate(${f(d2[0])} ${f(d2[1])}) rotate(${f(aH)}) translate(-100 -88)`; tr('hd', hd); tr('h0', hd); const see = cH >= -.02, crown = cH > -.55, look = p.prone ? 0 : max(-14, min(20, (uh[2] * C - uh[0] * S) * 24)), fs = 1 - .5 * abs(qH) ** 1.3;
    tr('fc', `translate(${f(100 + 28 * qH)} ${f(see ? look : 0)}) scale(${f(see ? fs : -fs)} 1) translate(-100 0)`); tr('hf', `translate(${f(100 + 9 * qH)} ${f(see ? look * .25 : 0)}) scale(${f(crown ? 1 - .12 * abs(qH) : -1)} 1) translate(-100 0)`);
    if (B.ht) { show('ht', st.hood ? crown : see); show('hk', st.hood ? cH < .985 : !see); const w = 1 - .1 * abs(qH); tr('ht', `translate(${f(100 + 8 * qH)} 0) scale(${f(w)} 1) translate(-100 0)`); tr('hq', `translate(${f(100 + 8 * qH)} 0) scale(${f(-w)} 1) translate(-100 0)`); }
    // hair at the back: up to the ear on the side that faces away, and all of the crown
    show('hr', cH < .985); if (cH < .985) { const E = f(62 * cH - 8 * abs(qH)), X = v => f(100 - (qH >= 0 ? 1 : -1) * v); set('cr', 'd', `M${X(170)} -80H${X(-170)}V${cH < .2 ? 60 : 50}H${X(E - 36)}Q${X(E - 5)} 58 ${X(E)} 90V240H${X(170)}Z`); if (st.style === 7) tr('hr', `translate(100 0) scale(${f(1 + 1.4 * abs(qH))} 1) translate(-100 0)`); }
    if (st.style === 6) { const w = max(.55, abs(cH)) * (see ? 1 : -1); tr('hb', `translate(${f(100 + 56 * cH)} 0) scale(${f(w)} 1) translate(-156 0)`); }
    if (B.eL) for (const [k, m] of [['L', -1], ['R', 1]]) { tr('e' + k, `translate(${f(100 + m * 49 * cH)} 94) scale(${f(.75 + .25 * abs(cH))} 1)`); show('i' + k, -m * qH > .3); }
    // legs
    const legs = {}; for (const [k, m] of [['L', -1], ['R', 1]]) {
      const F = p[k === 'L' ? 'lf' : 'rf'], a = add(H, rh, m * 19), [j, e] = limb(a, [F[0] + m, 270.5 - F[1], F[2]], LEG, LEG, p['k' + k]), a2 = out(a), j2 = out(j), e2 = out(e), bone = (s, t, l) => `translate(${f(s[0])} ${f(s[1])}) rotate(${f(ang(s, t) + 180)}) scale(1 ${f(max(.12, len(s, t) / l))})`, t1 = bone(a2, j2, LEG), t2 = bone(j2, e2, LEG);
      for (const q of ['', 'm', 'h']) { tr('l' + k + '1s' + q, t1); tr('l' + k + '2s' + q, t2); } tr('l' + k + '1p', t1); tr('l' + k + '2p', t2); tr('l' + k + 'k', `translate(${f(j2[0])} ${f(j2[1])})`); const turn = sin(yaw + m * p[k === 'L' ? 'lt' : 'rt'] * DEG) / .906, tw = min(1, max(.5, abs(turn))) * (turn < 0 ? -1 : 1); tr('l' + k + 'o', `translate(${f(e2[0] + (tw > 0 ? 4 : -4))} ${f(e2[1] + 3.5)}) rotate(${f(p[k === 'L' ? 'la' : 'ra'])}) scale(${f(tw)} 1)`); legs[k] = { a: a2, j: j2, e: e2 };
    }
    // hips, and a skirt that follows the knees
    const aP = p.hr * cos(yaw) + (abs(p.roll) === 90 || p.p1 != null ? ang(h2, m2) : ang(h2, m2) * .35), ph = aP * DEG; tr('pel', `translate(${f(h2[0])} ${f(h2[1])}) rotate(${f(aP)})`); const near = v => { const x = v[0] - h2[0], y = v[1] - h2[1]; return [x * cos(ph) + y * sin(ph), -x * sin(ph) + y * cos(ph)]; };
    tr('pp', `scale(${f(wP)} 1)`);
    if (B.seat) { show('seat', cP < 0); tr('seat', `translate(${f(-14 * sin(yP))} 0) scale(${f(max(.15, wP - .44 * abs(sin(yP))))} 1)`); }
    if (B.skt || B.rk) {
      const q = ['L', 'R'].map(k => { const A = near(legs[k].a), J = near(legs[k].j), E = near(legs[k].e), d = [J[0] - A[0], J[1] - A[1]], e = [E[0] - J[0], E[1] - J[1]]; return [A[0] + d[0] * 1.05 + e[0] * .2, A[1] + d[1] * 1.05 + e[1] * .2]; }).sort((a, b) => a[0] - b[0]), hemOf = (top, w0, w1, dn) => { const a = [q[0][0] - (w1 - 19) * wP, q[0][1] + dn], b = [q[1][0] + (w1 - 19) * wP, q[1][1] + dn]; return [a, b, `M${f(-w0 * wP)} ${top}L${f(w0 * wP)} ${top}L${f(b[0])} ${f(b[1])}Q${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2 + 9)} ${f(a[0])} ${f(a[1])}Z`]; };
      if (B.skt) { const [a, b, d] = hemOf(-2, 34, 46, 0); set('skt', 'd', d); tr('sd', `matrix(${f(max(.3, wP))} 0 ${f((a[0] + b[0]) / 2 / 40)} ${f(max(.3, min(1.1, (a[1] + b[1]) / 80)))} ${f(-100 * max(.3, wP) - HIP * (a[0] + b[0]) / 2 / 40)} ${f(-HIP * max(.3, min(1.1, (a[1] + b[1]) / 80)))})`); }
      if (B.rk) { const [a, b, d] = hemOf(-10, 35, 41, 1); set('rk', 'd', d); set('rh', 'd', `M${f(a[0] + 1)} ${f(a[1] - 3)}Q${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2 + 6)} ${f(b[0] - 1)} ${f(b[1] - 3)}`); tr('belt', `scale(${f(wP)} 1)`); show('ties', cP > 0); tr('ties', `translate(${f(16 * sin(yP))} 0)`); }
    }
    // arms. The one next to a pet can reach for it, whichever way the character faces.
    const pat = o => { const x = st.pet[0] - 100 + (o.rub || 0), z = 14; return [x * C - z * S, st.pet[1] + o.dab, x * S + z * C]; };
    const arms = {}, y0 = cos(p.tw * DEG), y1 = sin(p.tw * DEG), a0 = (p.lean + p.bend / 2) * DEG, chest = v => { const x = v[0] * y0 + v[2] * y1, z = v[2] * y0 - v[0] * y1; return [x * cos(a0) - v[1] * sin(a0), x * sin(a0) + v[1] * cos(a0), z]; };
    for (const [k, m] of [['L', -1], ['R', 1]]) {
      const a = add(K, rs, m * 28), [j, e] = limb(a, p.abs ? p[k] : p.goal && k === st.near ? mix(add(K, chest(p[k])), pat(p), p.goal) : add(K, chest(p[k])), UP * p.reach, LOW * p.reach, chest(p['e' + k])), a2 = out(a), j2 = out(j), e2 = out(e), bone = (s, t, l) => `translate(${f(s[0])} ${f(s[1])}) rotate(${f(ang(s, t) + 180)}) scale(1 ${f(max(.1, len(s, t) / l))})`, t1 = bone(a2, j2, UP), t2 = bone(j2, e2, LOW);
      for (const q of ['', 'm', 'h']) { tr('a' + k + '1s' + q, t1); tr('a' + k + '1c' + q, t1); tr('a' + k + '2s' + q, t2); tr('a' + k + '2c' + q, t2); } tr('a' + k + 'h', `translate(${f(e2[0])} ${f(e2[1])}) rotate(${f(ang(j2, e2) + 180)})`); show('a' + k + 'f', !!p['f' + k]); arms[k] = p.goal > .3 && k === st.near ? 50 : max(j2[2], e2[2]) - k2[2];
    }
    const held = p.phone > .02, deep = held && out(add(K, chest(p.L)))[2] < k2[2] - 4; show('ph', held); if (held) { const h = out(add(K, chest(add(p.L, [11, -13, 6])))); tr('ph', `translate(${f(h[0])} ${f(h[1])}) rotate(${f(-6 * C)}) scale(${f(max(.2, abs(C)) * p.phone)} ${f(p.phone)})`); show('phb', C >= 0); show('phf', C < 0); }
    const giddy = p.dizzy > .02; if (st.giddy !== giddy) { st.giddy = giddy; show('dz', giddy); show('sr', giddy); for (const e of st.el.querySelectorAll('.eyes')) e.style.opacity = giddy ? 0 : ''; }
    if (giddy) { const T = performance.now() / 1000; tr('d0', `rotate(${f(T * 420 % 360)})`); tr('d1', `rotate(${f(-T * 420 % 360)})`); for (let i = 0; i < 4; i++) { const w = T * 4.6 + i * PI / 2, q = sin(w); tr('s' + i, `translate(${f(d2[0] + cos(w) * 58)} ${f(d2[1] - 50 + q * 13)}) scale(${f((.78 + q * .26) * p.dizzy)}) rotate(${f(w * 40 % 360)})`); } }
    face(st, p.shut, p.open); if (st.hover) for (const e of st.flames ||= st.el.querySelectorAll('.flame')) e.style.opacity = st.fire > .4 ? '' : 0;
    // what is in front of what
    const place = { L: '', R: '' }; for (const k of ['L', 'R']) place[k] = arms[k] > 40 ? 'z' : arms[k] > 9 ? 'm' : 'a'; const by = q => ['L', 'R'].filter(k => place[k] === q).sort((x, y) => arms[x] - arms[y]).map(k => 'a' + k), lz = legs.L.j[2] > legs.R.j[2] ? ['lR', 'lL'] : ['lL', 'lR'];
    if (p.prone && abs(C) > .5) order(st, 'all', C > 0 ? [...lz, 'pel', 'bl', 'h0', 'tor', 'aL', 'aR', 'hd', 'nk'] : ['nk', 'h0', 'aL', 'aR', 'hd', 'tor', 'bl', 'pel', ...lz]);
    else order(st, 'all', [...(facing ? ['bl'] : ['nk']), ...(held && deep ? ['ph'] : []), 'h0', ...by('a'), ...lz, 'pel', 'tor', ...by('m'), ...(held && !deep ? ['ph'] : []), 'hd', ...(facing ? ['nk'] : []), ...by('z'), ...(facing ? [] : ['bl']), ...(giddy ? ['sr'] : [])]);
    const tail = st.style === 6 && (qH < -.2 || !see), eF = k => (k === 'L' ? qH : -qH) > .3; order(st, 'h0', see && !tail ? ['hb'] : crown ? [] : ['fc']); order(st, 'hd', [...(see ? [] : crown ? ['fc'] : ['hf']), ...['L', 'R'].filter(k => !eF(k)).map(k => 'e' + k), 'sk', ...(see ? ['fc'] : tail ? [] : ['hb']), 'hr', ...(crown ? ['hf'] : []), ...(tail ? ['hb'] : []), ...['L', 'R'].filter(eF).map(k => 'e' + k), 'ht', 'hk']);
    // While it is petted, the pet stands right behind the hand.
    const over = p.goal > .3; if (over || st.over) { const pet = st.pal ||= st.el.querySelector('.mypet'), hand = B['a' + st.near]; if (over ? pet.nextSibling !== hand : st.over) over ? B.all.insertBefore(pet, hand) : st.el.append(pet); st.over = over; }
  }
  // The same joints for the 3D model: where every bone is in the space of the body, and one matrix that lays the character down, turns and moves it.
  const { frame: mat, mul, at, back } = Model, { cross, unit, dot } = Model;
  // The part of a boot above the ankle leans with the shin.
  const shaft = (j, e, toe, dn) => { const s = add(e, j, -1), h = dot(s, dn), l = hypot(...s); return h < l * .3 ? dn : add(dn, toe, max(-.6, min(.6, dot(s, toe) / h))); };
  /* No arm goes through the head or the body. The arm is checked at several places; where it is too deep inside, it is pushed out,
     and the lengths of its two halves are put right again. The shoulder stays where it is. */
  const ALONG = [[0, .62], [0, .84], [1, 0], [1, .34], [1, .67], [1, 1]];
  function clear(J, l, only) {
    const { H, M, K, rs, rh } = J, hd = J.head, l1 = hypot(...add(l.j, l.a, -1)), l2 = hypot(...add(l.e, l.j, -1)), fs = unit(cross(rs, J.d2)), fh = unit(cross(rh, J.d1)); let worst = 0, { j, e } = l;
    const inHead = (P, r) => { const v = back(hd, P), x = v[0] / (49 + r), y = (v[1] - 87) / (47 + r), z = v[2] / (45 + r), q = (abs(x) ** 2.35 + abs(y) ** 2.35 + abs(z) ** 2.35) ** (1 / 2.35); if (q >= 1) return null; const g = unit([x / (49 + r), y / (47 + r), z / (45 + r)]), o = at(hd, [0, 0, 0]), n = add(at(hd, g), o, -1); return [(1 - q) * (45 + r), n]; };
    const inBody = (P, r) => { let best = null; for (const [A, B, R, F] of [[K, M, rs, fs], [M, H, mix(rs, rh, .7), mix(fs, fh, .7)]]) { const d = add(B, A, -1), u = max(A === K ? -.5 : 0, min(B === H ? 1.25 : 1, dot(add(P, A, -1), d) / dot(d, d))), v = add(add(P, A, -1), d, -u), x = dot(v, R), z = dot(v, F), w = A === K && u < 0 ? 1 + u * .7 : 1, a = 34 * w + r, b = 21 * w + r, q = hypot(x / a, z / b); if (q < 1) { const g = unit([x / a / a, z / b / b, 0]), deep = (1 - q) / hypot(g[0] / a, g[1] / b); if (!best || deep < best[0]) best = [deep, add(R.map(c => c * g[0]), F, g[1])]; } } return best; };
    for (let round = 0; round < (only ? 1 : 7); round++) {
      let hit = false; for (const [half, u] of ALONG) for (const test of [inHead, inBody]) {
        const [A, B] = half ? [j, e] : [l.a, j], P = mix(A, B, u), r = test === inHead ? 7.5 : 6.5, got = test(P, half && u === 1 ? r + 1.5 : r); if (!got || got[0] < .4) continue; worst = max(worst, got[0]); if (only) continue; hit = true; const m = min(got[0], 16) * .8;
        if (half) { j = add(j, got[1], m * (1 - u)); e = add(e, got[1], m * max(.35, u)); } else j = add(j, got[1], m);
      }
      if (!hit) break; j = add(l.a, unit(add(j, l.a, -1)), l1); e = add(j, unit(add(e, j, -1)), l2);
    }
    l.j = j; l.e = e; return worst;
  }
  function joints(st, p) {
    const spun = st.turn - 360 * Math.round(st.turn / 360), turned = st.turn - spun * p.home, k = p.k, floorY = 281;
    let W = p.prone ? mat([1, 0, 0], [0, 0, -1], [0, 1, 0], [0, HIP, HIP + p.slide]) : mat([1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0]); W = mul(Model.spinY(p.yaw), W);
    W = mul(mul(Model.move(p.x, p.pv + p.y, 0), mul(Model.spinZ(p.roll), mul(Model.size(k), Model.move(0, -p.pv, 0)))), W); W = mul(Model.spinY(turned), W); W = mul(mul(Model.move(0, floorY, 0), mul(Model.spinX(st.stage ? 0 : -5), Model.move(0, -floorY, 0))), W); // seen from a little above
    const nod = p.prone ? p.nod - 44 : p.nod, up = (r, b) => [sin(r * DEG) * cos(b * DEG), -cos(r * DEG) * cos(b * DEG), sin(b * DEG)], a1 = p.lean - p.bend / 2, a2 = p.lean + p.bend / 2, b1 = p.p1 ?? p.pitch - p.curl / 2, b2 = p.p2 ?? p.pitch + p.curl / 2;
    const H = [p.hx, HIP + p.hy, p.hz], u1 = up(a1, b1), u2 = up(a2, b2), M = add(H, u1, 28), K = add(M, u2, 28), N = add(K, u2, 16), uh = up(a2 + p.tilt, b2 + nod), D = add(N, uh, 46), d1 = u1.map(v => -v), d2 = u2.map(v => -v), dh = uh.map(v => -v);
    const across = (tw, r) => [cos(tw * DEG) * cos(r * DEG), sin(r * DEG), -sin(tw * DEG)], base = (R, dn) => { const F = unit(cross(R, dn)); return [cross(dn, F), F]; }, [rs, fs] = base(across(p.tw, a2), d2), [rq, fq] = base(across(p.tw + p.turn, a2 + p.tilt), dh);
    const hu = up(a1 * .35 + p.hr, b1 * .5), hd = hu.map(v => -v), [hr, hf] = base(across(p.ht, p.hr), hd), J = { W, H, M, K, N, D: add(N, uh, 8), d1, d2, rs, rh: base(across(p.ht, p.hr), d1)[0], hr, hf, hd, legs: {}, arms: {}, live: animOn() };
    J.head = mul(mat(rq, dh, fq, D), Model.move(0, -88, 0)); J.chest = mul(mat(rs, d2, fs, K), Model.move(0, -CHEST, 0));
    for (const [n, m] of [['L', -1], ['R', 1]]) {
      const F = p[n === 'L' ? 'lf' : 'rf'], a = add(add(H, hr, m * 18.5), hd, 3), [j, e] = limb(a, [F[0] + m, 270.5 - F[1], F[2]], LEG, LEG, p['k' + n]), t = p[n === 'L' ? 'lt' : 'rt'], out = m * (t <= 65 ? t * .42 : 27 + (t - 65)) * DEG, tip = p[n === 'L' ? 'la' : 'ra'] * (sin(p.yaw * DEG + m * t * DEG) < -.01 ? -1 : 1) + (p.prone ? 62 : 0);
      const c = cos(tip * DEG), toe = [sin(out) * c, sin(tip * DEG), cos(out) * c], side = unit(cross(toe, [0, 1, 0])), dn = unit(cross(side, toe)); J.legs[n] = { a, j, e, foot: mul(mat(toe, shaft(j, e, toe, dn), side, add(e, dn, 3.5)), Model.move(5, 0, 0)) };
    }
    const y0 = cos(p.tw * DEG), y1 = sin(p.tw * DEG), a0 = a2 * DEG, chest = v => { const x = v[0] * y0 + v[2] * y1, z = v[2] * y0 - v[0] * y1; return [x * cos(a0) - v[1] * sin(a0), x * sin(a0) + v[1] * cos(a0), z]; }, pat = () => back(W, [st.pet[0] - 100 + (p.rub || 0), st.pet[1] + p.dab, 16]);
    for (const [n, m] of [['L', -1], ['R', 1]]) { const a = add(add(K, rs, m * 28), d2, 2); let g = p.abs ? p[n] : p.goal && n === st.near ? mix(add(K, chest(p[n])), pat(), p.goal) : add(K, chest(p[n])); const gap = 34 - hypot(...add(g, a, -1)); if (!p.abs && !p.fold && gap > 0) g = add(add(g, rs, m * gap), fs, gap * .5); const [j, e] = limb(a, g, UP * p.reach, LOW * p.reach, chest(p['e' + n]), 1), li = { a, j, e }; if (!p.abs) clear(J, li); const T = unit(add(li.j, a, -1)); let s = add(rs, T, -dot(rs, T)); if (hypot(...s) < .45) s = add(d2.map(v => v * -m), T, m * dot(d2, T)); J.arms[n] = { ...li, s: unit(s), f: !!p['f' + n] }; }
    if (p.phone > .02) { const h = add(K, chest(add(p.L, [11, -13, 6]))); J.phoneAt = mat(rs, unit(add(d2, fs, .25)), unit(add(fs, d2, -.25)), h); }
    if (p.snack > .02) { const q = p.eaten || 0, h = add(K, chest(add(p.R, [-9, -8, 7]))), a = -.62, X = unit(add(rs.map(v => v * cos(a)), fs, sin(a))), Z = unit(cross(X, d2)); J.tacoAt = mat(X, d2, Z, h); J.bites = BITES.filter(b => b <= q).length; J.bit = q - (BITES[J.bites - 1] ?? 99); }
    // What is held stays upright and turns only a little with the body, so that it can always be read.
    for (const n of ['L', 'R']) { const h = st.held?.[n]; if (h) (J.held ||= []).push({ parts: h, at: Model.inside(W, mul(mul(Model.move(...at(W, J.arms[n].e)), Model.spinY(sin(turned * DEG) * 24)), Model.move(0, -100, 8))) }); }
    // The things of an idle or a victory animation, see js/idles.js.
    if (p.props && st.fig) for (const [n, place, q, r, z = 1, a] of p.props) {
      const parts = prop(n); if (!parts) continue; const A = J.arms, [x, y, d] = place === 'B' ? [0, floorY, 0] : place === 'M' ? add(A.L.e, add(A.R.e, A.L.e, -1), .5) : place === 'H' ? D : A[place].e, sz = Array.isArray(z) ? z : [z, z, z];
      (J.props ||= []).push({ parts, a, at: mul(Model.move(x + q[0], y - q[1], d + q[2]), mul(mul(Model.spinZ(r[2]), mul(Model.spinX(r[0]), Model.spinY(r[1]))), mul(Model.size(...sz), Model.move(0, -100, 0)))) });
    }
    J.shut = p.shut; J.open = p.open; J.dizzy = p.dizzy; J.phone = p.phone; J.snack = p.snack; J.fire = (st.fire || 0) * p.burn; const c = at(W, [H[0], HIP, H[2]]); J.shadow = [c[0], 52 * p.sh * max(.55, 1 + min(0, p.y) / 140)]; return J;
  }
  // Closed eyes and a wide open mouth, for a yawn.
  function face(st, shut, open) {
    if (!st.face) { const q = c => [...st.el.querySelectorAll(c)]; st.face = [q('.eyes'), q('.mouth'), q('.mouth-talk')]; } const key = f(shut) + ',' + f(open); if (st.look === key) return; st.look = key;
    for (const e of st.face[0]) { e.style.animation = shut ? 'none' : ''; e.style.transformOrigin = '100px 92px'; e.style.transform = shut ? `scaleY(${f(1 - .92 * shut)})` : ''; } if (!st.face[2].length) return;
    for (const e of st.face[1]) e.style.opacity = open > .05 ? 0 : ''; for (const e of st.face[2]) { e.style.opacity = open > .05 ? 1 : ''; e.style.transformOrigin = '100px 112px'; e.style.transform = open > .05 ? `scale(${f(.7 + .55 * open)},${f(.3 + 1.7 * open)})` : ''; }
  }
  function order(st, box, names) { const key = names.join(); if (st[box] === key) return; st[box] = key; const el = st.b[box]; for (const n of names) if (st.b[n]) el.append(st.b[n].closest(`[data-j="${n}"]`)); }

  /* ---------- Keeping them moving ---------- */
  const live = document.getElementsByClassName('rig'), known = new WeakMap(); let going = 0, frame = 0;
  const state = el => { let st = known.get(el); if (!st) { st = { b: {}, turn: 0, t0: performance.now(), el, em: el.dataset.em, style: +el.dataset.hair, hood: !!el.dataset.hood, small: !!el.closest('.emoteart'), hover: !!el.dataset.hover }; const f = figs.get(el.dataset.fig); if (f) { figs.delete(el.dataset.fig); st.fig = f.F; st.look3 = f.a; st.things = things; if (f.o.hold && (f.o.hold.L || f.o.hold.R)) { st.hold = f.o.hold; grip(st, st.hold); } const c = el.firstChild; st.cx = c.getContext('2d'); if (st.small) el.classList.add('snug'); } for (const e of el.querySelectorAll('[data-j]')) st.b[e.dataset.j] = e; known.set(el, st); } return st; };
  function put(el, now, first) { const st = state(el); if (!first && st.small && frame % 2) return; const on = animOn(), t = on ? (now - st.t0) / 1000 : POSTER[st.em] || 0, id = on ? 0 : 'x' + st.turn; if (!first && id && st.id === id && (!st.fig || st.still === st.fig.ready)) return; st.id = id; st.still = st.fig?.ready; let p = EM[st.em](t); const d = st.doing;
    if (d) { const q = (now - d.at) / 1000, [len, pose] = EXTRA[d.k]; if (on && !d.off) for (const [at, s] of CUES[d.k] || []) if (at > (d.said ?? -1) && at <= q && !(d.idle && hush(st.el))) Sound.play(s); d.said = q; if (!on || q >= len || d.off && now - d.off > 400) { st.doing = null; d.then?.(); } else p = blend(p, pose(q), (st.from || d.k === 'walk' ? 1 : min(1, q / .3)) * (d.off ? ease(1 - max(0, now - d.off) / 400) : 1)); }
    st.away = st.doing?.k === 'walk' ? 1 - min(1, (now - st.doing.at) / 1250) : 0; if (p.side3) p.yaw -= (st.side || 0) * 48 * p.side3;
    // Something that starts in the middle of something else takes over from the exact pose the character is in.
    if (st.from) { const u = (now - st.from.at) / 420; if (u < 1 && on) p = blend(st.from.p, p, ease(u)); else st.from = null; }
    if (st.hold || st.gab || el.classList.contains('talking')) hands(st, p, t, now); if (st.hover) hover(st, p, t, now, on); st.last = { ...p, y: p.y - (st.lift || 0) }; if (p.low) crouch(st, p); if (st.fig && st.over !== p.goal > .3) { st.over = p.goal > .3; el.classList.toggle('over', st.over); } pose(st, p);
  }
  // Hands that hold something stay in front of the body; a free one speaks along.
  function hands(st, p, t, now) {
    const say = st.el.classList.contains('talking') ? 1 : 0; st.gab = max(0, min(1, (st.gab || 0) + (say ? .08 : -.05))); const a = ease(st.gab), h = st.hold || {}, up = st.doing?.k === 'walk' ? .8 : 1; for (const [n, m] of [['L', -1], ['R', 1]]) { if (h[n]) { p[n] = mix(p[n], Things.low(h[n]) ? [m * 57, 47 + beat(t + m, 2.8) * .7, 12] : add(st.spot?.[n] || [m * 54, 9, 40], [0, beat(t + m, 2.8) * 1.5, 0]), up); if (st.spot?.[n]) p.reach = max(p.reach, 1.1); p['e' + n] = [m, .7, -.2]; } else if (a && m === (st.side ? -st.side : 1)) { p[n] = mix(p[n], [m * (50 + 7 * sin(t * 6)), -2 + 12 * sin(t * 4.3), 36], a); p['e' + n] = [m, .8, -.2]; } } p.nod += sin(t * 7) * 3 * a; p.tilt += sin(t * 3.1) * 4 * a;
  }
  // Things to hold, as solids. Round things turn into round shapes, boxes get their depth.
  const grip = (st, h) => { st.held = {}; for (const n of ['L', 'R']) if (h[n]) Things.get(h[n], n).then(a => { if (a && st.hold === h) { st.held[n] = a; if (!Things.low(h[n])) (st.spot ||= {})[n] = spotFor(a, n === 'L' ? -1 : 1, st.turn); } }); };
  // Where a hand holds a thing: as near as possible to the usual place, but so that the thing doesn't cut into the head (with hair and glasses) or the body.
  const spotFor = (a, m, turn) => {
    const key = m + ',' + Math.round(turn), had = (a.spots ||= {})[key]; if (had) return had; const w = sin(turn * DEG) * 24 * DEG - turn * DEG, C = cos(w), S = sin(w), pts = (a.pts || []).map(([x, y, z]) => { const Z = z + 8 * cos(turn * DEG); return [x * C + Z * S, y - 100, Z * C - x * S]; }); let best = null, low = 1e9;
    for (let x = 42; x <= 74; x += 4) for (let y = 1; y <= 57; y += 4) for (let z = 16; z <= 64; z += 4) {
      const reach = hypot(x - 28, y, z); if (reach > 64 || reach < 36) continue; const off = hypot(x - 54, (y - 9) * .8, (z - 40) * .7); if (off >= low) continue; let deep = 0;
      for (const p of pts) { if (deep * 40 + off >= low) break; const X = p[0] + m * x, Y = p[1] + y, Z = p[2] + z, h = (abs(X / 63) ** 2.35 + abs((Y + 61) / 54) ** 2.35 + abs(Z / 60) ** 2.35) ** (1 / 2.35); if (h < 1) deep = max(deep, (1 - h) * 58); if (Y > -6 && Y < 90) { const b = hypot(X / 40, Z / 27); if (b < 1) deep = max(deep, (1 - b) * 27); } }
      const cost = deep * 40 + off; if (cost < low) { low = cost; best = [m * x, y, z]; best.deep = deep; }
    }
    return a.spots[key] = best;
  };
  // Starts one of the small animations of EXTRA. side: which way it goes.
  function act(el, k) { if (!animOn()) return; const st = state(el); begin(st, k); }
  // How a character takes a right or a wrong answer.
  const react = (el, ok) => act(el, ok ? 'joy' : 'no');
  // Rocket shoes and jetpacks hold their player a little above the ground. For a victory, and to pet an animal, the flames go out and the feet come down.
  const HOVERS = a => /^shoes:rocket/.test(a.shoes) || /^extra:(jet|p-super-boosters)/.test(a.back || '');
  function hover(st, p, t, now, on) {
    const up = st.em === 'idle' && !/^pet/.test(st.doing?.k) ? 1 : 0, dt = min(.05, (now - (st.aired ?? now)) / 1000); st.aired = now; st.air = on && st.air != null ? max(0, min(1, st.air + (up ? dt / .7 : -dt / .5))) : up; const a = ease(st.air), free = /^(rocket|dizzy)$/.test(st.doing?.k) ? 0 : a; st.fire = up ? min(1, st.air * 4) : max(0, st.air * 2.5 - 1.5);
    st.lift = -a * (15 + beat(t, 2.6) * 3.2); p.y += st.lift; if (!up && st.air > 0 && st.air < .3) p.hy += sin(st.air / .3 * PI) * 5; if (!free) return; // knees give a little on landing
    p.roll += beat(t, 5.2) * 1.8 * free; p.lf = add(p.lf, [2, 2 + beat(t, 2.1), -3], free); p.rf = add(p.rf, [-1, 7 + beat(t + .5, 2.1), -7], free); p.la -= 9 * free; p.ra += 13 * free; p.L = add(p.L, [-5, -3 + beat(t, 2.6) * 2, 0], free * (p.phone || p.snack ? 0 : 1)); p.R = add(p.R, [5, -3 + beat(t, 2.6) * 2, 0], free * (p.phone || p.snack ? 0 : 1));
  }
  // Draws a character in a pose, in 3D where that is possible.
  const things = {}, built = new Map();
  // A thing from js/things.js by name, as soon as it is ready.
  function prop(n) { if (!built.has(n)) { built.set(n, null); Things.get(n, 'R').then(a => built.set(n, a)); } return built.get(n); }
  function pose(st, p) { if (!st.fig) return apply(st, p); if (!things.asked) { things.asked = true; Model.starArt().then(a => things.star = a); Model.phoneArt().then(a => things.phone = a); Model.tacoArt().then(a => things.taco = a); } st.J = joints(st, p); if (!st.stage) Model.show(st, st.J); }
  function begin(st, k) { const now = performance.now(); st.from = (st.doing || st.from) && st.last ? { p: st.last, at: now } : null; st.doing = { k, at: now }; }
  // Bends down as far as the pet needs: only a little for a big one, and not at all for a bird on the shoulder.
  function crouch(st, p) {
    const w = p.low, [x, y] = st.pet, m = (x < 100 ? -1 : 1) * (cos(st.turn * DEG) < 0 && !p.home ? -1 : 1), low = max(0, min(1, (y - 178) / 50)), far = max(0, min(1, abs(x - 100) / 80)); p.hy += w * low * 25; p.lean += w * m * (4 + low * 13 * far); p.bend += w * m * low * 10; p.pitch += w * low * 10; p.tilt += w * m * 7 + p.wob; p.turn += w * m * (p.look ? 62 : 26); p.nod += w * low * 9; p.tw += w * m * 10; p.kL = [-.8, 0, 1]; p.kR = [.8, 0, 1];
  }
  // Pets the animal that is with the character. Answers whether it can.
  function pat(el, box) {
    if (!el.classList.contains('rig') || !animOn()) return false; const st = state(el); if (/^pet/.test(st.doing?.k)) return true; const back = cos(st.turn * DEG) < 0; st.pet = [box.x + box.width / 2, box.y + min(12, box.height * .25)]; st.near = st.pet[0] < 100 !== back ? 'L' : 'R'; st.pats = back ? 2500 : 2100; begin(st, back ? 'petBack' : 'pet'); return true;
  }
  // Someone tapped the character: it stumbles back, or forwards when it is seen from behind. In the air its rockets go wild instead.
  function stumble(el) { if (!animOn()) return; const st = state(el); const now = performance.now(), k = st.hover && st.air > .5 ? 'rocket' : cos(st.turn * DEG) < 0 ? 'trip' : 'stumble'; if (st.doing?.k === 'rocket' && now - st.doing.at < 2300) return; if (/^(stumble|trip)$/.test(st.doing?.k) && now - st.doing.at < 700) return; st.tapped = now; begin(st, k); }
  // After a minute without a tap, a key or scrolling (moving the mouse does not count), characters start to yawn, look around, type on a phone, eat a taco or pet their animal, until something happens.
  // Which of them are used is up to the player (js/idles.js), and so is whether they wait for that minute or are always on.
  // Animations that never stop are only heard on a profile, and not while something lies over it.
  const hush = el => always() && (!el.closest('.hero:not(.short)') || !!document.querySelector('#modal.open') || Lesson.on);
  const always = () => !!(S && S.set.idle), list = (st, el) => Idles.of(st.look3 || S?.av, !!el.querySelector('.mypet')).filter(k => st.fig || k === 'pet' || Idles.flat(k));
  const QUIET = 60000; let last = performance.now(), swaps = [];
  function wake() {
    const now = performance.now(), was = now - last; last = now; if (was < 1000 && !swaps.length) return; for (const el of live) { const d = known.get(el)?.doing; if (d && d.idle && !d.off && !always()) d.off = now; }
    if (swaps.length && !always()) { const back = swaps; swaps = []; setTimeout(() => { for (const [rig, still] of back) if (rig.isConnected) rig.replaceWith(still); }, animOn() ? 420 : 0); }
  }
  for (const n of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'input']) addEventListener(n, wake, { passive: true, capture: true }); document.addEventListener('visibilitychange', wake);
  function bored(now = performance.now()) {
    if (now - last < (always() ? 900 : QUIET) || document.hidden || !animOn() || !S) return;
    // In a level the player is a still character: a jointed one takes its place for as long as nothing happens. Not while it holds something.
    for (const e of document.querySelectorAll('.scene.one.you .av:not(.rig), .scene .side.you .av:not(.rig)')) { if (e.querySelector('.holds') || !e.classList.contains('idle')) continue; const box = document.createElement('div'); box.innerHTML = avatar(S.av, { cls: 'idle', rig: 1 }); const r = box.firstChild; e.replaceWith(r); swaps.push([r, e]); }
    for (const el of live) { const st = state(el); if (st.em !== 'idle' || st.small || st.hold || st.doing || now < (st.next || 0)) continue; const k = list(st, el).filter(x => x !== st.did); if (!k.length) { if (st.did && list(st, el).length) st.did = null; continue; } st.did = k[Math.floor(Math.random() * k.length)]; if (st.did === 'pet') petPal(el.querySelector('.mypet'), hush(el)); else { begin(st, st.did); st.doing.idle = 1; } st.next = now + EXTRA[st.did][0] * 1000 + (always() ? 1800 + Math.random() * 2600 : 1200); }
  }
  setInterval(bored, 700);
  Model.redo.add(() => { things.asked = false; built.clear(); for (const el of live) { const st = known.get(el); if (st?.fig) { st.fig = Model.dress(st.look3); if (st.hold) grip(st, st.hold); } } }); // the graphics card came back
  function run(now) { going = 0; frame++; if (!live.length) return; for (const el of [...live]) { const r = el.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) put(el, now); } going = requestAnimationFrame(run); }
  // A character is posed the moment it lands on the page, before it is ever seen.
  new MutationObserver(() => { for (const el of live) if (!known.has(el)) put(el, performance.now(), true); if (live.length && !going) going = requestAnimationFrame(run); }).observe(document.documentElement, { childList: true, subtree: true });
  // Only the round arrow turns a character around. Right after a tap, while it is still finding its feet, that makes it dizzy.
  function turn(el, by = 180) { const st = state(el), a = st.turn, t0 = performance.now(), go = now => { if (st.spin !== go) return; const u = animOn() ? min(1, (now - t0) / 600) : 1; st.turn = a + by * ease(u); if (u < 1 && el.isConnected) requestAnimationFrame(go); }; st.spin = go; requestAnimationFrame(go); }
  addEventListener('click', e => { const b = e.target.closest?.('.turner'), el = b && b.parentNode.querySelector('.rig'); if (!el) return; const st = state(el); Sound.play('whoosh'); if (animOn() && performance.now() - (st.tapped || -1e9) < 3200) { st.tapped = 0; begin(st, 'dizzy'); } st.aim = (st.aim ?? st.turn) + 180; turn(el, st.aim - st.turn); });
  // The character was drawn again with other clothes on: it keeps facing and floating the same way, and the old picture stays until the new one is ready.
  function follow(el, was) {
    const st = state(el); st.turn = was.turn; st.air = was.air; st.fire = was.fire; if (!st.cx || !was.cx || !was.shown) return;
    const c = st.cx.canvas, o = was.cx.canvas; c.width = o.width; c.height = o.height; st.cx.drawImage(o, 0, 0);
  }
  return { tools: { rest, key, mix, ease, loop, both }, CUES, draw, follow, clear, EM, EXTRA, POSTER, state, spotFor, apply: pose, joints, hatBack, shirtBack, turn, put, pat, stumble, act, react, crouch, bored, quiet(ms) { last = performance.now() - ms; } };
})();
