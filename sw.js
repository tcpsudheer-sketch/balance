const CACHE = 'balance-v33';
const FILES = ['./', './index.html', './manifest.webmanifest', 
  './icon-192.png', './jakarta-400.woff2','./jakarta-500.woff2','./jakarta-600.woff2','./jakarta-700.woff2','./jakarta-800.woff2','./fraunces-600.woff2','./fraunces-600i.woff2','./fraunces-700.woff2', './icon-512.png', './icon-512-maskable.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const h=new URL(e.request.url).host;
  if (h.endsWith('googleapis.com') || h.endsWith('firebaseapp.com')) return; // live sync traffic: never cache
  e.respondWith(
    caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request).then(res => {
      const copy = res.clone();
      const u=new URL(e.request.url);
      if (res.ok && (u.origin === location.origin || u.host === 'www.gstatic.com' || u.host === 'fonts.gstatic.com' || u.host === 'fonts.googleapis.com')) caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }))
  );
});
