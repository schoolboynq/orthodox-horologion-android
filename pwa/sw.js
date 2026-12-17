const CACHE = 'horologion-offline-1.2.0';
const ASSETS = ['./', './index.html', './psalms.js', './days.js', './julian.js', './passages.js', './verses.js', './menaion.js', './menaion/01.js', './menaion/02.js', './menaion/03.js', './menaion/04.js', './menaion/05.js', './menaion/06.js', './menaion/07.js', './menaion/08.js', './menaion/09.js', './menaion/10.js', './menaion/11.js', './menaion/12.js', './cycle.js', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("horologion-offline-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
