// Keeps a copy on the device so the page opens without a connection.
const CACHE = 'page-1', FILES = ['./', 'manifest.webmanifest', 'icon.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const key = r.mode === 'navigate' ? self.registration.scope : r.url;
  e.respondWith(caches.open(CACHE).then(async c => {
    const old = await c.match(key);
    const fresh = fetch(key, {cache: 'no-cache'}).then(async n => { if (n.ok) await c.put(key, n.clone()); return n; });
    if (!old) return fresh;
    e.waitUntil(fresh.catch(() => {}));   // a new version shows the next time it is opened
    return old;
  }));
});
