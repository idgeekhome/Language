// Signs players in who forgot their password, once an admin has said yes in the app. .github/workflows/sign-ins.yml runs it every few minutes; it needs no packages.
// JARGON_SIGNIN is a key of a Firebase service account (the whole JSON file). It can do anything in the Firebase project, so it is only ever a secret of the repository. Logs are public, so only numbers are printed.
'use strict';
const crypto = require('crypto'), fs = require('fs'), path = require('path'), vm = require('vm');
const HOUR = 36e5, YES = 24 * HOUR, ASK = 7 * 24 * HOUR, FRESH = 50 * 6e4; // a yes counts for a day, a request for a week, and a pass for an hour, so an unused one is replaced before that
const b64 = b => Buffer.from(b).toString('base64url');
const sign = (me, claims, now) => { const t = Math.floor(now / 1000), body = [{ alg: 'RS256', typ: 'JWT' }, { iss: me.client_email, iat: t, exp: t + 3600, ...claims }].map(x => b64(JSON.stringify(x))).join('.'); return `${body}.${b64(crypto.sign('sha256', Buffer.from(body), me.private_key))}`; };
// Locks a text so that only the device that made the request can open it. js/rescue.js opens it.
function seal(text, pub, id) {
  const pair = crypto.createECDH('prime256v1'), mine = pair.generateKeys(), iv = crypto.randomBytes(12), key = Buffer.from(crypto.hkdfSync('sha256', pair.computeSecret(Buffer.from(pub, 'base64url')), iv, 'jargon-sign-in:' + id, 32));
  const c = crypto.createCipheriv('aes-256-gcm', key, iv); return b64(Buffer.concat([mine, iv, c.update(text), c.final(), c.getAuthTag()]));
}

async function main() {
  if (!process.env.JARGON_SIGNIN) return console.log('Not set up yet: the secret JARGON_SIGNIN is missing.');
  let me; try { me = JSON.parse(process.env.JARGON_SIGNIN); } catch { throw new Error('JARGON_SIGNIN is not the whole JSON file'); }
  const box = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/config.js'), 'utf8'), box); const { projectId } = box.window.JARGON_FIREBASE, bosses = box.window.JARGON_ADMINS, now = Date.now(); if (me.project_id !== projectId) throw new Error('JARGON_SIGNIN is a key of another project');
  const auth = process.env.AUTH_HOST || 'https:/', db = `${process.env.DB_HOST || 'https://firestore.googleapis.com'}/v1`, base = `projects/${projectId}/databases/(default)/documents`;
  const json = async (url, o, none) => { const r = await fetch(url, { ...o, signal: AbortSignal.timeout(20000) }); if (none && r.status === 404) return null; if (!r.ok) throw new Error(`${new URL(url).hostname} answered ${r.status}`); return r.json(); };
  const pass = process.env.TEST_TOKEN || (await json('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: sign(me, { aud: 'https://oauth2.googleapis.com/token', scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/identitytoolkit' }, now) }) })).access_token;
  const headers = { Authorization: 'Bearer ' + pass, 'Content-Type': 'application/json' }, post = (url, body) => json(url, { method: 'POST', headers, body: JSON.stringify(body) }), read = f => f && (f.timestampValue ? Date.parse(f.timestampValue) : f.integerValue != null ? +f.integerValue : f.stringValue);
  const find = async (field, op, value) => (await post(`${db}/${base}:runQuery`, { structuredQuery: { from: [{ collectionId: 'resets' }], where: { fieldFilter: { field: { fieldPath: field }, op, value } }, limit: 100 } })).filter(x => x.document).map(({ document: d }) => ({ name: d.name, id: d.name.split('/').pop(), ...Object.fromEntries(Object.entries(d.fields).map(([k, v]) => [k, read(v)])) }));
  const gone = x => json(`${db}/${x.name}`, { method: 'DELETE', headers }), set = (x, o) => json(`${db}/${x.name}?${Object.keys(o).map(k => 'updateMask.fieldPaths=' + k).join('&')}&currentDocument.exists=true`, { method: 'PATCH', headers, body: JSON.stringify({ fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? { integerValue: String(v) } : { stringValue: v }])) }) });
  const boss = async uid => /^\w+$/.test(uid || '') && (bosses.includes(uid) || !!await json(`${db}/${base}/admins/${uid}`, { headers }, true));
  const sum = { ready: 0, no: 0, old: 0, failed: 0 };
  for (const x of await find('at', 'LESS_THAN', { timestampValue: new Date(now - ASK).toISOString() })) { await gone(x); sum.old++; }
  for (const x of await find('state', 'EQUAL', { stringValue: 'ok' })) {
    try {
      if (!(now - x.when < YES)) { await gone(x); sum.old++; continue; } if (x.token && now - x.made < FRESH) continue;
      // Whoever said yes still has to be an admin. For the account of an admin, only a permanent admin's yes counts, and nobody can let themselves in.
      const uid = (await post(`${auth}/identitytoolkit.googleapis.com/v1/projects/${projectId}/accounts:lookup`, { email: [x.mail] })).users?.find(u => u.email === x.mail && !u.disabled)?.localId;
      if (!uid || uid === x.by || !await boss(x.by) || await boss(uid) && !bosses.includes(x.by)) { await set(x, { state: 'no' }); sum.no++; continue; }
      await set(x, { token: seal(sign(me, { sub: me.client_email, aud: 'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit', uid }, now), x.pub, x.id), made: now }); sum.ready++;
    } catch (e) { sum.failed++; console.log('One request failed:', e.name); }
  }
  console.log(`Let in: ${sum.ready}. Refused: ${sum.no}. Out of date: ${sum.old}. Failed: ${sum.failed}.`); if (sum.failed) process.exitCode = 1;
}
module.exports = { seal, sign };
if (require.main === module) main().catch(e => { console.log('Stopped:', e.message); process.exitCode = 1; });
