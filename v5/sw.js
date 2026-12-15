// Balance v5.5.1 "classic" — frozen copy served from /balance/v5/ (scope ./ = /balance/v5/ only).
// Changes vs v5.5 sw.js: own cache name; activate deletes ONLY old 'balance-v*' caches (never 'petal-*');
// lookups are limited to its own cache so it never serves another app's cached files.
const CACHE = 'balance-v5-classic-33';
const FILES = ['./', './index.html', './manifest.webmanifest', 
  './icon-192.png', './jakarta-400.woff2','./jakarta-500.woff2','./jakarta-600.woff2','./jakarta-700.woff2','./jakarta-800.woff2','./fraunces-600.woff2','./fraunces-600i.woff2','./fraunces-700.woff2', './icon-512.png', './icon-512-maskable.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // Only this app's own family, and only old classic versions: 'balance-v5-classic-*' != CACHE.
  // Never touch 'petal-*' (v5.6 root app) or the root app's legacy 'balance-v33'.
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('balance-v5-classic-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const h=new URL(e.request.url).host;
  if (h.endsWith('googleapis.com') || h.endsWith('firebaseapp.com')) return; // live sync traffic: never cache
  e.respondWith(
    caches.open(CACHE).then(c => c.match(e.request, {ignoreSearch: true})).then(hit => hit || fetch(e.request).then(res => {
      const copy = res.clone();
      const u=new URL(e.request.url);
      if (res.ok && (u.origin === location.origin || u.host === 'www.gstatic.com' || u.host === 'fonts.gstatic.com' || u.host === 'fonts.googleapis.com')) caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }))
  );
});
