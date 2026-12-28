// Keeps Jargon working without a connection. Raise VERSION whenever any file changes.
const VERSION = 'jargon-v51';
const LANGS = 'en zh hi es ar fr bn pt id ur ru de ja pcm arz mr vi te sw ha it ko tr pl nl el sv uk he th fil yue'.split(' ');
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css', 'css/go.css', 'css/admin.css',
  ...['start', 'config', 'block', 'core', 'versions', 'timed', 'faces', 'avatar', 'model', 'rig', 'stage', 'things', 'idles', 'moves', 'props', 'items', 'find', 'bots', 'land', 'art', 'wonders', 'paint', 'map', 'social', 'remind', 'rescue', 'gifts', 'talks', 'extras', 'lesson', 'hang', 'quiz', 'convo', 'levels', 'npcs', 'tutorial', 'mode', 'live', 'admin', 'players', 'translate', 'creator', 'app'].map(f => `js/${f}.js`),
  ...LANGS.map(l => `lang/${l}.js`),
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-48.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^(tilde|jargon)-/.test(k) && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// A reminder to practice arrived, see reminders/send.js. Phones want every one of them to be shown.
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch { }
  e.waitUntil(self.registration.showNotification('Jargon', { body: d.body || '👋', lang: d.lang || '', dir: 'auto', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'practice' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { const c = l.find(x => x.url.startsWith(self.registration.scope)); return c ? c.focus() : self.clients.openWindow('./'); }));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (e.request.method !== 'GET' || (url.origin !== location.origin && !font)) return; // account traffic is never stored
  if (font) { // use the stored copy, or fetch and store it
    e.respondWith(caches.open(VERSION).then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { c.put(e.request, r.clone()); return r; })));
    return;
  }
  // The app's own files: newest from the network, the stored copy when offline.
  e.respondWith(fetch(e.request).then(r => {
    // Addresses with a search part are never stored.
    if (r.ok && !url.search) { const copy = r.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
