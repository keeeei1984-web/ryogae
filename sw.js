// 更新版を公開するときは VERSION を上げてください
const VERSION = 'v5';
const PREFIX = 'fx-' + self.registration.scope + '-';
const CACHE = PREFIX + VERSION;
const ASSETS = ['./', './sw.js', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(path => new Request(path, {cache:'reload'})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const url = new URL(req.url);
  url.search = '';
  if (!ASSETS.some(path => new URL(path, self.registration.scope).href === url.href)) return;
  const cache = caches.open(CACHE);
  const hit = cache.then(c => c.match(url.href));
  const net = fetch(url.href, {cache:'no-cache'});
  e.waitUntil(net.then(res => {
    if (!res.ok || res.redirected) return;
    const copy = res.clone();
    return cache.then(c => c.put(url.href, copy));
  }).catch(() => {}));
  e.respondWith(hit.then(saved => saved || net));
});
