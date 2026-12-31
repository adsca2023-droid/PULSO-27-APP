// Permite abrir PULSO 27 sin conexión en iPhone y mantenerla al día.
const CACHE = 'pulso27-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const { request: r } = e;
  const url = new URL(r.url);
  if (r.method !== 'GET' || url.origin !== location.origin || /\.(apk|exe)$|version\.json$/.test(url.pathname)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Los archivos de assets/ cambian de nombre en cada versión: si están guardados, valen.
    const hit = await cache.match(r);
    if (hit && url.pathname.includes('/assets/')) return hit;
    try {
      const res = await fetch(r, r.mode === 'navigate' ? { cache: 'no-cache' } : undefined);
      if (res.ok) await cache.put(r, res.clone());
      return res;
    } catch (err) {
      if (hit) return hit;
      throw err;
    }
  })());
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((c) => (c[0] ? c[0].focus() : self.clients.openWindow('./'))));
});
