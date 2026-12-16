/* Ezeron Tech – image cache. Shows images instantly on repeat visits and on slow/offline connections.
   Stale-while-revalidate: cached copy is shown at once, a fresh copy is fetched quietly for next time. */
const CACHE = 'ez-img-v1', MAX_ITEMS = 90;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('ez-img-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim())));
async function trim(c){ const k = await c.keys(); for (let i = 0; i < k.length - MAX_ITEMS; i++) await c.delete(k[i]); }
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.destination !== 'image') return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(r);
    const net = fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) { c.put(r, res.clone()).then(() => trim(c)); } return res; })
                        .catch(() => hit);
    if (hit) { e.waitUntil(net); return hit; }
    return net;
  })());
});
