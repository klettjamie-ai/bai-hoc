// Bài học service worker (v10).
// Encrypted lesson files are content-addressed (random name per version) → cache-first.
// Shell, navigations, data/index.bin and data/meta.json → network-first with {cache:'no-store'}
// so GitHub Pages' Cache-Control: max-age=600 cannot keep a stale index.html (which would still
// point at app.js?v=5 / v=6). Falls back to the SW cache when offline.
const C = "baihoc-v10";
const SHELL = ["./", "index.html", "app.js?v=10", "style.css?v=10", "manifest.webmanifest?v=10", "icon-180.png?v=10", "icon-192.png?v=10", "icon-512.png?v=10", "icon-512-maskable.png?v=10", "favicon-32.png?v=10"];
const net = r => fetch(typeof r === "string" ? r : r, { cache: "no-store" });

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "no-store" })))).catch(() => {}));
});

self.addEventListener("activate", e => {
  // If this replaces a previous Bài học worker, force every open window to reload so a client still
  // showing the old shell (v5/v6 tabs) navigates through this worker and gets a fresh index.html.
  e.waitUntil((async () => {
    const keys = await caches.keys();
    const old = keys.filter(x => x.startsWith("baihoc-") && x !== C);
    await Promise.all(old.map(x => caches.delete(x)));
    await self.clients.claim();
    if (!old.length) return;
    const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    await Promise.all(list.map(c => c.navigate(c.url).catch(() => {})));
  })());
});

self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  const immutable = /\/data\/[0-9a-f]{20}\.bin$/.test(u.pathname);
  const key = r.mode === "navigate" ? "./" : r;
  if (immutable) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(n => { if (n.ok) { const cp = n.clone(); caches.open(C).then(c => c.put(r, cp)); } return n; })));
    return;
  }
  e.respondWith(net(r).then(n => { if (n && n.ok && n.type === "basic" && !n.redirected) { const cp = n.clone(); caches.open(C).then(c => c.put(key, cp)).catch(() => {}); } return n; })
    .catch(() => caches.match(key).then(m => m || caches.match(r, { ignoreSearch: true })).then(m => m || new Response("Ngoại tuyến", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }))));
});
