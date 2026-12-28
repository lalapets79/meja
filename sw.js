/* Meja without a connection. The app itself is kept on the phone, one complete set per version, so it opens at once and never mixes old and new files.
   What you log is not in here: the page keeps that by itself and sends it later. Everything that goes to the database is left alone. */
const V = "meja-app-050eeedc", FILES = ["./","meja.css","meja.js","manifest.webmanifest","looks.webp","marble.webp","tile.webp","flame.webp","fonts/caprasimo.woff2","fonts/figtree.woff2","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","icons/apple-180.png"];
self.addEventListener("install", (e) => { e.waitUntil((async () => { const c = await caches.open(V); await c.addAll(FILES.map((f) => new Request(f, {cache: "reload"}))); await self.skipWaiting(); })()); });
self.addEventListener("activate", (e) => { e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith("meja-app-") && k !== V) await caches.delete(k); await self.clients.claim(); })()); });
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== "GET" || u.origin !== location.origin || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => { const c = await caches.open(V), hit = await c.match(r.mode === "navigate" ? "./" : r, {ignoreSearch: true}); return hit || fetch(r); })());
});
