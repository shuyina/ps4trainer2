const CACHE_NAME = 'ps4trainer2-v2';
const CORE_ASSETS = [
  './',
  './index.html',
  './webrte.html',
  './jb/psfree-lapse.html',
  './jb/webkitty.html',
  './cheats-local/sample_cheats.json',
  './payloads/WebRTE_900.bin'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const asset of CORE_ASSETS) {
        try {
          const res = await fetch(asset);
          if (res.ok) await cache.put(asset, res);
        } catch (_) {}
      }
      for (const p of [
        './payloads/WebRTE_505.bin',
        './payloads/WebRTE_672.bin',
        './payloads/WebRTE_702.bin',
        './payloads/WebRTE_755.bin',
        './payloads/WebRTE_1100.bin'
      ]) {
        try {
          const res = await fetch(p);
          if (res.ok) await cache.put(p, res);
        } catch (_) {}
      }
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((res) => {
          if (
            res &&
            res.ok &&
            /\.(html|js|css|json|shn|mc4|bin|woff2?)$/i.test(url.pathname)
          ) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached || Response.error());
    })
  );
});