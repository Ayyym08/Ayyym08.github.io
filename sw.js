// Désactivation de Suivi muscu : remplace l'app installée par la page « plus disponible », même hors ligne.
// Seules la page d'accueil du site (/ et /index.html) est concernée : une app placée dans un sous-dossier n'est pas touchée.
const CACHE = 'suivi-muscu-off';
const PAGES = ['/', '/index.html'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.add(new Request('./index.html', { cache: 'reload' })))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
    for (const c of await self.clients.matchAll({ type: 'window' })) {
      try { await c.navigate(c.url); } catch (err) {}
    }
  })());
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.mode !== 'navigate' || url.origin !== self.location.origin) return;
  if (!PAGES.includes(url.pathname)) return;
  e.respondWith(
    caches.match('./index.html').then(r => r || fetch(e.request))
  );
});
