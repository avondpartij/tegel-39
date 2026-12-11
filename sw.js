/* Deeli · service worker: de app werkt volledig zonder verbinding.
   Alles komt meteen uit de cache (snel openen); op de achtergrond wordt een nieuwe versie opgehaald,
   die je bij de volgende start ziet. Verhoog VERSION bij elke publicatie. */
const VERSION = 'deeli-2026-12-11-2';
const SHELL = [
  './',
  './index.html',
  './fonts/Archivo-normal.woff2',
  './fonts/BricolageGrotesque-normal.woff2',
  './fonts/DMSerifDisplay-italic.woff2',
  './fonts/DMSerifDisplay-normal.woff2',
  './fonts/Fraunces-italic.woff2',
  './fonts/Fraunces-normal.woff2',
  './fonts/InstrumentSerif-italic.woff2',
  './fonts/InstrumentSerif-normal.woff2',
  './fonts/MartianMono-normal.woff2',
  './fonts/Oswald-normal.woff2',
  './fonts/SpaceGrotesk-normal.woff2',
  './fonts/Syne-normal.woff2',
  './fonts/Unbounded-normal.woff2',
  './fonts/fonts.css',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './icon.svg',
  './manifest.webmanifest',
  './vendor/hairline.LICENSE',
  './vendor/hairline.js',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const key = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(key, { ignoreSearch: true });
    const net = fetch(req).then(r => { if (r.ok) c.put(key, r.clone()); return r; }).catch(() => hit);
    if (hit) { e.waitUntil(net); return hit; }
    return net;
  }));
});
