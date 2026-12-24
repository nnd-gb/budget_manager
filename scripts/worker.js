const prefix = "gbudget-" + self.registration.scope + "-";
const previous = "finpilot-" + self.registration.scope + "-";
const key = prefix + version;
const urls = files.map((f) => new URL(f, self.registration.scope).href);
self.addEventListener("install", (event) =>
  event.waitUntil(caches.open(key).then((cache) => cache.addAll(urls))),
);
self.addEventListener("message", (e) => {
  if (e.data === "update") self.skipWaiting();
});
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if ((name.startsWith(prefix) || name.startsWith(previous)) && name !== key) await caches.delete(name);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  url.search = "";
  url.hash = "";
  if (url.href === self.registration.scope) url.pathname += "index.html";
  if (urls.includes(url.href))
    event.respondWith(
      caches.open(key).then(async (c) => (await c.match(url.href)) || fetch(event.request)),
    );
});
