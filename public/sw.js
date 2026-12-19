const CACHE = "mersel-math-v4";
const CORE = [
  "/manifest.json",
  "/icon.svg",
  "/assets/brand-mark.svg",
  "/design-system/mersel-ui.css",
  "/artifact/core/artifact-core.css",
  "/artifact/core/artifact-core.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(CORE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        try {
          const response = await fetch(
            new Request(request, { cache: "no-store" }),
          );
          if (response.ok) await cache.put(request, response.clone());
          return response;
        } catch {
          return (
            (await cache.match(request)) ||
            (await cache.match("/")) ||
            new Response(
              "You are offline. Please reconnect and reload Mersel Math.",
              {
                status: 503,
                headers: { "Content-Type": "text/plain; charset=utf-8" },
              },
            )
          );
        }
      })(),
    );
    return;
  }

  const cacheable =
    ["script", "style", "image", "font"].includes(request.destination) ||
    url.pathname.startsWith("/artifact/") ||
    url.pathname.startsWith("/design-system/") ||
    url.pathname.startsWith("/assets/") ||
    url.pathname === "/manifest.json" ||
    url.pathname === "/icon.svg";

  if (!cacheable) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(request);
        const type = response.headers.get("content-type") || "";
        if (response.ok && !type.includes("text/html")) {
          await cache.put(request, response.clone());
        }
        return response;
      } catch {
        return (await cache.match(request)) || Response.error();
      }
    })(),
  );
});
