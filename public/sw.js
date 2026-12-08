const CACHE_PREFIX = 'mi-bar-offline-';
const CACHE_NAME = CACHE_PREFIX + 'v1';
const OFFLINE_URL = '/offline.html';

self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);
        await cache.add(new Request(OFFLINE_URL, { cache: 'reload' }));
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET' || request.mode !== 'navigate'
        || new URL(request.url).origin !== self.location.origin) {
        return;
    }

    event.respondWith((async () => {
        try {
            return await fetch(request);
        } catch {
            const cache = await caches.open(CACHE_NAME);
            return await cache.match(OFFLINE_URL) ?? Response.error();
        }
    })());
});
