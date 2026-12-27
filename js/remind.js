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
  row() { return `<label class="srow"><span>${esc(t('rmd'))}<small class="note">${esc(t('rmdT'))}</small></span><input type="checkbox" role="switch" id="srmd" ${this.on ? 'checked' : ''}><i></i></label>`; },
  wire(b) {
    const i = $('#srmd', b); if (!i) return; if (this.mobile && this.app) this.load().catch(() => { });
    i.onchange = async () => {
      const no = k => { i.checked = false; Sound.play('wrong'); toast(ICON.phone, t(k), 3800); }; if (this.busy) { i.checked = !i.checked; return; }
      if (!i.checked) { this.busy = true; Device.set({ remind: 0 }); Sound.play('off'); await this.drop(true); this.busy = false; return; }
      if (!this.mobile) return no('rmdPc'); if (!this.app || !this.can) return no('rmdApp'); if (S.guest || !S.uid || Players.main) return no('rmdAcc');
      const who = S; this.busy = true;
      try { // the phone only asks for permission right after a tap, so nothing may come before it
        if (await Notification.requestPermission() !== 'granted') return no('rmdNo'); if (!await this.load()) return no('rmdWait'); if (S !== who) return;
        Device.set({ remind: dayNo() }); await this.sync(true); if (S !== who) return; Sound.play('pop'); toast(ICON.tick, t('rmdOn'));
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
  // Tells the sender what changed: the phone's address, the language, the time zone, and the last day with practice.
  async sync(now) {
    if (!this.on || !S.uid || S.guest || Players.main || this.busy && !now) return; const who = S, uid = S.uid; if (!this.key && !await this.load()) return;
    const sub = JSON.stringify(await this.address()); if (S !== who) return; const mine = store.get('jargon:push'), id = mine?.uid === uid ? mine.id : uid + '_' + Array.from(crypto.getRandomValues(new Uint8Array(8)), n => (n % 36).toString(36)).join('');
    // The day the switch was turned on counts too, so a player who was away for long starts fresh.
    const d = { uid, sub, lang: S.lang, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', day: Math.max(S.streak.day || 0, Device.get().remind - 1) }, sig = JSON.stringify(d); if (!now && mine?.sig === sig && mine.id === id) return;
    await Cloud.call('PATCH', fdoc(d), false, `/push/${id}?${Object.keys(d).map(k => 'updateMask.fieldPaths=' + k).join('&')}`); store.set('jargon:push', { uid, id, sig });
  },
  // Stops reminders to this phone. The switch itself is kept, so they come back when the same player signs in again.
  async drop(off) {
    const mine = store.get('jargon:push'); if (!mine) return;
    try { if (Cloud.tok?.uid === mine.uid || store.get('jargon:tok')?.uid === mine.uid) await Cloud.call('DELETE', null, false, '/push/' + mine.id); else off = true; } catch { off = true; } store.del('jargon:push');
    if (off) try { const reg = await navigator.serviceWorker?.getRegistration(); await (await reg?.pushManager?.getSubscription())?.unsubscribe(); } catch { } // without its address the phone can't be reached, also when the line above failed
  },
  // Stops reminders to every phone of a player whose account is being deleted.
  async wipe() { try { for (const x of await OnlineSocial.list('push', 'uid')) await Cloud.call('DELETE', null, false, '/push/' + x.key); } catch { } await this.drop(); },

  /* ---------- Setting it up, by one of the two permanent admins ---------- */
  card() { return `<div class="card-s adform rmdset"><p class="note">${esc(t(this.key ? 'rmdOk' : 'rmdMakeT'))}</p><button class="btn ${this.key ? 'ghost' : 'go'} wide">${esc(t('rmdMake'))}</button></div>`; },
  adminWire(b) {
    const box = $('.rmdset', b); if (!box) return; const draw = () => { box.outerHTML = this.card(); this.adminWire(b); };
    $('button', box).onclick = async e => {
      e.target.disabled = true; try { const code = await this.make(); await ask(`<div class="adbox"><h2>${esc(t('rmd'))}</h2><p>${esc(t('rmdMakeT'))}</p><textarea class="field" rows="4" dir="ltr" readonly aria-label="${esc(t('rmdMake'))}">${esc(code)}</textarea><button type="button" class="btn go wide" data-copy>${esc(t('rmdCopy'))}</button></div>`, [[t('done'), 'ghost', 0]], m => {
        const a = $('textarea', m); a.onfocus = () => a.select(); $('[data-copy]', m).onclick = async () => { try { await navigator.clipboard.writeText(code); } catch { a.focus(); a.select(); document.execCommand('copy'); } Sound.play('claim'); toast(ICON.tick, 'JARGON_REMINDERS'); };
      }); } catch (x) { Admin.fail(x); } if (b.contains(box)) draw();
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
