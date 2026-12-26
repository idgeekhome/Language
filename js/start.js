// Runs before everything else: the screen size chosen on this device, and the short opening animation.
'use strict';
const Start = (() => {
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const cur = read('jargon:cur'), who = cur && read('jargon:save:' + cur.toLowerCase()), el = document.querySelector('#intro');

  /* Screen size. Phones and tablets get a wider or narrower page, computers zoom the page. */
  const SIZES = { default: 1, small: .8, medium: .92 }, meta = document.querySelector('meta[name=viewport]'), plain = meta.content, touch = matchMedia('(pointer: coarse)').matches;
  const scale = d => d && d.size === 'custom' ? Math.min(1.6, Math.max(.6, +d.zoom || 1)) : SIZES[d && d.size] || 1;
  const fit = d => {
    const z = scale(d); if (touch) meta.content = z === 1 ? plain : `initial-scale=${z}, minimum-scale=${z}, maximum-scale=${z}, viewport-fit=cover`; else document.documentElement.style.zoom = z === 1 ? '' : z;
  };
  fit(who && (read('jargon:dev') || {})[who.pid]);

  /* Opening animation: the J slides from right to left and leaves the word Jargon behind it. */
  const off = who ? !who.set.anim || who.set.intro === false : matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ctx = null, shown = Promise.resolve();
  if (off) el.remove();
  else {
    const pics = [...el.querySelectorAll('img')], go = () => new Promise(ok => { el.classList.add('go'); sound(performance.now()); setTimeout(ok, 900); });
    shown = Promise.race([Promise.all(pics.map(i => i.decode())).catch(() => { }), new Promise(ok => setTimeout(ok, 1500))]).then(go);
    setTimeout(() => el.remove(), 9000); // never stay in the way if the app cannot load
  }
  // Browsers only allow sound before the first tap on some devices. Where they don't, the animation is silent.
  function sound(t0) {
    if (who && !who.set.sound) return; try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    ctx.resume().then(() => {
      const late = (performance.now() - t0) / 1000; if (late > .25) return; const now = ctx.currentTime - late;
      const note = (f, at, len, vol, type = 'triangle', to) => { const o = ctx.createOscillator(), g = ctx.createGain(), n = Math.max(ctx.currentTime, now + at); o.type = type; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + len); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(vol, n + .01); g.gain.exponentialRampToValueAtTime(.0008, n + len); o.connect(g).connect(ctx.destination); o.start(n); o.stop(n + len + .02); };
      note(240, 0, .6, .09, 'sine', 720); [523, 587, 659, 784, 880].forEach((f, i) => note(f, .17 + i * .085, .16, .13)); [523, 784, 1047].forEach(f => note(f, .64, .5, .1));
    }).catch(() => { });
  }
  return {
    fit, SIZES, scale,
    get ctx() { return ctx; },
    // Called once the app behind it is ready: fades into the screen the player was on.
    async done() { await shown; if (!el.isConnected) return; el.classList.add('bye'); setTimeout(() => el.remove(), 420); },
  };
})();
