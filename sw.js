/*
 * Offline shell for the app.
 *
 * Lives at the root of the project on purpose: a service worker can only
 * control pages at or below its own folder, and GitHub Pages cannot send the
 * Service-Worker-Allowed header. Every path below is relative, so the same file
 * works at a domain root and under /repo-name/.
 *
 * Bump VERSION whenever index.html, the assets or this list change. That is the
 * only cache invalidation mechanism, and it is deliberate: no build step.
 */
const VERSION = 'v18';
const CACHE = 'bianca-' + VERSION;
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/styles.css',
  './assets/core.js',
  './assets/lang-ar.js',
  './assets/lang-en.js',
  './assets/lang-de.js',
  './assets/modules.js',
  './assets/tax-data.js',
  './assets/tax-i18n.js',
  './assets/tax.js',
  './assets/lang-tools.js',
  './assets/tools2.js',
  './assets/app.js',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png'
];

// Every precache entry comes from the network, never from the HTTP cache.
// Without this, a first load right after a deploy copies the previous version
// out of the browser's HTTP cache into the new cache, and that stale copy then
// survives every reload. 'reload' forces a revalidation with the host, so the
// bytes that land in the cache are the ones the server has now.
function freshFetch(url) {
  return fetch(new Request(new URL(url, self.location.href).href, {
    cache: 'reload',
    credentials: 'same-origin'
  }));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all(ASSETS.map((url) =>
        freshFetch(url).then((response) => {
          if (!response || !response.ok) {
            throw new Error('precache failed: ' + url + ' (' + (response && response.status) + ')');
          }
          return cache.put(url, response);
        })
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Documents (a reload while offline) fall back to the cached shell.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Everything else: cache first, then network, then cache again.
  event.respondWith(
    caches.match(request).then((hit) => {
      if (hit) return hit;
      return fetch(request).then((response) => {
        if (response && response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      });
    })
  );
});
