self.oninstall = (e) =>
  e.waitUntil(caches.open(version).then((c) => c.addAll(files)));
self.onmessage = (e) => {
  if (e.data === "activate") self.skipWaiting();
};
self.onactivate = (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith("rush-") && key !== version)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  );
self.onfetch = (e) => {
  const url = new URL(e.request.url);
  if (
    e.request.method !== "GET" ||
    url.origin !== location.origin ||
    !files.includes(url.pathname)
  )
    return;
  if (e.request.mode === "navigate") {
    e.respondWith(
      (async () => {
        try {
          const response = await fetch(e.request, { cache: "no-cache" });
          if (response.ok) return response;
          return (
            (await caches.match(url.pathname, { cacheName: version })) ||
            response
          );
        } catch (error) {
          const cached = await caches.match(url.pathname, {
            cacheName: version,
          });
          if (cached) return cached;
          throw error;
        }
      })(),
    );
    return;
  }
  e.respondWith(
    caches
      .open(version)
      .then(async (c) => (await c.match(url.pathname)) || fetch(e.request)),
  );
};
