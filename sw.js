const CACHE = 'jcbx-v0.1';
const CORE = ['./', 'index.html', 'app.html', 'manifest.json', 'assets/logo.svg', 'assets/icon-192.png', 'assets/icon-512.png',
  'assets/m1a.jpg', 'assets/m1b.jpg', 'assets/m2a.jpg', 'assets/m2b.jpg', 'assets/m3a.jpg', 'assets/s1a.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const url = new URL(req.url);
  // version.json is never cached, so the app can always detect a new version
  if (url.pathname.endsWith('version.json')) return;
  const isPage = req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('.json');
  if (isPage) {
    // network first for pages, so updates show up
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true })));
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(n => { const c = n.clone(); caches.open(CACHE).then(x => x.put(req, c)); return n; })));
  }
});
