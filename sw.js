// Bài học service worker. Encrypted lesson files are content-addressed (random name per version) -> cache-first.
// App shell, data/index.bin and data/meta.json -> network-first with cache fallback (works offline).
const C = "baihoc-v3";
const SHELL = ["./", "index.html", "app.js?v=3", "style.css?v=3", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).catch(() => {})); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("baihoc-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  const immutable = /\/data\/[0-9a-f]{20}\.bin$/.test(u.pathname);
  const key = r.mode === "navigate" ? "./" : r;
  if (immutable) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(n => { if (n.ok) { const cp = n.clone(); caches.open(C).then(c => c.put(r, cp)); } return n; })));
    return;
  }
  e.respondWith(fetch(r).then(n => { if (n && n.ok && n.type === "basic" && !n.redirected) { const cp = n.clone(); caches.open(C).then(c => c.put(key, cp)).catch(() => {}); } return n; })
    .catch(() => caches.match(key).then(m => m || caches.match(r, { ignoreSearch: true })).then(m => m || new Response("Ngoại tuyến", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }))));
});
