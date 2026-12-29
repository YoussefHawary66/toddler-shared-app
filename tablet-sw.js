/* Tablet dashboard service worker — minimal, network-first.
   Scope is restricted to ./tablet.html at registration, so it never
   touches the Toddler tracker on the same origin. */
const CACHE = "tablet-v1";
const ASSETS = ["./tablet.html", "./tablet-manifest.json", "./tablet-icon.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Only handle our own same-origin GETs; APIs/YouTube/Supabase pass through.
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (!/tablet(-manifest\.json|-icon\.svg|\.html)?$/.test(url.pathname)) return;
  // Network-first so Muse's updates + reload command always get fresh code;
  // cache is only an offline fallback.
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        const copy = r.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
