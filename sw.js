const CACHE_NAME = 'escudo-iphone-v2.0.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/data.js',
  './js/scanner.js',
  './js/app.js',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/favicon-64.png',
  './profiles/Escudo-DNS-Quad9-AntiMalware.mobileconfig',
  './profiles/Escudo-DNS-Cloudflare-AntiMalware.mobileconfig',
  './profiles/Escudo-DNS-Cloudflare-Familiar.mobileconfig',
  './calendar/Revision-Semanal-Seguridad-iPhone.ics'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Only intercept same-origin requests; let live threat-intel API queries go directly to network
  if (url.origin !== self.location.origin) return;

  // Ensure Apple .mobileconfig files are served with exact application/x-apple-aspen-config MIME type for Safari native installer
  if (url.pathname.endsWith('.mobileconfig')) {
    event.respondWith(
      fetch(req)
        .catch(() => caches.match(req))
        .then(async (res) => {
          if (!res) return new Response('Profile not found', { status: 404 });
          const body = await res.arrayBuffer();
          const filename = url.pathname.split('/').pop() || 'Escudo-DNS.mobileconfig';
          return new Response(body, {
            status: 200,
            headers: {
              'Content-Type': 'application/x-apple-aspen-config',
              'Content-Disposition': `attachment; filename="${filename}"`,
              'Cache-Control': 'no-cache'
            }
          });
        })
    );
    return;
  }

  // Ensure .ics files are served with text/calendar MIME type for Apple Calendar native importer
  if (url.pathname.endsWith('.ics')) {
    event.respondWith(
      fetch(req)
        .catch(() => caches.match(req))
        .then(async (res) => {
          if (!res) return new Response('Calendar file not found', { status: 404 });
          const body = await res.arrayBuffer();
          return new Response(body, {
            status: 200,
            headers: {
              'Content-Type': 'text/calendar; charset=utf-8',
              'Cache-Control': 'no-cache'
            }
          });
        })
    );
    return;
  }

  // Stale-while-revalidate for app shell so offline / Airplane Mode always works instantly
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
