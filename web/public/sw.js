/*
 * Service worker för Adventskalendern.
 * SÄKERHETSREGEL: /api/* (inloggning, kalenderdata, luckinnehåll, bilder) cachas ALDRIG.
 * Endast appens skal (HTML, JS, CSS, ikoner) cachas, så att inga låsta eller framtida luckor
 * kan exponeras via PWA-cache. Kalendern kräver internetanslutning.
 */
const VERSION = 'adventskalendern-v0.1.0';
const SHELL = ['/', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/favicon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const OFFLINE_HTML = `<!doctype html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ingen anslutning</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0f1d33;color:#fff;font-family:system-ui;text-align:center;padding:1rem">
<div><h1 style="font-family:Georgia,serif;color:#f1d58a">Ingen anslutning</h1><p>Adventskalendern behöver internet för att öppna luckor.<br>Försök igen när du är ansluten.</p>
<button onclick="location.reload()" style="padding:.7rem 1.4rem;border-radius:999px;border:0;background:#a4161a;color:#fff;font-weight:700">Försök igen</button></div></body></html>`;

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return; // Aldrig cache för API och skyddade filer.

  // Navigering: nätverk först, fallback till cachat skal (innehåller ingen kalenderdata).
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put('/', copy));
          return res;
        })
        .catch(async () => (await caches.match('/')) ?? new Response(OFFLINE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })),
    );
    return;
  }

  // Byggda tillgångar har hash i filnamnet: cache först.
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/')) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ??
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(VERSION).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
  }
});
