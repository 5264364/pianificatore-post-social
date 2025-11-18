const CACHE_NAME = 'socialplanner-v3';
const URLS_TO_CACHE = [
  '/',
  '/index.html',
  '/logo.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache and caching core assets');
        return cache.addAll(URLS_TO_CACHE);
      })
  );
  self.skipWaiting();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') {
    return;
  }

  event.respondWith(
    // Strategy: Cache-first, then network. For navigation, fallback to index.html.
    caches.match(event.request).then(cachedResponse => {
      // Return from cache if available
      if (cachedResponse) {
        return cachedResponse;
      }

      // Not in cache, fetch from network
      return fetch(event.request).then(networkResponse => {
        // We don't cache Firestore API calls or other dynamic content
        if (event.request.url.includes('firestore.googleapis.com')) {
          return networkResponse;
        }

        // Cache valid responses from our origin
        if (networkResponse.ok && event.request.url.startsWith(self.location.origin)) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => {
        // Network request failed, probably offline
        // For navigation requests, this is the critical part that solves the 404 issue.
        if (event.request.mode === 'navigate') {
          console.log('Fetch failed, returning index.html from cache');
          return caches.match('/index.html');
        }
        // For other failed requests (e.g. images), we don't have a fallback
      });
    })
  );
});

self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});