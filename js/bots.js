// Fifteen robot players that are listed on every leaderboard. They live only in the app: they have no account, so nobody can add, message or block them.
'use strict';
const Bots = (() => {
  // s: how good each one is at words, levels, coins and endless mode, from 1 to 5. t: the same for perfect levels, hard levels, speed and days in a row.
  // langs: what they speak, their best language first. wear: things from the passes and the shop, like any player could have.
  const p = (s, slot = 'extra') => `${slot}:p-robots-${s}:plain:5a6a8a:29c4e8`, title = k => k.includes(':') ? 'title:' + k : `title:${k}:plain:ffffff:000000`;
  const LIST = [
    { name: 'Roboticson', tag: '0101', s: [5, 4, 2, 1], t: [4, 2, 2, 3], langs: 'es fr it pt de en nl ko', look: 'robot', title: 'bookworm', emote: 'robot', wear: ['hat:antenna:plain:8fe04a:5a6a8a', 'shirt:polo:gear:2a3148:5a6a8a', 'pants:long:plug:2a3148:e0334f', 'shoes:rocket:gear:29c4e8:dfe6f2', p('robodog-p'), p('factory', 'scene')] },
    { name: 'Chadbotic', tag: '4040', s: [1, 3, 5, 3], t: [1, 2, 4, 2], langs: 'en pcm es ha de ja sv fil', look: 'gold', title: 'golden', emote: 'flex', wear: ['glasses:robot:plain:ff8a1f:2a3148', 'hat:cap:chip:ff8a1f:e0334f', 'shirt:vest:battery:dfe6f2:2a3148', 'pants:shorts:gear:ff8a1f:e0334f', 'shoes:sneaker:battery:e0334f:29c4e8', 'extra:chain:battery:2a3148:29c4e8', 'scene:-:battery:5a6a8a:29c4e8'] },
    { name: 'Mechanick', tag: '1200', s: [2, 5, 3, 1], t: [2, 5, 1, 4], langs: 'de nl sv pl ru uk en tr', look: 'tin', title: 'inventor', emote: 'lift', wear: ['hat:cowboy:battery:5a6a8a:8fe04a', 'shirt:hoodie:gear:e0334f:ff8a1f', 'pants:overall:gear:29c4e8:5a6a8a', 'shoes:boot:bolt:5a6a8a:2a3148', 'extra:pack:gear:5a6a8a:ff8a1f', 'scene:-:gear:8fe04a:dfe6f2'] },
    { name: 'Automatt', tag: '3600', s: [1, 2, 3, 5], t: [2, 1, 5, 2], langs: 'ja ko zh yue th vi en id', look: 'android', title: 'unstoppable', emote: 'running', wear: [p('monitor', 'hat'), 'shirt:jacket:chip:e0334f:dfe6f2', 'pants:baggy:gear:2a3148:8fe04a', 'shoes:rocket:chip:5a6a8a:dfe6f2', 'extra:jet:plain:2a2f7a:55e07a', p('circuit', 'scene')] },
    { name: 'Gearald', tag: '0012', s: [4, 1, 1, 2], t: [5, 1, 1, 5], langs: 'fr en it el de he ru pl', look: 'tin', title: 'nevermiss', emote: 'bow', wear: ['hat:top:chip:dfe6f2:2a3148', 'glasses:three:plain:dfe6f2:5a6a8a', 'shirt:suit:battery:29c4e8:e0334f', 'pants:overall:plug:5a6a8a:ff8a1f', 'shoes:slipper:gear:dfe6f2:ff8a1f', 'extra:scarf:plug:e0334f:29c4e8', 'scene:-:chip:dfe6f2:e0334f'] },
    { name: 'Gigabriel', tag: '1024', s: [4, 3, 1, 4], t: [3, 3, 3, 1], langs: 'pt es fil it fr id sw pcm', look: 'android', title: 'bigbrain', emote: 'fly', wear: ['hat:halo:plain:2a3148:8fe04a', 'shirt:robe:battery:5a6a8a:29c4e8', 'pants:flare:battery:e0334f:29c4e8', 'shoes:sneaker:gear:8fe04a:5a6a8a', p('arms-b'), 'scene:p-space-nebula:plain:1a1f5c:7a3df0'] },
    { name: 'Circuitney', tag: '2200', s: [2, 4, 5, 2], t: [3, 4, 2, 1], langs: 'ko ja zh en vi th hi yue', look: 'robot', title: 'trendsetter', emote: 'disco', wear: ['hat:p-neon-neonvisor:plain:ff2fa0:29e0ff', 'shirt:jacket:alien:5a6a8a:2a3148', 'pants:skirt:chip:8fe04a:dfe6f2', 'shoes:high:plug:29c4e8:e0334f', 'extra:guitar:chip:8fe04a:2a3148', 'extra:ufo:plain:8fe04a:5a6a8a', p('circuit', 'scene')] },
    { name: 'Cyborgia', tag: '6060', s: [3, 1, 2, 5], t: [1, 3, 4, 3], langs: 'el tr ar he uk arz es ur', look: 'glowstick', title: 'neonrider', emote: 'headspin', wear: [p('cyclops', 'glasses'), 'hat:antenna:plain:ffffff:ff2fa0', 'shirt:armor:glitch:ffffff:14062e', 'pants:shorts:chip:29c4e8:dfe6f2', 'shoes:rocket:bolt:ff8a1f:ffe14a', 'extra:jet:plain:ff8a1f:7a2fff', 'scene:-:bolt:2a3148:8fe04a'] },
    { name: 'Andrewoid', tag: '2048', s: [3, 5, 1, 2], t: [1, 5, 3, 2], langs: 'hi ur mr bn te en ar id', look: 'robot', title: 'explorer', emote: 'moonwalk', wear: ['hat:p-space-planet:plain:1a1f5c:7a3df0', 'shirt:armor:comet:2a2f7a:e9eef8', 'pants:cargo:battery:dfe6f2:5a6a8a', 'shoes:rocket:orbit:ff7a3d:2a2f7a', 'extra:p-space-rover-p:plain:1a1f5c:7a3df0', 'extra:p-space-satellite-b:plain:1a1f5c:7a3df0', 'scene:p-space-moonbase:plain:1a1f5c:7a3df0'] },
    { name: 'Voltimothy', tag: '0220', s: [1, 4, 2, 4], t: [2, 2, 5, 4], langs: 'sw ha pcm fr en ar pt arz', look: 'android', title: 'fastthinker', emote: 'thunder', wear: ['glasses:goggles:plain:29c4e8:2a3148', 'hat:headband:plug:dfe6f2:ff8a1f', 'shirt:tee:bolt:5a6a8a:8fe04a', 'pants:shorts:plug:e0334f:ff8a1f', 'shoes:sneaker:plug:e0334f:8fe04a', p('battery-b'), p('bolt-n'), 'scene:-:plug:5a6a8a:8fe04a'] },
    { name: 'Robotessa', tag: '7007', s: [5, 2, 3, 2], t: [5, 3, 1, 2], langs: 'it es fr pt el tr sv he', look: 'gold', title: 'perfectionist', emote: 'ballet', wear: [p('gears', 'hat'), p('led', 'glasses'), 'shirt:suit:chip:2a3148:e0334f', 'pants:skirt:battery:29c4e8:2a3148', 'shoes:slipper:plug:dfe6f2:e0334f', 'extra:cape:gear:2a3148:8fe04a', 'extra:bot:plain:c9252d:1d3f8f', 'scene:-:alien:29c4e8:5a6a8a'] },
    { name: 'Chromelissa', tag: '0925', s: [2, 1, 5, 4], t: [3, 1, 3, 5], langs: 'ru uk pl de zh sv nl mr', look: 'gemmy', title: 'gemheart', emote: 'magic', wear: ['glasses:visor:plain:8a5ae0:ffb0e0', 'hat:antenna:plain:10142e:2a2f7a', 'shirt:armor:gem:ffb0e0:e8f6ff', 'pants:skirt:bars:5a6a8a:ff8a1f', 'shoes:rocket:sparkles:4fd0a8:e8f6ff', p('drone-p'), 'scene:-:chip:dfe6f2:e0334f'] },
    { name: 'Techxander', tag: '8080', s: [4, 2, 4, 1], t: [2, 4, 4, 1], langs: 'zh yue ja vi en ko te bn', look: 'robot', title: 't-hacker:plain:0aa86a:0c1420', emote: 'dab', wear: ['hat', 'shirt', 'pants', 'shoes', 'extra', 'scene'].map(k => `${k}:t-hacker:plain:0aa86a:0c1420`).concat('extra:b-hacker:plain:0aa86a:0c1420') },
    { name: 'Botthew', tag: '0007', s: [1, 1, 4, 3], t: [1, 1, 2, 1], langs: 'th id vi fil hi bn ha mr', look: 'tin', title: 'lucky', emote: 'zombie', wear: [p('dish', 'hat'), 'shirt:hoodie:battery:dfe6f2:2a3148', 'pants:baggy:battery:5a6a8a:8fe04a', 'shoes:claw:chip:e0334f:8fe04a', 'extra:balloon:gear:29c4e8:e0334f', 'extra:bot:plain:f3f4f8:7f8797', 'scene:-:camo:e0334f:5a6a8a'] },
    { name: 'Megabeth', tag: '9000', s: [3, 5, 4, 1], t: [4, 3, 1, 3], langs: 'ar arz ur he en es sw te', look: 'robot', title: 'superhero', emote: 'salute', wear: ['hat:p-super-antenna:plain:1f5be0:e0252f', 'shirt:armor:plug:e0334f:dfe6f2', 'pants:cargo:plug:5a6a8a:dfe6f2', 'shoes:claw:gear:29c4e8:e0334f', 'extra:cape:battery:8fe04a:5a6a8a', 'extra:medal:plug:e0334f:ff8a1f', p('factory', 'scene')] },
  ];
  // What a skill from 1 to 5 is worth in the best language. The other languages get less.
  const TOP = { words: [0, 24, 45, 72, 104, 140], levels: [0, 4, 9, 17, 30, 48], coins: [0, 14, 40, 85, 160, 290], endless: [0, 5, 10, 18, 29, 44] }, SHARE = [1, .72, .6, .5, .42, .34, .27, .2];
  // Which achievements belong to these scores. The checks are the ones for real players.
  function reached(x, t, r) {
    const n = x.levels, part = (k, m) => Math.round(n * t[k] / 5 * m), star = [.3, .25, .2].map(v => Math.ceil(n * v)).concat([.12, .08, .04].map(v => part(1, v * 1.5)));
    const p = { n, w: Object.fromEntries(Array.from({ length: x.words }, (_, i) => [i, 1])), xp: x.xp, s: { star, obj: part(0, 1.2) + part(2, 1), perfect: part(0, .6), time: part(2, .7), combo: 3 + t[0] * 4 + Math.floor(r() * 3), best: x.best, perf4: part(0, .1), allobj: part(0, .3), endless: x.endless } };
    return ACH.filter(a => a.g !== 'other' && a.get(p) >= a.n).map(a => a.id);
  }
  function build(b, i) {
    const r = seeded('bot-' + b.name), langs = {}, best = [0, 2, 5, 9, 16, 32][b.t[3]];
    b.langs.split(' ').forEach((l, j) => {
      const [words, levels, coins, endless] = BOARDS.map((k, q) => Math.max(1, Math.round(TOP[k][b.s[q]] * SHARE[j] * (.85 + r() * .3)))), x = { words: Math.min(words, 144), levels: Math.max(levels, Math.ceil(words / 9)), coins, endless };
      x.xp = x.levels * (30 + b.t[1] * 12) + x.endless * 6; x.best = Math.max(1, Math.round(best * SHARE[j])); x.ach = reached(x, b.t, r); langs[l] = x;
    });
    const sum = k => Object.values(langs).reduce((n, x) => n + x[k], 0), av = { skin: 0, face: 0, hair: 0, hairC: 0, title: title(b.title), emote: emoteId(b.emote), look: lookId(b.look) }; for (const id of b.wear) av[slotOf(id)] = id;
    // The achievements that count once per player.
    const all = { words: sum('words'), levels: sum('levels'), coins: sum('coins'), endless: Math.max(...Object.values(langs).map(x => x.endless)), xp: sum('xp') }, own = Object.values(av).filter(v => typeof v === 'string'), has = { langs: b.langs.split(' ').length, coins: all.coins, own: own.length, char: 1, cont: 2 + b.t[1] % 3 * 2, talk: all.levels * 2, quiz: b.s[0] * 3, quizok: b.t[0] > 3, chal: b.t[1] * 3 - 2, hang: b.s[0] * 3, night: b.t[2] > 3, early: b.t[3] > 3 };
    const ach = ACH.filter(a => a.g === 'other' && has[a.kind] >= a.n).map(a => a.id);
    return { ...cleanPublic({ id: 'robot_' + String(i + 1).padStart(2, '0'), name: b.name, tag: b.tag, av, all, streak: best, langs, ach, own, count: own.length }, ''), bot: true };
  }
  let made = null;
  return { LIST, get all() { return made ||= LIST.map(build); } };
})();
