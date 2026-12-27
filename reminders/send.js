// Sends the reminders to practice. .github/workflows/reminders.yml runs it; it needs no packages.
// JARGON_REMINDERS is the code an admin makes in the app (Admin, Reminders). Logs of this repository are public, so only numbers are printed.
'use strict';
const crypto = require('crypto'), fs = require('fs'), path = require('path'), vm = require('vm');
const AHEAD = +process.env.JARGON_AHEAD || 65 * 6e4; // GitHub starts the job only about once an hour, whatever the schedule says. So a run also waits for the reminders of the next hour, if there are any.
const LATE = 3 * 36e5; // GitHub can start a run late or skip one. A reminder that is later than this is left out.
const GAPS = [1, 2, 3, 5, 7, 10, 14, 21, 28, 42, 60]; // after how many days without practice a reminder is sent, and then no more. js/remind.js has the same list.
const HOSTS = /^([a-z0-9-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/; // nothing is ever sent to another address
const root = path.join(__dirname, '..'), b64 = b => Buffer.from(b).toString('base64url');

// What a script of the app says about something, without running the app.
function peek(file, names) { const box = { window: {}, console }; for (const n of names) box[n] ||= () => { }; vm.runInNewContext(fs.readFileSync(path.join(root, file), 'utf8'), box); return box; }
const lines = {};
function linesOf(lang) {
  if (!/^[a-z]{2,3}$/.test(lang) || !fs.existsSync(path.join(root, 'lang', lang + '.js'))) lang = 'en'; if (lines[lang]) return lines[lang];
  const box = { ALT() { } }; for (let i = 65; i < 91; i++) box['L' + String.fromCharCode(i)] = () => { }; box.L = () => { }; box.LP = (code, ui, l) => { if (code === lang && l) lines[lang] = l.trim().split('|'); };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'lang', lang + '.js'), 'utf8'), box); return lines[lang] ||= lang === 'en' ? ['Jargon'] : linesOf('en');
}
// The day (as in dayNo of the app), the hour and the minute in a time zone.
function local(tz, now) {
  let f; const o = { year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }; try { f = new Intl.DateTimeFormat('en-US', { ...o, timeZone: tz }); } catch { f = new Intl.DateTimeFormat('en-US', { ...o, timeZone: 'UTC' }); }
  const p = Object.fromEntries(f.formatToParts(now).map(x => [x.type, +x.value])); return { day: Math.floor(Date.UTC(p.year, p.month - 1, p.day) / 864e5), hour: p.hour, min: p.minute };
}
// The moment a clock in a time zone shows `at` minutes after midnight on a day.
function moment(tz, day, at) { const want = day * 864e5 + at * 6e4; let x = want; for (let i = 0; i < 2; i++) { const p = local(tz, x); x += want - (p.day * 864e5 + p.hour * 36e5 + p.min * 6e4); } return x; }
// When the next reminder is due: on the next day of the list whose time is still to come.
function next(d, now) { for (const g of GAPS) { const day = d.day + g, x = moment(d.tz, day, d.at); if (x > now && day > (d.sent || 0)) return x; } return 8e15; }
// Whether a phone whose moment has come gets a message, or only a new moment.
const due = (d, now) => !!d.test || now - d.next < LATE && (d.sent || 0) < local(d.tz, d.next).day;
// The first half of the lines fits any day, the second half is for players who were away for three days or more. The same line never comes twice in a row.
function pickLine(d, day) { const all = linesOf(d.lang), half = all.length >> 1, away = day - d.day >= 3, l = away ? all.slice(half) : all.slice(0, half), step = away ? GAPS.indexOf(day - d.day) : day, off = [...d.uid].reduce((n, c) => n + c.charCodeAt(0), 0); return l[(Math.max(0, step) + off) % l.length]; }

// Web Push: the message is encrypted for one phone (RFC 8291) and signed with the sender's key (RFC 8292).
function seal(text, p256dh, auth, salt = crypto.randomBytes(16)) {
  const me = crypto.createECDH('prime256v1'), pub = me.generateKeys(), to = Buffer.from(p256dh, 'base64url'), hkdf = (salt, key, info, n) => Buffer.from(crypto.hkdfSync('sha256', key, salt, info, n));
  const ikm = hkdf(Buffer.from(auth, 'base64url'), me.computeSecret(to), Buffer.concat([Buffer.from('WebPush: info\0'), to, pub]), 32), key = hkdf(salt, ikm, 'Content-Encoding: aes128gcm\0', 16), nonce = hkdf(salt, ikm, 'Content-Encoding: nonce\0', 12);
  const c = crypto.createCipheriv('aes-128-gcm', key, nonce), size = Buffer.alloc(4); size.writeUInt32BE(4096); return Buffer.concat([salt, size, Buffer.from([pub.length]), pub, c.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), c.final(), c.getAuthTag()]);
}
function pass(origin, jwk, now) {
  const body = [{ typ: 'JWT', alg: 'ES256' }, { aud: origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: 'https://github.com/idgeekhome/language' }].map(x => b64(JSON.stringify(x))).join('.');
  return `vapid t=${body}.${b64(crypto.sign('sha256', Buffer.from(body), { key: crypto.createPrivateKey({ key: jwk, format: 'jwk' }), dsaEncoding: 'ieee-p1363' }))}, k=${b64(Buffer.concat([Buffer.from([4]), Buffer.from(jwk.x, 'base64url'), Buffer.from(jwk.y, 'base64url')]))}`;
}
async function push(d, text, jwk, now) {
  const s = JSON.parse(d.sub), u = new URL(s.endpoint); if (u.protocol !== 'https:' || u.port || !HOSTS.test(u.hostname)) return 410;
  const r = await fetch(u, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000), headers: { TTL: '10800', Urgency: 'normal', Topic: 'practice', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', Authorization: pass(u.origin, jwk, now) }, body: seal(JSON.stringify({ body: text, lang: d.lang }), s.keys.p256dh, s.keys.auth) }); return r.status;
}

async function main() {
  if (!process.env.JARGON_REMINDERS) return console.log('Reminders are not set up yet: the secret JARGON_REMINDERS is missing.');
  const me = JSON.parse(Buffer.from(process.env.JARGON_REMINDERS.trim(), 'base64').toString()), cfg = peek('js/config.js', []).window, { apiKey, projectId } = cfg.JARGON_FIREBASE, test = process.env.JARGON_TEST === '1', start = Date.now(), sleep = ms => new Promise(ok => setTimeout(ok, ms));
  const json = async (url, o) => { const r = await fetch(url, { ...o, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`${new URL(url).hostname} answered ${r.status}`); return r.json(); };
  const auth = process.env.AUTH_HOST || 'https:/', base = `${process.env.DB_HOST || 'https://firestore.googleapis.com'}/v1/projects/${projectId}/databases/(default)/documents`;
  let headers, since = 0; // the sign-in lasts an hour, so a long run signs in again
  const signIn = async () => { if (Date.now() - since < 27e5) return; const { idToken } = await json(`${auth}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: me.email, password: me.password, returnSecureToken: true }) }); headers = { Authorization: 'Bearer ' + idToken, 'Content-Type': 'application/json' }; since = Date.now(); };
  // The phones whose moment comes before a time; a run by hand reads the phones of the permanent admins.
  const read = async (by, limit) => {
    await signIn(); const got = [], where = test ? { field: { fieldPath: 'uid' }, op: 'IN', value: { arrayValue: { values: cfg.JARGON_ADMINS.map(u => ({ stringValue: u })) } } } : { field: { fieldPath: 'next' }, op: 'LESS_THAN_OR_EQUAL', value: { integerValue: String(by) } };
    for (const x of await json(`${base}:runQuery`, { method: 'POST', headers, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'push' }], where: { fieldFilter: where }, ...(test ? {} : { orderBy: [{ field: { fieldPath: 'next' }, direction: 'ASCENDING' }] }), limit } }) })) if (x.document) { const f = x.document.fields, d = { id: x.document.name.split('/').pop() }; for (const k in f) d[k] = f[k].stringValue ?? +f[k].integerValue; got.push(d); }
    return got;
  };
  // A run started by hand is a test: it goes only to the permanent admins, right away.
  const sum = { sent: 0, gone: 0, failed: 0, moved: 0 }, note = (d, o) => json(`${base}/push/${d.id}?${Object.keys(o).map(k => 'updateMask.fieldPaths=' + k).join('&')}&currentDocument.exists=true`, { method: 'PATCH', headers, body: JSON.stringify({ fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { integerValue: String(v) }])) }) });
  const round = async () => { const now = Date.now(), got = await read(now, 5000); for (let i = 0; i < got.length; i += 20) await Promise.all(got.slice(i, i + 20).map(async d => {
    try {
      const plan = o => note(d, { ...o, test: 0, next: next({ ...d, ...o }, now) }); if (!test && !due(d, now)) { await plan({}); sum.moved++; return; }
      const day = local(d.tz, test || d.test ? now : d.next).day, code = await push(d, pickLine(d, day), me.jwk, now);
      if (code === 404 || code === 410) { await fetch(`${base}/push/${d.id}`, { method: 'DELETE', headers }); sum.gone++; } // the app was removed from that phone, or reminders were switched off there
      else if (code >= 200 && code < 300) { sum.sent++; if (!test) await plan(d.test ? {} : { sent: day }); } // a test doesn't replace the reminder of that day
      else { sum.failed++; console.log('A push service answered', code); if (d.test && !test) await plan({}); } // a test is tried once, a reminder until it is too late
    } catch (e) { sum.failed++; console.log('One reminder failed:', e.name); }
  })); return got.length; };
  // While someone is due soon, the job looks again every minute, and right on time. Whoever practices in the meantime is no longer due by then.
  let seen = 0; for (;;) { seen += await round(); if (test) break; const [soon] = await read(start + AHEAD, 1); if (!soon || Date.now() > start + AHEAD) break; const left = soon.next - Date.now(); await sleep(left > 0 ? Math.min(left + 500, 6e4) : 6e4); }
  console.log(`${test ? 'Test for admins. ' : ''}Phones: ${seen}. Sent: ${sum.sent}. No longer there: ${sum.gone}. Moved to later: ${sum.moved}. Failed: ${sum.failed}.`); if (sum.failed && !sum.sent) process.exitCode = 1;
}
module.exports = { seal, pass, due, next, moment, pickLine, linesOf, local, GAPS, HOSTS };
if (require.main === module) main().catch(e => { console.log('Stopped:', e.message); process.exitCode = 1; });
