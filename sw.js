/* sw.js — Service Worker
   Handles two jobs:
   1. OFFLINE: caches all app files on first load so the app
      works with no internet connection.
   2. UPDATES: when version.json changes, the app (app.js) tells
      the user and offers to refresh. Clearing caches here ensures
      the fresh content is downloaded on next load. */

const CACHE = 'sales-hub-v1';

// Every file the app needs to run offline.
// Add new assets here when you add them to the project.
const APP_SHELL = [
  './',
  './index.html',
  './app.html',
  './manifest.json',
  './version.json',
  './css/variables.css',
  './css/reset.css',
  './css/layout.css',
  './css/components.css',
  './js/register-sw.js',
  './js/nav.js',
  './js/renderer.js',
  './js/app.js',
  './data/fiber.json',
  './data/fixed-wireless.json',
];

// ── Install: pre-cache the app shell ─────────────────────
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())   // activate immediately
  );
});

// ── Activate: delete caches from old SW versions ─────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())  // take control of open pages
  );
});

// ── Fetch: serve from cache, fall back to network ────────
// Cache-first keeps the app fast and offline-capable.
// Network responses for uncached assets are stored for next time.
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  if (!event.request.url.startsWith('http')) return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request).then(response => {
        // Only cache valid, same-origin responses
        if (!response || response.status !== 200 || response.type === 'opaque') {
          return response;
        }
        const clone = response.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, clone));
        return response;
      });
    })
  );
});

// ── Message: handle commands from app.js ─────────────────
self.addEventListener('message', event => {
  if (event.data === 'CLEAR_CACHE') {
    caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k))));
  }
});
