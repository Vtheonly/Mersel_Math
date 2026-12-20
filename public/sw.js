const CACHE = "mersel-math-v14";

const CORE_ASSETS = [
  "/assets/lucide.svg",
  "/assets/app-192.png",
  "/assets/app-512.png",
  "/lessons/fractions/",
  "/lessons/fractions/index.html",
  "/lessons/fractions/fractions.css",
  "/lessons/fractions/lessons.js",
  "/lessons/fractions/fractions.js",
  "/lessons/division/assets/scenarios.js",
  "/lessons/division/assets/world-3d.css?v=13",
  "/lessons/division/assets/world-3d.js?v=13",
  "/",
  "/index.html",
  "/manifest.json",
  "/assets/brand-mark.svg",
  "/design-system/mersel-ui.css",
  "/pwa/mersel-pwa.js",
  "/artifact/core/artifact-core.css",
  "/artifact/core/artifact-core.js",
  "/artifact/long-division/",
  "/artifact/long-division/index.html",
  "/artifact/long-division/assets/division-math.js?v=10",
  "/artifact/long-division/assets/long-division.css?v=10",
  "/artifact/long-division/assets/long-division.js?v=11",
  "/lessons/division/",
  "/lessons/division/index.html",
  "/lessons/division/assets/lesson.css",
  "/lessons/division/assets/lesson.js?v=13",
];

function offlineFallbackResponse() {
  const html = `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
    <title>Mersel Math — غير متصل</title>
    <style>
      body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#f9f6ee;color:#1b3228;font-family:system-ui,-apple-system,sans-serif;text-align:center}
      .box{max-width:380px;background:#fff;border:2px solid #e3dcc9;border-radius:24px;padding:26px;box-shadow:0 6px 0 #e6dec9}
      h1{font-size:20px;color:#1f5a45;margin:10px 0 8px}
      p{font-size:14px;line-height:1.7;color:#41574c;margin:0 0 18px}
      a,button{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:10px 20px;border-radius:14px;background:#1f5a45;color:#fff;font-weight:700;border:0;text-decoration:none;cursor:pointer;font-size:14px}
    </style>
  </head>
  <body>
    <main class="box">
      <div style="font-size:38px"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#WifiOff></use></svg></div>
      <h1>أنت غير متصل بالإنترنت حالياً</h1>
      <p>يمكنك إعادة المحاولة عند عودة الشبكة، أو العودة إلى الصفحة الرئيسية المخزّنة محلياً.</p>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
        <button type="button" onclick="location.reload()">إعادة المحاولة</button>
        <a href="/" style="background:#e4f4ec;color:#1f5a45">الرئيسية</a>
      </div>
    </main>
  </body>
</html>`;
  return new Response(html, {
    status: 503,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        Promise.allSettled(
          CORE_ASSETS.map((url) =>
            cache.add(new Request(url, { cache: "reload" })),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key.startsWith("mersel-math-") && key !== CACHE).map((key) => caches.delete(key)),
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

  // Navigation requests: network-first, falling back to cached route or "/"
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        try {
          const response = await fetch(
            new Request(request, { cache: "no-store" }),
          );
          if (response.ok) {
            await cache.put(request, response.clone());
          }
          return response;
        } catch {
          const normalized = url.pathname.endsWith("/")
            ? url.pathname
            : `${url.pathname}/`;
          return (
            (await cache.match(request)) ||
            (await cache.match(url.pathname)) ||
            (await cache.match(normalized)) ||
            (await cache.match(`${normalized}index.html`)) ||
            (await cache.match("/")) ||
            offlineFallbackResponse()
          );
        }
      })(),
    );
    return;
  }

  // Same-origin static assets: stale-while-revalidate
  const cacheable =
    ["script", "style", "image", "font", "manifest"].includes(
      request.destination,
    ) ||
    url.pathname.startsWith("/artifact/") ||
    url.pathname.startsWith("/design-system/") ||
    url.pathname.startsWith("/lessons/") ||
    url.pathname.startsWith("/pwa/") ||
    url.pathname.startsWith("/assets/") ||
    url.pathname === "/manifest.json";

  if (!cacheable) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(request);

      const networkPromise = fetch(request)
        .then((response) => {
          const type = response.headers.get("content-type") || "";
          if (response.ok && !type.includes("text/html")) {
            cache.put(request, response.clone()).catch(() => {});
          }
          return response;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(networkPromise);
        return cached;
      }

      const fresh = await networkPromise;
      return fresh || Response.error();
    })(),
  );
});
