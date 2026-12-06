// Service worker NutriSport : l'app fonctionne hors ligne et s'ouvre instantanement.
// HTML : on sert tout de suite la copie en cache, et on verifie en arriere-plan s'il existe
//        une nouvelle version ; si oui, elle est mise en cache et la page propose de recharger.
//        (Avant : reseau d'abord -> chaque ouverture attendait le telechargement de la page.)
// Autres fichiers : cache d'abord.
const CACHE = 'nutrisport-v31';
const PAGE = './nutrisport.html';
const ASSETS = ['./', PAGE, './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Telecharge la page, la met en cache et previent l'app si le contenu a change.
async function majPage(req, ancienne) {
  const res = await fetch(req, { cache: 'no-cache' });
  if (!res.ok) return res;
  const cache = await caches.open(CACHE);
  await cache.put(req, res.clone());
  if (ancienne) {
    const [a, b] = await Promise.all([ancienne.text(), res.clone().text()]);
    if (a !== b) {
      const clients = await self.clients.matchAll({ type: 'window' });
      clients.forEach(c => c.postMessage({ type: 'ns-update' }));
    }
  }
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const isPage = req.mode === 'navigate' || req.destination === 'document';
  if (isPage) {
    e.respondWith((async () => {
      const cached = await caches.match(req, { ignoreSearch: true });
      if (cached) {
        // Reponse immediate depuis le cache, verification de mise a jour en parallele
        e.waitUntil(majPage(req, cached.clone()).catch(() => {}));
        return cached;
      }
      // Premiere visite : reseau, avec la page en cache en secours hors ligne
      try { return await majPage(req, null); }
      catch (err) { return (await caches.match(PAGE)) || Response.error(); }
    })());
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res;
    })));
  }
});
