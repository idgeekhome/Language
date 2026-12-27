// Getting back into an account without its password: the player asks the admins, an admin says yes, and the device that asked is signed in.
// The app can't let anyone into an account by itself, so a job on GitHub does that part, see rescue/approve.js.
// The secret word is only ever sent as a slow hash. Admins see whether two of them are the same, never the word.
'use strict';
const Rescue = {
  busy: false, open: [], // open: the requests an admin still has to look at
  // The request this device made: its id, which nobody can guess, and the private key that only this device has.
  get mine() { return store.get('jargon:ask'); },
  clean: v => v.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' '),
  // Null when a word is good enough. Things that others can see or guess first don't count.
  problem(v, ...known) { const w = this.clean(v); return [...w].length < 4 || new Set(w).size < 3 || known.some(k => k && this.clean(k) === w) ? 'swBad' : null; },
  async hash(word, mail) {
    const enc = new TextEncoder(), key = await crypto.subtle.importKey('raw', enc.encode(this.clean(word)), 'PBKDF2', false, ['deriveBits']);
    return Remind.text(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('jargon-secret-word:' + mail), iterations: 600000 }, key, 256));
  },
  // Saves the secret word of the player who is signed in. Without a word it only notes the email, so that admins can find the player.
  async keep(word) {
    const mail = Cloud.email, d = { mail, at: Date.now(), ...(word ? { word: await this.hash(word, mail) } : {}) };
    await Cloud.call('PATCH', fdoc(d), false, `/secrets/${Cloud.tok.uid}?${Object.keys(d).map(k => 'updateMask.fieldPaths=' + k).join('&')}`);
  },
  field: (id = 'sword', note = 'swordT') => `<label for="${id}">${esc(t('sword'))}</label><input id="${id}" class="field" dir="auto" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false"><p class="note">${esc(t(note))}</p>`,
  // Adds or changes the word. Changing it needs the password, so nobody can do it on a phone that was left open.
  async word() {
    const who = S, had = !!S.word, y = await ask(`<h2>${esc(t('sword'))}</h2>${this.field()}${had ? pwField('wpass', 'password', 'current-password') : ''}${errLine}`, [[t('cancel'), 'ghost', 0], [t('save'), 'go', 1]], () => $('#sword').focus(), async () => {
      const w = $('#sword').value, pw = had && cleanPw($('#wpass').value), bad = this.problem(w, S.name, fullName(S), Cloud.email, Cloud.email.split('@')[0], pw); if (bad) return bad;
      if (had) await Cloud.signIn(Cloud.email, pw); await Cloud.mine(); try { await this.keep(w); } catch (e) { return e.message === 'HTTP403' ? 'askOff' : 'netErr'; }
    });
    if (S !== who) return; if (y) { S.word = 1; save(); toast(ICON.tick, t('sword')); } return y;
  },
  // Players from before secret words are asked for one, once. After that it is in Settings.
  async offer() { const who = S; S.wordAsk = 1; save(); if (!await this.word() && S === who) this.keep().catch(() => { }); },

  /* ---------- Asking ---------- */
  url(id) { return `${Cloud.docs()}/resets/${id}?key=${Cloud.cfg.apiKey}`; },
  async forgot() {
    if (this.mine) return this.status(); const from = $('#mail')?.value || guest.email;
    const y = await ask(`<h2>${esc(t('forgot'))}</h2><p>${esc(t('forgotT'))}</p>${mailField('fmail', from)}${this.field('fword', 'swordNo')}<label for="fnote">${esc(t('askNote'))}</label><textarea id="fnote" class="field" rows="2" maxlength="200" dir="auto"></textarea>${errLine}`, [[t('cancel'), 'ghost', 0], [t('askGo'), 'go', 1]], () => $('#fmail').focus(), async () => {
      const mail = cleanMail($('#fmail').value), bad = mailProblem(mail); if (bad) return bad;
      try { await this.send(mail, $('#fword').value, $('#fnote').value.trim()); } catch (e) { return e.message === 'NET' ? 'netErr' : 'askOff'; }
    });
    if (y) { Sound.play('claim'); this.status(); }
  },
  async send(mail, word, note) {
    const pair = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']), key = await crypto.subtle.exportKey('jwk', pair.privateKey), pub = Remind.text(await crypto.subtle.exportKey('raw', pair.publicKey)), id = Remind.text(crypto.getRandomValues(new Uint8Array(24)));
    const d = { mail, note, pub, state: 'ask', lang: uiLang(), word: this.clean(word) ? await this.hash(word, mail) : '' };
    // Kept first: a request that was sent just before the app closed can still be picked up.
    store.set('jargon:ask', { id, mail, key, at: Date.now() });
    try { await Cloud.post(`${Cloud.docs()}:commit?key=${Cloud.cfg.apiKey}`, { writes: [{ update: { name: `projects/${Cloud.cfg.projectId}/databases/(default)/documents/resets/${id}`, ...fdoc(d) }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }] }); } catch (e) { store.del('jargon:ask'); throw e; }
  },
  async look(id) { let r; try { r = await fetch(this.url(id)); } catch { throw new Error('NET'); } if (r.status === 404) return null; if (!r.ok) throw new Error('NET'); return undoc(await r.json()); },
  drop(id) { return fetch(this.url(id), { method: 'DELETE' }).catch(() => { }); },
  // What happened to the request so far.
  async status(ok = this.ok) {
    const m = this.mine; if (!m) return; this.shown = true; const y = await ask(`<h2>${esc(t('forgot'))}</h2><p dir="ltr"><b>${esc(m.mail)}</b></p><p>${esc(t(ok ? 'askOk' : 'askSent'))}</p><p class="note">${esc(t('askTime'))}</p>`, [[t('askStop'), 'ghost', 'stop'], [t('cont'), 'go', 0]]); this.shown = false;
    if (y === 'stop' && this.mine?.id === m.id) { store.del('jargon:ask'); this.ok = false; this.drop(m.id); } else this.check();
  },
  // Looks for an answer while nobody is signed in here.
  async check() {
    const m = this.mine; if (!m || S || this.busy || acting || document.hidden || $('#pw2') || $('#modal.open') && !this.shown) return; this.busy = true; let d;
    try { d = await this.look(m.id); } catch { return; } finally { this.busy = false; } if (S || acting || this.mine?.id !== m.id || Cloud.email) return;
    if (!d || d.state === 'no') { this.spin(); store.del('jargon:ask'); this.ok = false; if (d) this.drop(m.id); this.shut(); Sound.play('wrong'); return void ask(`<h2>${esc(t('forgot'))}</h2><p>${esc(t('askNo'))}</p>`, [[t('cont'), 'go', 0]]); }
    if (d.state === 'ok' && !this.ok) { this.ok = true; this.shut(); if (!d.token) this.spin('askOk', true); } if (d.token) { this.shut(); this.spin(); this.back(); }
  },
  // Grays out the screen under a turning circle, from an admin's yes until the player is in. Without a text it goes away.
  spin(text, stop) {
    $('.rwait')?.remove(); $('#sky').inert = !!text; if (!text) return; const d = document.createElement('div'); d.className = 'rwait'; d.dataset.ui = ''; d.setAttribute('role', 'status');
    d.innerHTML = `<div><i></i><b>${esc(t(text))}</b>${stop ? `<p>${esc(t('askTime'))}</p><button class="btn ghost">${esc(t('askStop'))}</button>` : ''}</div>`; $('#modal').after(d); applyDir(); if (stop) $('button', d).onclick = () => { const m = this.mine; this.spin(); this.ok = false; store.del('jargon:ask'); if (m) this.drop(m.id); Sound.play('off'); };
  },
  // Closes the window about the request, and never another one.
  shut() { if (this.shown) $('#modal .acts').lastElementChild.click(); },
  // Opens what the job left for this device: a pass that signs in to the account, once and for an hour.
  async unlock(d, m) {
    const b = Remind.bytes(d.token), info = new TextEncoder().encode('jargon-sign-in:' + m.id), mine = await crypto.subtle.importKey('jwk', m.key, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']), theirs = await crypto.subtle.importKey('raw', b.slice(0, 65), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const raw = await crypto.subtle.importKey('raw', await crypto.subtle.deriveBits({ name: 'ECDH', public: theirs }, mine, 256), 'HKDF', false, ['deriveKey']), key = await crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: b.slice(65, 77), info }, raw, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(65, 77) }, key, b.slice(77)));
  },
  // The way back in: choosing a new password. The pass is only used once there is one, because Firebase wants a fresh sign-in for that.
  back() {
    const m = this.mine; Sound.play('claim');
    page(`<h1>${esc(t('pwNew'))}</h1><p dir="ltr"><b>${esc(m.mail)}</b></p><p>${esc(t('askIn'))}</p>${pwField('pass', 'pwNew', 'new-password')}${pwField('pw2', 'pw2', 'new-password')}${errLine}${safeNote()}`, 'cont', async () => {
      const pw = cleanPw($('#pass').value), bad = pwProblem(pw) || (pw !== cleanPw($('#pw2').value) ? 'pw2Bad' : null); if (bad) return bad; this.spin('checking'); try { return await this.enter(m, pw); } finally { this.spin(); }
    }, [['askStop', () => { store.del('jargon:ask'); this.ok = false; this.drop(m.id); signin(); }]]);
    $('#pass').focus({ preventScroll: true });
  },
  // Sets the new password and opens the account. Gives back the key of an error.
  async enter(m, pw) {
    const d = await this.look(m.id); if (!d?.token) { store.del('jargon:ask'); this.ok = false; return 'askNo'; }
    let j; try { j = await Cloud.post(Cloud.auth('signInWithCustomToken'), { token: await this.unlock(d, m), returnSecureToken: true }); } catch (e) { return e.message === 'NET' ? 'netErr' : 'askLate'; }
    await Cloud.post(Cloud.auth('update'), { idToken: j.idToken, password: pw, returnSecureToken: true }); await Cloud.signIn(m.mail, pw); store.del('jargon:ask'); this.ok = false; await this.drop(m.id); try { await into(); } catch { signin(); }
  },
  // Someone who is still signed in hears about a request for their account, and can stop it.
  async guard() {
    if (!S?.uid || Players.main || this.told === S.uid) return; const who = S, l = await OnlineSocial.list('resets', 'mail', 'EQUAL', 20, Cloud.email); if (S !== who) return; const open = l.filter(x => x.state !== 'no');
    if (!open.length) { this.told = S.uid; return; } if (Lesson.on || Tour.on || $('#modal.open') || !$('#sky').hidden) return; this.told = S.uid;
    if (await ask(`<h2>${esc(t('forgot'))}</h2><div class="warnline">${ICON.warn}</div><p>${esc(t('wasYou'))}</p>`, [[t('wasMe'), 'ghost', 0], [t('wasNot'), 'red', 1]])) { await Promise.all(open.map(x => this.drop(x.key))); toast(ICON.tick, t('wasNot')); }
  },

  /* ---------- In the Admin tab ---------- */
  async load() { this.list = (await OnlineSocial.asked({ from: [{ collectionId: 'resets' }], orderBy: [{ field: { fieldPath: 'at' }, direction: 'DESCENDING' }], limit: 40 })).filter(x => x.state !== 'no'); this.open = this.list.filter(x => x.state === 'ask'); badge(); return this.list; },
  // Admins hear about new requests when they open the app or come back to it.
  async news() { if (!isAdmin) return; const was = store.get('jargon:asks') || 0; await this.load(); const last = Math.max(0, ...this.open.map(x => x.at)); if (last > was) { store.set('jargon:asks', last); toast(ICON.warn, t('adAskNew'), 4200); } },
  async adminList(box, live) {
    if (!box) return; const none = k => `<p class="note card-s">${esc(t(k))}</p>`, who = {}; let faces = [], key;
    try { const l = await this.load(); key = Admin.always(Cloud.tok.uid) && await Cloud.call('GET', null, false, '/config/signin').then(x => x ? 1 : 0, () => false); await Promise.all([...new Set(l.map(x => x.mail))].map(async m => { who[m] = (await OnlineSocial.list('secrets', 'mail', 'EQUAL', 1, m))[0]; })); faces = await Social.people(Object.values(who).filter(Boolean).map(x => x.key)); } catch (e) { if (live()) box.innerHTML = none(e.message === 'HTTP403' ? 'adRules' : 'netErr'); return; } if (!live()) return;
    store.set('jargon:asks', Math.max(store.get('jargon:asks') || 0, ...this.open.map(x => x.at)));
    const word = x => !x.word ? ['nope', 'adWordNot'] : !who[x.mail]?.word ? ['nope', 'adWordNone'] : who[x.mail].word === x.word ? ['yep', 'adWordOk'] : ['nope', 'adWordBad'];
    const face = x => { const u = faces.find(f => f.uid === who[x.mail]?.key); return u ? `<div class="adface">${faceName(u)}</div>` : `<p class="note">${esc(t('adAskWho'))}</p>`; }, boss = x => who[x.mail] && Admin.isOne(who[x.mail].key);
    const about = x => { const [c, k] = word(x); return `${face(x)}<p dir="ltr"><b>${esc(x.mail)}</b></p>${who[x.mail] ? `<p class="adword ${c}">${c === 'yep' ? ICON.tick : ICON.warn}<span>${esc(t(k))}</span></p>` : ''}${x.note ? `<p class="adsaid" dir="auto">${esc(x.note)}</p>` : ''}${boss(x) ? `<p class="note">${esc(t('adAskAdm'))}</p>` : ''}`; };
    box.innerHTML = this.list.map(x => `<div class="card-s adreset" data-r="${esc(x.key)}">${about(x)}<p class="note">${esc(whenText(x.at))}</p><div class="fbtns">${x.state === 'ok' ? `<p class="note">${esc(t('adAskWait'))}</p>${Admin.btn('runGo', 'run', 'go')}` : Admin.btn('adYes', 'ok', 'go')}${Admin.btn(x.state === 'ok' ? 'askStop' : 'adNoB', 'no', 'ghost')}</div></div>`).join('') || none('adAskNone'); if (key !== false) this.setup(box, key); applyDir();
    box.onclick = async e => {
      const k = e.target.closest('[data-adm]')?.dataset.adm, x = k && this.list.find(r => r.key === e.target.closest('[data-r]').dataset.r); if (!x) return; Sound.play('tap');
      if (k === 'ok' && boss(x) && !Admin.always(Cloud.tok.uid)) { Sound.play('wrong'); return toast(ICON.warn, t('adAskAdm'), 3800); }
      if (k === 'ok' && !await ask(`<div class="adbox"><h2>${esc(t('adYes'))}</h2>${about(x)}<p>${esc(t('adAskQ'))}</p></div>`, [[t('cancel'), 'ghost', 0], [t('adYes'), 'go', 1]])) return;
      try { if (k === 'run') await this.start(); else if (x.state === 'ok') await this.drop(x.key); else { await this.answer(x.key, k); if (k === 'ok') await this.start(); } Sound.play('claim'); } catch (err) { Admin.fail(err); } if (live()) this.adminList(box, live);
    };
  },
  /* The job on GitHub is started right after a yes, because GitHub's own timer can be hours late. That needs a GitHub key that can only manage the jobs of this repository. Admins can read it, players can't. */
  JOB: 'https://api.github.com/repos/idgeekhome/language/actions/workflows/sign-ins.yml/dispatches',
  NEW: 'https://github.com/settings/personal-access-tokens/new?name=Jargon+sign-ins&description=Starts+the+job+that+lets+players+back+in&target_name=idgeekhome&expires_in=366&actions=write',
  async run(key) {
    key ||= undoc(await Cloud.call('GET', null, false, '/config/signin') || {}).key; if (!key) return false;
    try { return (await fetch(this.JOB, { method: 'POST', headers: { Authorization: 'Bearer ' + key, Accept: 'application/vnd.github+json' }, body: JSON.stringify({ ref: 'main' }) })).status < 300; } catch { return false; }
  },
  // Starts the job and tells the admin when that did not work.
  async start() { if (await this.run().catch(() => false)) return; Sound.play('wrong'); toast(ICON.warn, t('runFail'), 5000); },
  // Where a permanent admin saves the key. It is tried out before it is kept.
  setup(box, has) {
    box.insertAdjacentHTML('beforeend', `<form class="card-s adform adkey"><p class="note">${esc(t(has ? 'runOk' : 'runT'))}</p><a class="link" href="${this.NEW}" target="_blank" rel="noopener">${esc(t('runNew'))}</a><label for="adkey">${esc(t('runKey'))}</label><div><input id="adkey" class="field" type="password" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…"><button class="btn go">${esc(t('save'))}</button></div>${errLine}</form>`);
    const f = $('.adkey', box), b = $('button', f); f.onsubmit = async e => {
      e.preventDefault(); const key = $('#adkey').value.trim(), no = k => { $('.err', f).textContent = t(k); Sound.play('wrong'); }; if (b.disabled) return; if (!/^github_pat_\w{20,250}$/.test(key)) return no('runBad'); b.disabled = true; // the older kind of key can do far too much
      try { if (!await this.run(key)) return no('runBad'); await OnlineSocial.put('/config/signin', { key, by: Cloud.tok.uid, at: Date.now() }); $('.note', f).textContent = t('runOk'); $('#adkey').value = $('.err', f).textContent = ''; Sound.play('claim'); toast(ICON.tick, t('runOk'), 3500); } catch (x) { Admin.fail(x); } finally { b.disabled = false; }
    };
  },
  answer(id, state) { return Cloud.call('POST', { writes: [{ update: { name: `projects/${Cloud.cfg.projectId}/databases/(default)/documents/resets/${id}`, ...fdoc({ state, by: Cloud.tok.uid }) }, updateMask: { fieldPaths: ['state', 'by'] }, updateTransforms: [{ fieldPath: 'when', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: true } }] }, false, ':commit'); },
};
setInterval(() => Rescue.check(), 20000); setInterval(() => Rescue.ok && Rescue.check(), 6000); document.addEventListener('visibilitychange', () => Rescue.check());
