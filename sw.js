const CACHE = 'ops360-202612102305';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // API calls always go to the server
  if (u.pathname.endsWith('/sw.js')) return;   // the update check must always see the real file
  e.respondWith(new Promise(res => {
    let done = false;
    const saved = () => caches.match(e.request).then(r => r || caches.match('index.html'));
    const t = setTimeout(() => { saved().then(r => { if (r && !done) { done = true; res(r); } }); }, 3500);   // weak signal: open the saved copy instead of waiting
    fetch(e.request).then(r => { clearTimeout(t); const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); if (!done) { done = true; res(r); } })
      .catch(() => { clearTimeout(t); saved().then(r => { if (!done) { done = true; res(r); } }); });
  }));
});