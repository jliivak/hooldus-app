// Hooldus PWA service worker · versioon d6a59bb71d (tools/pwa.js)
// Rakenduse failid tulevad vahemälust kohe (avaneb ka ilma levita). Uus versioon: uus töötaja laeb failid otse serverist
// (cache: 'reload', mitte GitHub Pagesi ~10 min HTTP vahemälust), võtab lehe üle ja rakendus laeb end ise uuesti.
// API päringuid (teine domeen, POST) ei puututa: andmed ja ootel muudatused hoiab rakendus ise (localStorage).
const CACHE = 'hooldus-d6a59bb71d', FAILID = ["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FAILID.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.indexOf('hooldus-') === 0 && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(r, { ignoreSearch: true }).then(vana => {
    const uus = fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(v => { if (v && v.ok && v.type === 'basic') c.put(r.mode === 'navigate' ? './' : r, v.clone()); return v; }).catch(() => vana);
    return vana || uus;
  })));
});
