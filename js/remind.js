// Reminders to practice: the switch in Settings, and what the sender needs to know about this phone.
// The app can't wake itself up, so a job on GitHub sends them, see reminders/send.js. sw.js shows them.
'use strict';
const Remind = {
  key: store.get('jargon:pushkey') || '', busy: false,
  get mobile() { return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1; }, // an iPad says it is a Mac
  get app() { return !!navigator.standalone || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches; },
  get can() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; },
  get on() { return !!S && !!Device.get().remind && this.mobile && this.app && this.can && Notification.permission === 'granted'; },
  // The public half of the sender's key. An admin makes it once.
  async load() {
    if (!Cloud.on) return ''; const r = await fetch(`${Cloud.docs()}/config/push?key=${Cloud.cfg.apiKey}`); if (r.status === 404) this.key = ''; else if (!r.ok) throw new Error('HTTP' + r.status); else this.key = undoc(await r.json()).key || '';
    store.set('jargon:pushkey', this.key); return this.key;
  },
  // When the reminder comes, in minutes after midnight. Six in the evening until the player picks another time.
  get at() { return Device.get().remindAt ?? 1080; },
  row() { const at = this.at, two = n => String(n).padStart(2, '0'); return `<label class="srow"><span>${esc(t('rmd'))}<small class="note">${esc(t('rmdT'))}</small></span><input type="checkbox" role="switch" id="srmd" ${this.on ? 'checked' : ''}><i></i></label><div class="rmdat" ${this.on ? '' : 'hidden'}><label for="rmdtime">${esc(t('rmdAt'))}</label><input type="time" class="field" id="rmdtime" value="${two(Math.floor(at / 60))}:${two(at % 60)}"></div>`; },
  wire(b) {
    const i = $('#srmd', b); if (!i) return; if (this.mobile && this.app) this.load().catch(() => { });
    const more = $('.rmdat', b), time = $('#rmdtime', b); let later = 0;
    time.onchange = () => { const [h, m] = time.value.split(':').map(Number); if (isNaN(h) || isNaN(m)) return; Device.set({ remindAt: h * 60 + m }); clearTimeout(later); later = setTimeout(() => this.sync().then(() => Sound.play('pop'), () => toast(ICON.cross, t('netErr'))), 900); }; // a phone's time wheel reports every stop on the way
    i.onchange = async () => {
      const no = k => { i.checked = false; more.hidden = true; Sound.play('wrong'); toast(ICON.phone, t(k), 3800); }; if (this.busy) { i.checked = !i.checked; return; }
      if (!i.checked) { this.busy = true; Device.set({ remind: 0 }); more.hidden = true; Sound.play('off'); await this.drop(true); this.busy = false; return; }
      if (!this.mobile) return no('rmdPc'); if (!this.app || !this.can) return no('rmdApp'); if (S.guest || !S.uid || Players.main) return no('rmdAcc');
      const who = S; this.busy = true;
      try { // the phone only asks for permission right after a tap, so nothing may come before it
        if (await Notification.requestPermission() !== 'granted') return no('rmdNo'); if (!await this.load()) return no('rmdWait'); if (S !== who) return;
        Device.set({ remind: dayNo() }); await this.sync(true); if (S !== who) return; more.hidden = false; Sound.play('pop'); toast(ICON.tick, t('rmdOn'));
      } catch (e) { if (S === who) { Device.set({ remind: 0 }); no(e.message === 'HTTP403' ? 'rmdWait' : 'netErr'); } } finally { this.busy = false; }
    };
  },
  bytes: s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)),
  text: b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  // The address of this phone. When the sender got a new key, the old address no longer works and a new one is made.
  async address() {
    const reg = await navigator.serviceWorker.ready; let sub = await reg.pushManager.getSubscription();
    const key = sub?.options?.applicationServerKey; if (key && this.text(key) !== this.key) { await sub.unsubscribe(); sub = null; }
    return sub || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: this.bytes(this.key) });
  },
  // After how many days without practice a reminder comes, and then no more. reminders/send.js has the same list.
  GAPS: [1, 2, 3, 5, 7, 10, 14, 21, 28, 42, 60],
  // The moment the next one is due.
  next(day, at) { for (const g of this.GAPS) { const d = new Date((day + g) * 864e5), x = new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), Math.floor(at / 60), at % 60).getTime(); if (x > Date.now()) return x; } return 8e15; },
  // Tells the sender what changed: the phone's address, the language, the time zone, the time to send, and the last day with practice.
  async sync(now) {
    if (!this.on || !S.uid || S.guest || Players.main || this.busy && !now) return; const who = S, uid = S.uid; if (!this.key && !await this.load()) return;
    const sub = JSON.stringify(await this.address()); if (S !== who) return; const mine = store.get('jargon:push'), id = mine?.uid === uid ? mine.id : uid + '_' + Array.from(crypto.getRandomValues(new Uint8Array(8)), n => (n % 36).toString(36)).join('');
    // The day the switch was turned on counts too, so a player who was away for long starts fresh.
    const d = { uid, sub, lang: S.lang, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', day: Math.max(S.streak.day || 0, Device.get().remind - 1), at: this.at }, sig = JSON.stringify(d); if (!now && mine?.sig === sig && mine.id === id) return;
    d.next = this.next(d.day, d.at); await Cloud.call('PATCH', fdoc(d), false, `/push/${id}?${Object.keys(d).map(k => 'updateMask.fieldPaths=' + k).join('&')}`); store.set('jargon:push', { uid, id, sig });
  },
  // Stops reminders to this phone. The switch itself is kept, so they come back when the same player signs in again.
  async drop(off) {
    const mine = store.get('jargon:push'); if (!mine) return;
    try { if (Cloud.tok?.uid === mine.uid || store.get('jargon:tok')?.uid === mine.uid) await Cloud.call('DELETE', null, false, '/push/' + mine.id); else off = true; } catch { off = true; } store.del('jargon:push');
    if (off) try { const reg = await navigator.serviceWorker?.getRegistration(); await (await reg?.pushManager?.getSubscription())?.unsubscribe(); } catch { } // without its address the phone can't be reached, also when the line above failed
  },
  // Stops reminders to every phone of a player whose account is being deleted.
  async wipe() { try { for (const x of await OnlineSocial.list('push', 'uid')) await Cloud.call('DELETE', null, false, '/push/' + x.key); } catch { } await this.drop(); },

  /* ---------- In the Admin tab: a test for every admin, and the set-up for the two permanent ones ---------- */
  card() { return (this.key ? `<div class="card-s rmdtest"><p class="note">${esc(t('rmdTestT'))}</p><button class="btn go wide">${esc(t('rmdTest'))}</button></div>` : '') + (Admin.always(Cloud.tok?.uid) ? this.setup() : ''); },
  // Asks the sender for a reminder right away, on all phones of this admin that have reminders on.
  async test() {
    await Cloud.token(); const l = await OnlineSocial.list('push', 'uid', 'EQUAL', 20, Cloud.tok.uid); if (!l.length) { Sound.play('wrong'); return toast(ICON.phone, t('rmdFirst'), 3800); }
    for (const x of l) await Cloud.call('PATCH', fdoc({ test: 1, next: Date.now() }), false, `/push/${x.key}?updateMask.fieldPaths=test&updateMask.fieldPaths=next&currentDocument.exists=true`); Sound.play('claim'); toast(ICON.tick, t('rmdTestT'), 3800);
  },
  setup() { return `<div class="card-s rmdset"><p class="note">${esc(t(this.key ? 'rmdOk' : 'rmdMakeT'))}</p><button class="btn ${this.key ? 'ghost' : 'go'} wide">${esc(t('rmdMake'))}</button></div>`; },
  adminWire(b) {
    const all = $('.rmdadmin', b); if (!all) return; const draw = () => { all.innerHTML = this.card(); this.adminWire(b); }, try1 = $('.rmdtest button', all), box = $('.rmdset', all);
    if (try1) try1.onclick = async () => { try1.disabled = true; try { await this.test(); } catch (e) { Admin.fail(e); } try1.disabled = false; };
    if (!this.asked) { this.asked = true; const was = this.key; this.load().then(k => { if (k !== was && b.contains(all)) draw(); }).catch(() => { }); } if (!box) return;
    $('button', box).onclick = async e => {
      e.target.disabled = true; try { const code = await this.make(); await ask(`<div class="adbox"><h2>${esc(t('rmd'))}</h2><p>${esc(t('rmdMakeT'))}</p><textarea class="field" rows="4" dir="ltr" readonly aria-label="${esc(t('rmdMake'))}">${esc(code)}</textarea><button type="button" class="btn go wide" data-copy>${esc(t('rmdCopy'))}</button></div>`, [[t('done'), 'ghost', 0]], m => {
        const a = $('textarea', m); a.onfocus = () => a.select(); $('[data-copy]', m).onclick = async () => { try { await navigator.clipboard.writeText(code); } catch { a.focus(); a.select(); document.execCommand('copy'); } Sound.play('claim'); toast(ICON.tick, 'JARGON_REMINDERS'); };
      }); } catch (x) { Admin.fail(x); } if (b.contains(all)) draw();
    };
  },
  // Makes the key pair and an account for the sender. The private half is only in the code that is shown once; it is stored nowhere.
  async make() {
    const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']), jwk = await crypto.subtle.exportKey('jwk', pair.privateKey), key = this.text(await crypto.subtle.exportKey('raw', pair.publicKey));
    const rand = () => this.text(crypto.getRandomValues(new Uint8Array(18))), email = `reminders.${rand().toLowerCase().replace(/[^a-z0-9]/g, '')}@example.com`, password = rand(), j = await Cloud.post(Cloud.auth('signUp'), { email, password, returnSecureToken: true });
    await Cloud.token(); await OnlineSocial.put('/config/push', { key, sender: j.localId, by: Cloud.tok.uid, at: Date.now() }); this.key = key; store.set('jargon:pushkey', key);
    return btoa(JSON.stringify({ email, password, jwk: { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y, d: jwk.d } }));
  },
};
