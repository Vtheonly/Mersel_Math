Below is the complete, **in-place, multi-file redesign** of **Mersel Math** — keeping the existing Vite + React landing hub, unified CSS design system, reusable `<division-artifact>` web component, long-division reference, and interactive division lesson intact while transforming the entire project into a **mobile-first, general-purpose mathematics PWA**.

### Summary of Architectural & Visual Improvements

1. **General-Purpose Math Platform Identity (not division-only)**
   - Redesigned `src/App.tsx` and the new `src/components/*` + `src/data/curriculum.ts` so the landing page presents **4 balanced math worlds** (**الحساب**, **الأعداد والكسور**, **الجبر والأنماط**, **الهندسة والقياس**) plus shared **interactive labs**, a **daily progress & streak card**, **horizontal swipeable topic filter chips**, and a **live search bar**.
   - Division (`مفتاح القسمة`) and Long Division (`القسمة المطوّلة`) sit cleanly inside **Arithmetic** as active flagship modules instead of dominating the header, hero, or legend.
   - Replaced the division-only hero formula (`15 ÷ 3 = 5`) with a product landing hero featuring a **soft mint/lavender curved backdrop**, **crisp typography**, **a realistic mobile app preview** showing all 4 math worlds, and **floating stat chips** on wider screens.

2. **Mobile-First Layouts, Safe Areas & Zero Overflow**
   - Switched `html, body` from `overflow-x: hidden` to **`overflow-x: clip`** so `position: sticky` headers stay reliable across mobile Safari/Chrome.
   - Rebuilt `mersel-ui.css`, `src/styles.css`, `artifact-core.css`, `long-division.css`, and `lesson.css` mobile-first (`320px+` base, enhanced via `min-width` breakpoints at `640px`, `900px`, `1080px`) with `min-width: 0` / `minmax(0, 1fr)` grid safety.
   - Made the sticky top bar compact on phones (icon-only install/action buttons below `640px` so nothing spills horizontally at `320px–390px`).
   - Raised interactive controls (step dots, mode buttons, filter chips, stepper `+/−`, keypad keys, preset pills) to **≥ `44px`** touch targets with `env(safe-area-inset-*)` padding.
   - Unified the **native-app-style Bottom Tab Bar** (`.mm-bottom-nav`) across `/`, `/lessons/division/`, and `/artifact/long-division/`.

3. **Unified PWA Infrastructure & Shared Progress Store**
   - Consolidated PWA metadata into **one canonical `public/manifest.json`** (`id: "/"`, `scope: "/"`, `start_url: "/"`, `display: "standalone"`, separate `any` / `maskable` icon entries, and platform shortcuts).
   - Removed the conflicting Blob manifest inside `lesson.js` that trapped installs on `/lessons/division/`.
   - Added **`public/pwa/mersel-pwa.js`** so static HTML pages (`/lessons/division/` and `/artifact/long-division/`) share SW registration, install prompt handling, the bottom-sheet install modal, runtime PNG `apple-touch-icon` synthesis (zero 404s, zero duplicate manifests), and offline status detection.
   - Upgraded **`public/sw.js` (`mersel-math-v5`)** to resiliently pre-cache **all core HTML routes and assets** via `Promise.allSettled`, serve cached routes offline with an Arabic fallback, and keep stale-while-revalidate speed for static assets.
   - Unified `localStorage` into `mersel_math_progress_v1` (auto-migrating existing `mersel_div_stars` and `mersel_div_doneLessons`) so stars, streak days, completed lessons, and "continue learning" sync seamlessly between the division lesson and the main landing page.

4. **Real Codebase Bugs Fixed in Place**
   - Fixed unstyled quiz buttons in `lesson.js` (`btn primary` / `btn primary small` → `mm-btn mm-btn-primary` / `mm-btn-sm`).
   - Fixed literal `"ready."` placeholder wording in `long-division.js`.
   - Removed redundant `buildSteps()` call inside `DivisionArtifact.renderExtras()` and reset `activeStep` cleanly when problem attributes change.
   - Added missing keyframes/utility classes referenced by `lesson.js` (`fadeIn`, `.pop`, `.bounce`, `.shake-it`, `.pulse-next`).
   - Cleaned up redundant `curEx = EXAMPLES[2]` dead assignment in `lesson.js`.
   - Restored missing `public/assets/brand-mark.svg` with a general-purpose math grid mark.

5. **File Organization**
   - **Modified (14):** `index.html`, `public/manifest.json`, `public/sw.js`, `public/design-system/mersel-ui.css`, `public/artifact/core/artifact-core.css`, `public/artifact/core/artifact-core.js`, `public/artifact/long-division/assets/long-division.css`, `public/artifact/long-division/assets/long-division.js`, `public/artifact/long-division/index.html`, `public/lessons/division/index.html`, `public/lessons/division/assets/lesson.css`, `public/lessons/division/assets/lesson.js`, `src/main.tsx`, `src/styles.css`.
   - **Created (13):** `public/assets/brand-mark.svg`, `public/pwa/mersel-pwa.js`, `src/types/platform.ts`, `src/data/curriculum.ts`, `src/hooks/usePwaInstall.ts`, `src/hooks/usePlatformProgress.ts`, `src/components/Icons.tsx`, `src/components/AppShell.tsx`, `src/components/InstallModal.tsx`, `src/components/PlatformHero.tsx`, `src/components/ProgressPanel.tsx`, `src/components/ModuleExplorer.tsx`, `src/App.tsx`.
   - **Untouched:** `public/artifact/long-division/assets/division-math.js`, `tsconfig.json`, `vite.config.ts`.
   - **Safe to delete:** `public/artifact/long-division/assets/reference.css` (unused legacy stylesheet).

---

### 1. Root Entry & PWA Core

#### `index.html` _(modified)_

```html
<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1, viewport-fit=cover"
    />
    <meta name="theme-color" content="#1f5a45" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="apple-mobile-web-app-title" content="Mersel Math" />
    <meta
      name="description"
      content="Mersel Math — تطبيق ويب تقدّمي (PWA) لتعلّم الرياضيات بكل فروعها عبر الخطوات المرئية والمختبرات التفاعلية، ويعمل على الهاتف والحاسوب وحتى بدون إنترنت."
    />
    <link rel="manifest" href="/manifest.json" />
    <link rel="icon" type="image/svg+xml" href="/assets/brand-mark.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Roboto+Mono:wght@500;700&display=swap"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="/design-system/mersel-ui.css" />
    <title>Mersel Math — تعلّم الرياضيات بالفهم والرؤية</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

#### `public/assets/brand-mark.svg` _(new — general-purpose math grid mark)_

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192" width="192" height="192">
  <defs>
    <linearGradient id="mmBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2a9166" />
      <stop offset="100%" stop-color="#174936" />
    </linearGradient>
  </defs>
  <rect width="192" height="192" rx="46" fill="url(#mmBg)" />
  <rect x="20" y="20" width="152" height="152" rx="34" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="4" />

  <!-- Top-left: + (Arithmetic) -->
  <rect x="38" y="38" width="52" height="52" rx="16" fill="#f4b93b" />
  <path d="M64 52v24M52 64h24" stroke="#3f2704" stroke-width="8" stroke-linecap="round" />

  <!-- Top-right: − / wave (Algebra / Numbers) -->
  <rect x="102" y="38" width="52" height="52" rx="16" fill="#ffffff" fill-opacity="0.96" />
  <path d="M115 72c6-16 14-16 20 0s8-8 10-18" fill="none" stroke="#1f5a45" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" />

  <!-- Bottom-left: Geometry triangle -->
  <rect x="38" y="102" width="52" height="52" rx="16" fill="#ffffff" fill-opacity="0.96" />
  <polygon points="64,114 48,142 80,142" fill="none" stroke="#d9583b" stroke-width="6.5" stroke-linejoin="round" />

  <!-- Bottom-right: Fraction / Division balance -->
  <rect x="102" y="102" width="52" height="52" rx="16" fill="#a8e8cb" />
  <circle cx="128" cy="116" r="5" fill="#174936" />
  <rect x="113" y="125" width="30" height="6" rx="3" fill="#174936" />
  <circle cx="128" cy="140" r="5" fill="#174936" />
</svg>
```

#### `public/manifest.json` _(modified — single canonical app-wide manifest)_

```json
{
  "id": "/",
  "name": "Mersel Math — منصّة تعلّم الرياضيات بالفهم",
  "short_name": "Mersel Math",
  "description": "تطبيق ويب تقدّمي لتعلّم الحساب والكسور والجبر والهندسة عبر الخطوات المرئية والمختبرات التفاعلية.",
  "lang": "ar",
  "dir": "rtl",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "display_override": ["standalone", "minimal-ui"],
  "orientation": "portrait-primary",
  "background_color": "#f9f6ee",
  "theme_color": "#1f5a45",
  "categories": ["education", "kids"],
  "icons": [
    {
      "src": "/assets/brand-mark.svg",
      "sizes": "any",
      "type": "image/svg+xml",
      "purpose": "any"
    },
    {
      "src": "/assets/brand-mark.svg",
      "sizes": "any",
      "type": "image/svg+xml",
      "purpose": "maskable"
    }
  ],
  "shortcuts": [
    {
      "name": "استكشف المواضيع",
      "short_name": "المواضيع",
      "url": "/#topics",
      "icons": [
        {
          "src": "/assets/brand-mark.svg",
          "sizes": "any",
          "type": "image/svg+xml"
        }
      ]
    },
    {
      "name": "مفتاح القسمة",
      "short_name": "درس القسمة",
      "url": "/lessons/division/",
      "icons": [
        {
          "src": "/assets/brand-mark.svg",
          "sizes": "any",
          "type": "image/svg+xml"
        }
      ]
    },
    {
      "name": "مرجع القسمة المطوّلة",
      "short_name": "المرجع",
      "url": "/artifact/long-division/",
      "icons": [
        {
          "src": "/assets/brand-mark.svg",
          "sizes": "any",
          "type": "image/svg+xml"
        }
      ]
    }
  ]
}
```

> **iOS/Legacy Android note:** `public/pwa/mersel-pwa.js` (and `src/hooks/usePwaInstall.ts`) automatically renders a crisp 192×192 PNG `<link rel="apple-touch-icon">` at runtime from the math-grid mark without creating a conflicting second manifest. If you later add static raster files (`/icons/icon-192.png` and `/icons/icon-512.png`), append them directly to `"icons"` here.

#### `public/sw.js` _(modified — v5 resilient precaching of all routes + assets)_

```javascript
const CACHE = "mersel-math-v5";

const CORE_ASSETS = [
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
  "/artifact/long-division/assets/division-math.js",
  "/artifact/long-division/assets/long-division.css",
  "/artifact/long-division/assets/long-division.js",
  "/lessons/division/",
  "/lessons/division/index.html",
  "/lessons/division/assets/lesson.css",
  "/lessons/division/assets/lesson.js",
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
      <div style="font-size:38px">📡</div>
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
```

#### `public/pwa/mersel-pwa.js` _(new — shared PWA & progress helper for static pages)_

```javascript
(() => {
  "use strict";

  const PROGRESS_KEY = "mersel_math_progress_v1";
  const DEFAULT_PROGRESS = {
    stars: 0,
    completedLessons: [],
    streakDays: 0,
    lastActiveDate: null,
    todayCompleted: 0,
    dailyGoal: 3,
    recentModuleId: null,
  };

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function daysBetween(isoA, isoB) {
    if (!isoA || !isoB) return Infinity;
    const a = new Date(`${isoA}T00:00:00`).getTime();
    const b = new Date(`${isoB}T00:00:00`).getTime();
    return Math.round(Math.abs(b - a) / 86400000);
  }

  function safeReadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function safeWriteJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  }

  function loadProgress() {
    const saved = safeReadJSON(PROGRESS_KEY, null);
    if (saved && typeof saved === "object") {
      const merged = {
        ...DEFAULT_PROGRESS,
        ...saved,
        completedLessons: Array.isArray(saved.completedLessons)
          ? saved.completedLessons
          : [],
      };
      if (
        merged.lastActiveDate &&
        daysBetween(merged.lastActiveDate, todayISO()) > 0
      ) {
        merged.todayCompleted = 0;
        if (daysBetween(merged.lastActiveDate, todayISO()) > 1) {
          merged.streakDays = 0;
        }
      }
      return merged;
    }

    // One-time migration from original division lesson keys
    const legacyStars = Number(safeReadJSON("mersel_div_stars", 0)) || 0;
    const legacyDone = safeReadJSON("mersel_div_doneLessons", []);
    const migrated = {
      ...DEFAULT_PROGRESS,
      stars: legacyStars,
      completedLessons: Array.isArray(legacyDone)
        ? legacyDone.map((id) =>
            String(id).includes(":") ? String(id) : `division:${id}`,
          )
        : [],
      streakDays: legacyStars > 0 ? 1 : 0,
      lastActiveDate: legacyStars > 0 ? todayISO() : null,
      recentModuleId: legacyStars > 0 ? "division-lesson" : null,
    };
    safeWriteJSON(PROGRESS_KEY, migrated);
    return migrated;
  }

  function touchActivity(state, moduleId) {
    const today = todayISO();
    if (state.lastActiveDate !== today) {
      const diff = daysBetween(state.lastActiveDate, today);
      state.streakDays = diff === 1 ? state.streakDays + 1 : 1;
      state.todayCompleted = 0;
      state.lastActiveDate = today;
    }
    if (moduleId) state.recentModuleId = moduleId;
    return state;
  }

  const MerselProgress = {
    get() {
      return loadProgress();
    },
    addStars(n = 1, moduleId = null) {
      const state = touchActivity(loadProgress(), moduleId);
      state.stars = Math.max(0, state.stars + n);
      safeWriteJSON(PROGRESS_KEY, state);
      window.dispatchEvent(
        new CustomEvent("mersel:progress", { detail: state }),
      );
      return state;
    },
    markLessonComplete(topic, lessonId, moduleId = null) {
      const key = `${topic}:${lessonId}`;
      const state = touchActivity(loadProgress(), moduleId);
      const isNew = !state.completedLessons.includes(key);
      if (isNew) {
        state.completedLessons.push(key);
        state.todayCompleted += 1;
        state.stars += 1;
      }
      safeWriteJSON(PROGRESS_KEY, state);
      window.dispatchEvent(
        new CustomEvent("mersel:progress", { detail: state }),
      );
      return { state, isNew };
    },
    hasCompleted(topic, lessonId) {
      return loadProgress().completedLessons.includes(`${topic}:${lessonId}`);
    },
    getTopicLessons(topic) {
      const prefix = `${topic}:`;
      return loadProgress()
        .completedLessons.filter((k) => k.startsWith(prefix))
        .map((k) => k.slice(prefix.length));
    },
    setRecentModule(moduleId) {
      const state = loadProgress();
      state.recentModuleId = moduleId;
      safeWriteJSON(PROGRESS_KEY, state);
    },
  };

  /* -------------------- Apple Touch Icon Synthesis -------------------- */
  function ensureAppleTouchIcon() {
    if (document.querySelector('link[rel="apple-touch-icon"]')) return;
    try {
      const size = 192;
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const ctx = c.getContext("2d");
      if (!ctx) return;

      const grad = ctx.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, "#2a9166");
      grad.addColorStop(1, "#174936");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      const drawBox = (x, y, fill) => {
        ctx.fillStyle = fill;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, 54, 54, 15);
        else ctx.rect(x, y, 54, 54);
        ctx.fill();
      };
      drawBox(36, 36, "#f4b93b");
      drawBox(102, 36, "rgba(255,255,255,0.96)");
      drawBox(36, 102, "rgba(255,255,255,0.96)");
      drawBox(102, 102, "#a8e8cb");

      ctx.strokeStyle = "#3f2704";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(63, 50);
      ctx.lineTo(63, 76);
      ctx.moveTo(50, 63);
      ctx.lineTo(76, 63);
      ctx.stroke();

      ctx.strokeStyle = "#d9583b";
      ctx.lineWidth = 6;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(63, 114);
      ctx.lineTo(48, 141);
      ctx.lineTo(78, 141);
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = "#174936";
      ctx.beginPath();
      ctx.arc(129, 117, 5, 0, Math.PI * 2);
      ctx.arc(129, 141, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(114, 126, 30, 6);

      ctx.strokeStyle = "#1f5a45";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(116, 71);
      ctx.bezierCurveTo(123, 54, 130, 54, 136, 69);
      ctx.bezierCurveTo(141, 78, 144, 67, 145, 55);
      ctx.stroke();

      const link = document.createElement("link");
      link.rel = "apple-touch-icon";
      link.href = c.toDataURL("image/png");
      document.head.appendChild(link);
    } catch {}
  }

  /* -------------------- Shared Service Worker & Install UX -------------------- */
  let deferredInstall = null;

  function isStandalone() {
    return (
      window.matchMedia?.("(display-mode: standalone)").matches ||
      window.navigator.standalone === true
    );
  }

  function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .then((reg) => reg.update())
        .catch(() => {});
    });
  }

  function ensureInstallModal() {
    let modal = document.getElementById("installModal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "installModal";
    modal.className = "mm-modal-backdrop";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "mmInstallTitle");
    modal.innerHTML = `
      <div class="mm-modal-sheet" dir="rtl">
        <div class="mm-modal-handle" aria-hidden="true"></div>
        <div class="mm-modal-icon" aria-hidden="true">📲</div>
        <h3 id="mmInstallTitle">ثبّت Mersel Math كتطبيق</h3>
        <p>افتح المنصّة مباشرة من الشاشة الرئيسية بملء الشاشة، وتعلّم حتى بدون اتصال بالإنترنت.</p>
        <div class="mm-modal-steps">
          <div><strong>على iPhone / iPad (Safari):</strong> اضغط زر المشاركة <strong>⬆</strong> ثم اختر <strong>«إضافة إلى الشاشة الرئيسية»</strong>.</div>
          <div><strong>على Android (Chrome):</strong> افتح القائمة <strong>⋮</strong> ثم اضغط <strong>«تثبيت التطبيق»</strong>.</div>
        </div>
        <button type="button" class="mm-btn mm-btn-primary" id="closeInstallModal" style="width:100%">حسناً، فهمت</button>
      </div>`;
    document.body.appendChild(modal);
    return modal;
  }

  function openInstallPrompt() {
    if (deferredInstall) {
      deferredInstall.prompt();
      deferredInstall.userChoice
        .catch(() => {})
        .finally(() => {
          deferredInstall = null;
          syncInstallButtons();
        });
      return;
    }
    const modal = ensureInstallModal();
    modal.classList.add("open");
  }

  function closeInstallModal() {
    const modal = document.getElementById("installModal");
    if (modal) modal.classList.remove("open");
  }

  function syncInstallButtons() {
    const installed = isStandalone();
    document
      .querySelectorAll("[data-mm-install], #installBtn")
      .forEach((btn) => {
        if (installed) {
          btn.setAttribute("hidden", "");
        } else {
          btn.removeAttribute("hidden");
        }
      });
  }

  function syncOfflineBadges() {
    const offline = !navigator.onLine;
    document
      .querySelectorAll("[data-mm-offline], #offlineBadge")
      .forEach((el) => {
        el.classList.toggle("show", offline);
      });
  }

  function init() {
    ensureAppleTouchIcon();
    registerSW();
    syncOfflineBadges();
    syncInstallButtons();

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstall = e;
      syncInstallButtons();
    });
    window.addEventListener("appinstalled", () => {
      deferredInstall = null;
      syncInstallButtons();
    });
    window.addEventListener("online", syncOfflineBadges);
    window.addEventListener("offline", syncOfflineBadges);

    document.addEventListener("click", (e) => {
      const installTrigger = e.target.closest("[data-mm-install], #installBtn");
      if (installTrigger) {
        openInstallPrompt();
        return;
      }
      if (
        e.target.closest("#closeInstallModal, [data-mm-close-modal]") ||
        e.target.classList?.contains("mm-modal-backdrop")
      ) {
        closeInstallModal();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeInstallModal();
    });
  }

  window.MerselProgress = MerselProgress;
  window.MerselPWA = {
    openInstallPrompt,
    closeInstallModal,
    isStandalone,
    canPrompt: () => Boolean(deferredInstall),
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
```

---

### 2. Unified Mobile-First Design System

#### `public/design-system/mersel-ui.css` _(modified)_

```css
/* ==========================================================================
   Mersel Math — Unified Mobile-First Design System (PWA Chrome + Tokens)
   Base styles target 320px+ phones; progressively enhance via min-width.
   ========================================================================== */
:root {
  /* Surface & Neutrals */
  --mm-bg: #f9f6ee;
  --mm-surface: #ffffff;
  --mm-surface-soft: #f3efe4;
  --mm-surface-muted: #faf8f2;
  --mm-border: #e3dcc9;
  --mm-border-strong: #cfc6ae;
  --mm-ink: #172d24;
  --mm-ink-soft: #3f554a;
  --mm-muted: #5f7167;

  /* Brand */
  --mm-brand: #1f5a45;
  --mm-brand-bright: #2a9166;
  --mm-brand-dark: #143d2e;
  --mm-brand-soft: #e4f4ec;
  --mm-brand-border: #add9c2;

  /* Accent & Atmospheric Pastels (Product Hub) */
  --mm-spot: #eb7214;
  --mm-spot-soft: #fff2e6;
  --mm-spot-border: #f7c394;
  --mm-wave-mint: #e4f4ec;
  --mm-wave-lavender: #ede8f9;

  /* General-Purpose Math World Colors */
  --mm-arith: #216ca8;
  --mm-arith-soft: #e7f2fc;
  --mm-arith-border: #add4f5;

  --mm-frac: #1d865b;
  --mm-frac-soft: #e2f5ec;
  --mm-frac-border: #9adab9;

  --mm-alg: #6d4aa6;
  --mm-alg-soft: #f1ebfb;
  --mm-alg-border: #d2bdf3;

  --mm-geom: #d9583b;
  --mm-geom-soft: #fdebe8;
  --mm-geom-border: #f2b7a9;

  /* Semantic Arithmetic Role Colors (used inside Division / Artifacts) */
  --mm-div: #216ca8;
  --mm-div-soft: #e7f2fc;
  --mm-div-border: #add4f5;

  --mm-dvs: #6d4aa6;
  --mm-dvs-soft: #f1ebfb;
  --mm-dvs-border: #d2bdf3;

  --mm-quo: #1d865b;
  --mm-quo-soft: #e2f5ec;
  --mm-quo-border: #9adab9;

  --mm-rem: #c9730c;
  --mm-rem-soft: #fff4dc;
  --mm-rem-border: #f0ca75;

  --mm-over: #cf483a;
  --mm-over-soft: #fdebe8;
  --mm-over-border: #efb2a9;

  --mm-gold: #f4b93b;
  --mm-gold-dark: #c4840d;

  /* Elevation & Shape */
  --mm-radius-xl: 24px;
  --mm-radius-lg: 20px;
  --mm-radius-md: 14px;
  --mm-radius-sm: 10px;
  --mm-shadow-card: 0 5px 0 #e6dec9, 0 12px 26px rgba(23, 45, 36, 0.06);
  --mm-shadow-soft: 0 16px 40px rgba(23, 45, 36, 0.08);
  --mm-shadow-sm: 0 3px 0 #e4dcc6;

  /* Layout Safe Spaces */
  --mm-bottom-nav-h: 68px;
  --mm-touch-min: 44px;

  /* Typography */
  --mm-font-ar:
    "IBM Plex Sans Arabic", system-ui, -apple-system, "Segoe UI", Tahoma,
    sans-serif;
  --mm-font-num: "Fredoka", "IBM Plex Sans Arabic", system-ui, sans-serif;
  --mm-font-mono: "Roboto Mono", var(--mm-font-num), ui-monospace, monospace;
}

*,
*::before,
*::after {
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

html {
  scroll-behavior: smooth;
  overflow-x: clip;
}

body {
  margin: 0;
  min-width: 320px;
  overflow-x: clip; /* Keeps position: sticky working on mobile browsers! */
  font-family: var(--mm-font-ar);
  color: var(--mm-ink);
  background:
    radial-gradient(#dfd7c2 1.15px, transparent 1.15px) 0 0 / 22px 22px,
    var(--mm-bg);
  -webkit-font-smoothing: antialiased;
}

img,
svg {
  max-width: 100%;
}

button,
input,
select {
  font: inherit;
  touch-action: manipulation;
}

button {
  cursor: pointer;
  border: 0;
  background: none;
  color: inherit;
}

a:focus-visible,
button:focus-visible,
input:focus-visible,
select:focus-visible {
  outline: 3px solid var(--mm-gold);
  outline-offset: 2px;
}

.num,
.mm-num {
  font-family: var(--mm-font-num);
  direction: ltr;
  unicode-bidi: isolate;
  font-variant-numeric: tabular-nums;
}

/* Mathematical Role Utilities */
.c-div {
  color: var(--mm-div) !important;
}
.c-dvs {
  color: var(--mm-dvs) !important;
}
.c-quo {
  color: var(--mm-quo) !important;
}
.c-rem {
  color: var(--mm-rem) !important;
}
.c-over {
  color: var(--mm-over) !important;
}

/* Unified SVG Symbols */
.mm-div-svg,
.mm-bracket-svg {
  display: inline-block;
  vertical-align: middle;
  flex-shrink: 0;
}

/* Unified Sticky Header / Topbar (Compact on 320px+) */
.mm-topbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(249, 246, 238, 0.92);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 2px solid var(--mm-border);
  padding-top: env(safe-area-inset-top);
}

.mm-topbar-in {
  max-width: 1120px;
  margin: 0 auto;
  padding: 8px max(12px, env(safe-area-inset-right)) 8px
    max(12px, env(safe-area-inset-left));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mm-brand {
  display: flex;
  align-items: center;
  gap: 9px;
  text-decoration: none;
  color: var(--mm-ink);
  min-width: 0;
  flex: 1 1 auto;
}

.mm-brand-text {
  min-width: 0;
}

.mm-brand-mark {
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  border-radius: 12px;
  overflow: hidden;
  display: grid;
  place-items: center;
  box-shadow: 0 3px 0 var(--mm-brand-dark);
}
.mm-brand-mark img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}
.mm-brand b {
  display: block;
  font-family: var(--mm-font-num);
  font-size: 16px;
  line-height: 1.15;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.mm-brand small {
  display: none;
  font-size: 11.5px;
  color: var(--mm-muted);
  font-weight: 600;
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mm-top-nav {
  display: none;
  align-items: center;
  gap: 4px;
}
.mm-top-nav a {
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--mm-ink-soft);
  text-decoration: none;
  transition:
    background 0.15s ease,
    color 0.15s ease;
}
.mm-top-nav a:hover,
.mm-top-nav a.active {
  background: var(--mm-brand-soft);
  color: var(--mm-brand);
}

.mm-top-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
}

/* Unified Pills & Touch-Friendly Tactile Buttons (>=44px!) */
.mm-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: var(--mm-touch-min);
  min-width: var(--mm-touch-min);
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--mm-surface);
  border: 2px solid var(--mm-border);
  box-shadow: 0 3px 0 var(--mm-border);
  font-size: 13px;
  font-weight: 700;
  color: var(--mm-ink);
  text-decoration: none;
  white-space: nowrap;
  transition:
    transform 0.12s ease,
    box-shadow 0.12s ease,
    background 0.15s ease,
    border-color 0.15s ease;
}
.mm-pill:hover {
  border-color: var(--mm-brand-border);
  background: #fcfdf9;
}
.mm-pill:active {
  transform: translateY(2px);
  box-shadow: 0 1px 0 var(--mm-border);
}
.mm-pill-brand {
  background: var(--mm-brand);
  border-color: var(--mm-brand);
  color: #fff;
  box-shadow: 0 3px 0 var(--mm-brand-dark);
}
.mm-pill-brand:hover {
  background: #194c3a;
  border-color: #194c3a;
}
.mm-pill-soft {
  background: var(--mm-brand-soft);
  border-color: var(--mm-brand-border);
  color: var(--mm-brand);
  box-shadow: 0 3px 0 #c6e6d5;
}
.mm-pill-star {
  background: var(--mm-rem-soft);
  border-color: #f0cf79;
  box-shadow: 0 3px 0 #e4be63;
  color: #8b5508;
  padding-inline: 11px;
}
.mm-pill-icon {
  width: var(--mm-touch-min);
  padding: 0;
}
.mm-pill-label {
  display: none;
}

.mm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 48px;
  padding: 10px 18px;
  border-radius: 15px;
  font-weight: 700;
  font-size: 14.5px;
  text-decoration: none;
  transition:
    transform 0.12s ease,
    box-shadow 0.12s ease,
    background 0.15s ease,
    opacity 0.15s ease;
}
.mm-btn:active:not(:disabled) {
  transform: translateY(3px);
}
.mm-btn:disabled {
  opacity: 0.42;
  cursor: not-allowed;
}
.mm-btn-primary {
  background: linear-gradient(180deg, #2ca070, #1f6b4c);
  color: #fff;
  box-shadow: 0 4px 0 var(--mm-brand-dark);
}
.mm-btn-primary:active:not(:disabled) {
  box-shadow: 0 1px 0 var(--mm-brand-dark);
}
.mm-btn-secondary {
  background: var(--mm-surface-soft);
  color: var(--mm-ink);
  border: 2px solid var(--mm-border);
  box-shadow: 0 4px 0 var(--mm-border);
}
.mm-btn-secondary:active:not(:disabled) {
  box-shadow: 0 1px 0 var(--mm-border);
}
.mm-btn-gold {
  background: linear-gradient(180deg, #fbca55, #e59b1d);
  color: #4c2d02;
  box-shadow: 0 4px 0 #b8730b;
}
.mm-btn-soft-blue {
  background: var(--mm-div-soft);
  color: var(--mm-div);
  border: 2px solid var(--mm-div-border);
  box-shadow: 0 4px 0 #9ec9ef;
}
.mm-btn-dark {
  background: var(--mm-ink);
  color: #fff;
  box-shadow: 0 4px 0 #0b1612;
}
.mm-btn-sm {
  min-height: var(--mm-touch-min);
  padding: 8px 14px;
  font-size: 13.5px;
  border-radius: 13px;
}

/* Unified Cards, Badges & Legends */
.mm-card {
  width: 100%;
  min-width: 0;
  background: var(--mm-surface);
  border: 2px solid var(--mm-border);
  border-radius: 20px;
  padding: 16px;
  box-shadow: var(--mm-shadow-card);
}

.mm-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--mm-brand);
  background: var(--mm-brand-soft);
  border: 1.5px solid var(--mm-brand-border);
  padding: 4px 12px;
  border-radius: 999px;
}
.mm-badge-warm {
  color: #9e4502;
  background: var(--mm-spot-soft);
  border-color: var(--mm-spot-border);
}

.mm-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}
.mm-legend-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  border: 1.5px solid transparent;
}
.mm-legend-pill i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}
.mm-legend-pill.div {
  background: var(--mm-div-soft);
  color: var(--mm-div);
  border-color: var(--mm-div-border);
}
.mm-legend-pill.div i {
  background: var(--mm-div);
}
.mm-legend-pill.dvs {
  background: var(--mm-dvs-soft);
  color: var(--mm-dvs);
  border-color: var(--mm-dvs-border);
}
.mm-legend-pill.dvs i {
  background: var(--mm-dvs);
}
.mm-legend-pill.quo {
  background: var(--mm-quo-soft);
  color: var(--mm-quo);
  border-color: var(--mm-quo-border);
}
.mm-legend-pill.quo i {
  background: var(--mm-quo);
}
.mm-legend-pill.rem {
  background: var(--mm-rem-soft);
  color: #9a5707;
  border-color: var(--mm-rem-border);
}
.mm-legend-pill.rem i {
  background: var(--mm-rem);
}

/* Shared Offline Indicator Chip */
.mm-offline-chip {
  display: none;
  margin: 10px auto 0;
  max-width: fit-content;
  background: var(--mm-quo-soft);
  color: #145c3c;
  border: 1.5px solid var(--mm-quo-border);
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
}
.mm-offline-chip.show {
  display: block;
}

/* Shared Native-App-Like Bottom Tab Bar (Mobile Only) */
.mm-bottom-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 150;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-top: 2px solid var(--mm-border);
  padding: 6px max(8px, env(safe-area-inset-right))
    calc(7px + env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left));
  box-shadow: 0 -6px 24px rgba(23, 45, 36, 0.06);
}
.mm-bnav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-height: 48px;
  padding: 5px 4px;
  border-radius: 13px;
  text-decoration: none;
  color: var(--mm-muted);
  font-size: 11px;
  font-weight: 700;
  min-width: 0;
  white-space: nowrap;
  transition:
    background 0.15s ease,
    color 0.15s ease;
}
.mm-bnav-item .ico {
  font-size: 17px;
  line-height: 1;
  display: grid;
  place-items: center;
}
.mm-bnav-item.active {
  background: var(--mm-brand-soft);
  color: var(--mm-brand);
}

/* Shared PWA Install Bottom Sheet Modal */
.mm-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 300;
  background: rgba(20, 38, 30, 0.5);
  backdrop-filter: blur(4px);
  display: none;
  align-items: flex-end;
  justify-content: center;
  padding: 12px 12px calc(12px + env(safe-area-inset-bottom));
}
.mm-modal-backdrop.open {
  display: flex;
}
.mm-modal-sheet {
  background: var(--mm-surface);
  border-radius: 26px;
  padding: 14px 20px 22px;
  width: 100%;
  max-width: 440px;
  border: 2px solid var(--mm-border);
  box-shadow: 0 24px 60px rgba(20, 38, 30, 0.25);
  text-align: center;
  animation: mmSheetUp 0.25s cubic-bezier(0.22, 1, 0.36, 1) both;
}
.mm-modal-handle {
  width: 42px;
  height: 5px;
  border-radius: 999px;
  background: var(--mm-border-strong);
  margin: 0 auto 14px;
}
.mm-modal-icon {
  width: 58px;
  height: 58px;
  margin: 0 auto 8px;
  border-radius: 18px;
  background: var(--mm-brand-soft);
  border: 2px solid var(--mm-brand-border);
  display: grid;
  place-items: center;
  font-size: 28px;
}
.mm-modal-sheet h3 {
  margin: 4px 0 6px;
  font-size: 19px;
  color: var(--mm-brand);
}
.mm-modal-sheet p {
  margin: 0 0 12px;
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--mm-ink-soft);
}
.mm-modal-steps {
  text-align: right;
  background: var(--mm-surface-soft);
  border: 1.5px solid var(--mm-border);
  border-radius: 16px;
  padding: 13px 14px;
  font-size: 13px;
  line-height: 1.85;
  margin: 0 0 16px;
  display: grid;
  gap: 8px;
}

/* Unified Footer */
.mm-footer {
  text-align: center;
  padding: 24px 16px
    calc(var(--mm-bottom-nav-h) + 28px + env(safe-area-inset-bottom));
  color: var(--mm-muted);
  font-size: 12.5px;
  font-weight: 600;
  border-top: 2px solid var(--mm-border);
  margin-top: 40px;
}
.mm-footer b {
  font-family: var(--mm-font-num);
  color: var(--mm-brand);
}

/* Shared Spotlight & Animations */
.mm-spotlight {
  border-color: var(--mm-gold) !important;
  animation: mmSpotlightPulse 1.5s ease-in-out infinite;
}
@keyframes mmSpotlightPulse {
  0%,
  100% {
    box-shadow: 0 0 0 3px rgba(244, 185, 59, 0.35);
  }
  50% {
    box-shadow:
      0 0 0 6px rgba(244, 185, 59, 0.72),
      0 0 18px rgba(244, 185, 59, 0.35);
  }
}
@keyframes mmPopIn {
  0% {
    opacity: 0;
    transform: scale(0.75);
  }
  70% {
    opacity: 1;
    transform: scale(1.05);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}
@keyframes mmSheetUp {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Progressive Enhancement: Larger Phones & Tablets */
@media (min-width: 640px) {
  .mm-topbar-in {
    padding: 10px 20px;
    gap: 12px;
  }
  .mm-brand-mark {
    width: 42px;
    height: 42px;
    flex-basis: 42px;
  }
  .mm-brand b {
    font-size: 17px;
  }
  .mm-brand small {
    display: block;
  }
  .mm-pill-label {
    display: inline;
  }
  .mm-card {
    padding: 20px;
    border-radius: var(--mm-radius-xl);
  }
  .mm-modal-backdrop {
    align-items: center;
    padding: 24px;
  }
  .mm-modal-handle {
    display: none;
  }
}

/* Progressive Enhancement: Desktop */
@media (min-width: 900px) {
  .mm-top-nav {
    display: flex;
  }
  .mm-bottom-nav {
    display: none;
  }
  .mm-footer {
    padding-bottom: 36px;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

### 3. General-Purpose React + TypeScript Hub (`src/`)

#### `src/types/platform.ts` _(new)_

```ts
export type MathDomainId =
  | "all"
  | "arithmetic"
  | "numbers"
  | "algebra"
  | "geometry"
  | "tools";

export interface MathWorld {
  id: Exclude<MathDomainId, "all" | "tools">;
  title: string;
  subtitle: string;
  description: string;
  symbol: string;
  colorVar: string;
  softVar: string;
  borderVar: string;
  moduleCountLabel: string;
}

export interface LearningModule {
  id: string;
  domain: Exclude<MathDomainId, "all">;
  kind: "lesson" | "reference" | "lab";
  title: string;
  domainLabel: string;
  description: string;
  symbol:
    | "division"
    | "house"
    | "multiply"
    | "fractions"
    | "algebra"
    | "geometry"
    | "ratios";
  status: "available" | "coming-soon";
  href?: string;
  badge?: string;
  estimatedMinutes?: number;
  searchTerms: string[];
}

export interface PlatformPrinciple {
  id: string;
  icon: "layers" | "touch" | "wifi" | "compass";
  title: string;
  desc: string;
}

export interface PlatformProgress {
  stars: number;
  completedLessons: string[];
  streakDays: number;
  lastActiveDate: string | null;
  todayCompleted: number;
  dailyGoal: number;
  recentModuleId: string | null;
}

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}
```

#### `src/data/curriculum.ts` _(new — balanced multi-topic catalog)_

```ts
import type {
  LearningModule,
  MathDomainId,
  MathWorld,
  PlatformPrinciple,
} from "../types/platform";

export const FILTER_CHIPS: { id: MathDomainId; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "arithmetic", label: "الحساب" },
  { id: "numbers", label: "الكسور والأعداد" },
  { id: "algebra", label: "الجبر" },
  { id: "geometry", label: "الهندسة" },
  { id: "tools", label: "الأدوات والمراجع" },
];

export const MATH_WORLDS: MathWorld[] = [
  {
    id: "arithmetic",
    title: "الحساب والعمليات",
    subtitle: "± × ÷",
    description:
      "بناء فهم عميق للجمع والطرح والضرب والقسمة عبر المجموعات والخطوات المرئية.",
    symbol: "±×÷",
    colorVar: "var(--mm-arith)",
    softVar: "var(--mm-arith-soft)",
    borderVar: "var(--mm-arith-border)",
    moduleCountLabel: "وحدتان متاحتان الآن",
  },
  {
    id: "numbers",
    title: "الأعداد والكسور",
    subtitle: "½ · % · 0.5",
    description:
      "تصوّر الكسور المتكافئة والأعداد العشرية والنسب المئوية بطريقة بصرية واضحة.",
    symbol: "½%",
    colorVar: "var(--mm-frac)",
    softVar: "var(--mm-frac-soft)",
    borderVar: "var(--mm-frac-border)",
    moduleCountLabel: "قيد التطوير",
  },
  {
    id: "algebra",
    title: "الجبر والأنماط",
    subtitle: "x · y · f(x)",
    description:
      "فهم المتغيرات والمعادلات والتفكير الجبري باستخدام الميزان والتمثيل البياني.",
    symbol: "x=",
    colorVar: "var(--mm-alg)",
    softVar: "var(--mm-alg-soft)",
    borderVar: "var(--mm-alg-border)",
    moduleCountLabel: "قيد التطوير",
  },
  {
    id: "geometry",
    title: "الهندسة والقياس",
    subtitle: "△ · ∠ · m²",
    description:
      "استكشاف الأشكال والزوايا والمحيط والمساحة عبر أدوات رسم وتجربة تفاعلية.",
    symbol: "△∠",
    colorVar: "var(--mm-geom)",
    softVar: "var(--mm-geom-soft)",
    borderVar: "var(--mm-geom-border)",
    moduleCountLabel: "قيد التطوير",
  },
];

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: "division-lesson",
    domain: "arithmetic",
    kind: "lesson",
    title: "مفتاح القسمة",
    domainLabel: "الحساب · درس تفاعلي",
    description:
      "درس مرئي يشرح معنى القسمة عبر التجميع، خط الأعداد، لعبة عملية، مختبر أعداد، وتحدّي النجوم.",
    symbol: "division",
    status: "available",
    href: "/lessons/division/",
    badge: "متاح الآن",
    estimatedMinutes: 12,
    searchTerms: ["قسمة", "حساب", "مجموعات", "باقي", "division", "arithmetic"],
  },
  {
    id: "long-division-ref",
    domain: "tools",
    kind: "reference",
    title: "مختبر القسمة المطوّلة",
    domainLabel: "أداة مرجعية · قابلة للتخصيص",
    description:
      "نموذج تفاعلي خطوة بخطوة لتتبع القسمة المطوّلة، المضاعفات، المنازل العشرية، والتقريب.",
    symbol: "house",
    status: "available",
    href: "/artifact/long-division/",
    badge: "أداة تفاعلية",
    estimatedMinutes: 6,
    searchTerms: [
      "مطولة",
      "مرجع",
      "عشري",
      "مضاعفات",
      "artifact",
      "reference",
      "long division",
    ],
  },
  {
    id: "multiplication-arrays",
    domain: "arithmetic",
    kind: "lesson",
    title: "مفتاح الضرب والمصفوفات",
    domainLabel: "الحساب · درس تفاعلي",
    description:
      "اكتشف علاقة الضرب بالجمع المتكرر والمصفوفات البصرية والأنماط الرقمية.",
    symbol: "multiply",
    status: "coming-soon",
    badge: "قريباً",
    searchTerms: ["ضرب", "مصفوفات", "جداول", "multiplication"],
  },
  {
    id: "fractions-world",
    domain: "numbers",
    kind: "lesson",
    title: "عالم الكسور المتكافئة",
    domainLabel: "الأعداد والكسور",
    description:
      "تمثيل الأجزاء من الكل، مقارنة الكسور، والتحويل البصري بين الكسر والعدد العشري.",
    symbol: "fractions",
    status: "coming-soon",
    badge: "قريباً",
    searchTerms: ["كسور", "أعداد", "عشري", "fractions", "decimals"],
  },
  {
    id: "ratios-percents",
    domain: "numbers",
    kind: "lab",
    title: "مختبر النسب المئوية",
    domainLabel: "الأعداد والكسور · أداة",
    description:
      "أداة بصرية لفهم التناسب والنسب المئوية في الحياة اليومية خطوة بخطوة.",
    symbol: "ratios",
    status: "coming-soon",
    badge: "قريباً",
    searchTerms: ["نسبة", "مئوية", "تناسب", "ratios", "percent"],
  },
  {
    id: "algebra-balance",
    domain: "algebra",
    kind: "lesson",
    title: "مدخل إلى الجبر والمعادلات",
    domainLabel: "الجبر والأنماط",
    description:
      "وازن كفّتي المعادلة وتعلّم إيجاد قيمة المتغير x بحدس بصري واضح.",
    symbol: "algebra",
    status: "coming-soon",
    badge: "قريباً",
    searchTerms: ["جبر", "معادلات", "متغيرات", "algebra"],
  },
  {
    id: "geometry-shapes",
    domain: "geometry",
    kind: "lesson",
    title: "اكتشف الهندسة والقياس",
    domainLabel: "الهندسة والقياس",
    description:
      "تعرّف على الزوايا والأشكال الهندسية واحسب المحيط والمساحة بالتحريك المباشر.",
    symbol: "geometry",
    status: "coming-soon",
    badge: "قريباً",
    searchTerms: ["هندسة", "زوايا", "مساحة", "محيط", "geometry"],
  },
];

export const PLATFORM_PRINCIPLES: PlatformPrinciple[] = [
  {
    id: "steps",
    icon: "layers",
    title: "خطوات بيدك أنت",
    desc: "كل شرح مرئي يتحرّك خطوة بخطوة عند ضغط «التالي» حتى تستوعب الفكرة قبل الانتقال.",
  },
  {
    id: "touch",
    icon: "touch",
    title: "مصمّم للهاتف أولاً",
    desc: "أزرار مريحة للمس، تخطيط مرن بدون قص أو تداخل، وتنقل سفلي سهل بإبهام اليد.",
  },
  {
    id: "offline",
    icon: "wifi",
    title: "يعمل بدون إنترنت (PWA)",
    desc: "ثبّته على الشاشة الرئيسية كأي تطبيق محلي وواصل التعلّم في أي وقت ومكان.",
  },
  {
    id: "clarity",
    icon: "compass",
    title: "أرقام موحّدة ووضوح تام",
    desc: "استخدام الأرقام القياسية 0–9 مع ألوان دلالية ثابتة تقلّل التشتّت وتوضح المعنى.",
  },
];
```

#### `src/hooks/usePwaInstall.ts` _(new)_

```ts
import { useCallback, useEffect, useState } from "react";
import type { BeforeInstallPromptEvent } from "../types/platform";

function detectStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(detectStandalone);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  const [showGuideModal, setShowGuideModal] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
      setShowGuideModal(false);
    };
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const triggerInstall = useCallback(async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      try {
        await deferredPrompt.userChoice;
      } catch {
        // User dismissed or browser aborted prompt
      }
      setDeferredPrompt(null);
      return;
    }
    setShowGuideModal(true);
  }, [deferredPrompt]);

  return {
    isInstalled,
    isOnline,
    canDirectInstall: Boolean(deferredPrompt),
    showGuideModal,
    openGuide: () => setShowGuideModal(true),
    closeGuide: () => setShowGuideModal(false),
    triggerInstall,
  };
}
```

#### `src/hooks/usePlatformProgress.ts` _(new — unifies & migrates legacy division stars)_

```ts
import { useEffect, useState } from "react";
import type { PlatformProgress } from "../types/platform";

const PROGRESS_KEY = "mersel_math_progress_v1";

const DEFAULT_PROGRESS: PlatformProgress = {
  stars: 0,
  completedLessons: [],
  streakDays: 0,
  lastActiveDate: null,
  todayCompleted: 0,
  dailyGoal: 3,
  recentModuleId: null,
};

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function daysBetween(a: string | null, b: string): number {
  if (!a) return Infinity;
  return Math.round(
    Math.abs(
      new Date(`${b}T00:00:00`).getTime() - new Date(`${a}T00:00:00`).getTime(),
    ) / 86400000,
  );
}

function readProgress(): PlatformProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PlatformProgress>;
      const merged: PlatformProgress = {
        ...DEFAULT_PROGRESS,
        ...parsed,
        completedLessons: Array.isArray(parsed.completedLessons)
          ? parsed.completedLessons
          : [],
      };
      const diff = daysBetween(merged.lastActiveDate, todayISO());
      if (merged.lastActiveDate && diff > 0) {
        merged.todayCompleted = 0;
        if (diff > 1) merged.streakDays = 0;
      }
      return merged;
    }

    // One-time migration from legacy division-only storage keys
    const legacyStars =
      Number(JSON.parse(localStorage.getItem("mersel_div_stars") || "0")) || 0;
    const legacyDoneRaw = JSON.parse(
      localStorage.getItem("mersel_div_doneLessons") || "[]",
    );
    const completedLessons = Array.isArray(legacyDoneRaw)
      ? legacyDoneRaw.map((id) =>
          String(id).includes(":") ? String(id) : `division:${id}`,
        )
      : [];

    return {
      ...DEFAULT_PROGRESS,
      stars: legacyStars,
      completedLessons,
      streakDays: legacyStars > 0 ? 1 : 0,
      lastActiveDate: legacyStars > 0 ? todayISO() : null,
      recentModuleId: legacyStars > 0 ? "division-lesson" : null,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function usePlatformProgress() {
  const [progress, setProgress] = useState<PlatformProgress>(readProgress);

  useEffect(() => {
    const refresh = () => setProgress(readProgress());
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    window.addEventListener("mersel:progress", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("mersel:progress", refresh);
    };
  }, []);

  return progress;
}
```

#### `src/components/Icons.tsx` _(new)_

```tsx
import type { LearningModule } from "../types/platform";

export function DivisionMarkIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="6.2" r="2.2" fill="#f4b93b" />
      <rect
        x="4"
        y="10.6"
        width="16"
        height="2.8"
        rx="1.4"
        fill="currentColor"
      />
      <circle cx="12" cy="17.8" r="2.2" fill="#f4b93b" />
    </svg>
  );
}

export function LongDivisionHouseIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M9 5V17.5C9 18.9 7.8 20 6.5 20M9 5H20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="15" cy="11.5" r="1.4" fill="#f4b93b" />
      <rect
        x="11.5"
        y="14.5"
        width="7"
        height="1.9"
        rx="0.95"
        fill="currentColor"
      />
      <circle cx="15" cy="18.3" r="1.4" fill="#f4b93b" />
    </svg>
  );
}

export function ModuleSymbol({ symbol }: { symbol: LearningModule["symbol"] }) {
  switch (symbol) {
    case "division":
      return <DivisionMarkIcon size={26} />;
    case "house":
      return <LongDivisionHouseIcon size={26} />;
    case "multiply":
      return <span aria-hidden="true">×</span>;
    case "fractions":
      return <span aria-hidden="true">½</span>;
    case "ratios":
      return <span aria-hidden="true">%</span>;
    case "algebra":
      return <span aria-hidden="true">x</span>;
    case "geometry":
      return <span aria-hidden="true">△</span>;
  }
}
```

#### `src/components/InstallModal.tsx` _(new)_

```tsx
import { useEffect } from "react";
import { Download } from "lucide-react";

interface InstallModalProps {
  open: boolean;
  onClose: () => void;
}

export function InstallModal({ open, onClose }: InstallModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="mm-modal-backdrop open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="installHubTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="mm-modal-sheet" dir="rtl">
        <div className="mm-modal-handle" aria-hidden="true" />
        <div className="mm-modal-icon" aria-hidden="true">
          <Download size={26} color="#1f5a45" />
        </div>
        <h3 id="installHubTitle">تثبيت Mersel Math كتطبيق</h3>
        <p>
          أضف المنصّة إلى الشاشة الرئيسية لتعمل بملء الشاشة وبسرعة عالية حتى عند
          انقطاع الإنترنت.
        </p>
        <div className="mm-modal-steps">
          <div>
            <strong>على iPhone / iPad (Safari):</strong> اضغط زر المشاركة{" "}
            <strong>⬆</strong> ثم اختر{" "}
            <strong>«إضافة إلى الشاشة الرئيسية»</strong>.
          </div>
          <div>
            <strong>على Android (Chrome):</strong> افتح القائمة{" "}
            <strong>⋮</strong> ثم اضغط <strong>«تثبيت التطبيق»</strong>.
          </div>
        </div>
        <button
          type="button"
          className="mm-btn mm-btn-primary"
          onClick={onClose}
          style={{ width: "100%" }}
        >
          حسناً، فهمت
        </button>
      </div>
    </div>
  );
}
```

#### `src/components/AppShell.tsx` _(new — compact header + native bottom tab bar)_

```tsx
import type { ReactNode } from "react";
import {
  Download,
  FlaskConical,
  Home,
  LayoutGrid,
  Sparkles,
  WifiOff,
} from "lucide-react";

interface AppShellProps {
  activeSection: string;
  isInstalled: boolean;
  isOnline: boolean;
  stars: number;
  onInstallClick: () => void;
  children: ReactNode;
}

const NAV_ITEMS = [
  { id: "home", label: "الرئيسية", href: "#home", Icon: Home },
  { id: "topics", label: "المواضيع", href: "#topics", Icon: LayoutGrid },
  { id: "labs", label: "الأدوات", href: "#labs", Icon: FlaskConical },
  { id: "progress", label: "تقدّمك", href: "#progress", Icon: Sparkles },
];

export function AppShell({
  activeSection,
  isInstalled,
  isOnline,
  stars,
  onInstallClick,
  children,
}: AppShellProps) {
  return (
    <div className="hub-shell" dir="rtl">
      <header className="mm-topbar">
        <div className="mm-topbar-in">
          <a className="mm-brand" href="#home">
            <span className="mm-brand-mark">
              <img src="/assets/brand-mark.svg" alt="Mersel Math" />
            </span>
            <span className="mm-brand-text">
              <b>Mersel Math</b>
              <small>منصّة الرياضيات التفاعلية</small>
            </span>
          </a>

          <nav className="mm-top-nav" aria-label="أقسام المنصّة">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className={activeSection === item.id ? "active" : ""}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mm-top-actions">
            <a
              href="#progress"
              className="mm-pill mm-pill-star"
              aria-label={`مجموع النجوم: ${stars}`}
            >
              <span aria-hidden="true">⭐</span>
              <span className="mm-num">{stars}</span>
            </a>

            {!isInstalled && (
              <button
                type="button"
                className="mm-pill mm-pill-brand"
                onClick={onInstallClick}
                aria-label="تثبيت تطبيق Mersel Math"
              >
                <Download size={17} aria-hidden="true" />
                <span className="mm-pill-label">تثبيت التطبيق</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {!isOnline && (
        <div className="mm-offline-chip show" role="status">
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <WifiOff size={14} aria-hidden="true" />
            تعمل الآن بدون إنترنت من النسخة المحفوظة
          </span>
        </div>
      )}

      <main className="hub-main">{children}</main>

      <footer className="mm-footer">
        <b>Mersel Math</b> · منصّة عربية لتعلّم الرياضيات بالفهم والرؤية ·{" "}
        <span className="mm-num">0–9</span> · يعمل كتطبيق ويب تقدّمي (PWA)
      </footer>

      <nav className="mm-bottom-nav" aria-label="التنقل الرئيسي">
        {NAV_ITEMS.map(({ id, label, href, Icon }) => (
          <a
            key={id}
            href={href}
            className={`mm-bnav-item${activeSection === id ? " active" : ""}`}
          >
            <span className="ico" aria-hidden="true">
              <Icon size={19} strokeWidth={2.2} />
            </span>
            <span>{label}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}
```

#### `src/components/PlatformHero.tsx` _(new — Habitly / Easy Trip inspired general math hero)_

```tsx
import {
  ChevronLeft,
  Download,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";

interface PlatformHeroProps {
  isInstalled: boolean;
  onInstallClick: () => void;
  progressPercent: number;
  streakDays: number;
}

export function PlatformHero({
  isInstalled,
  onInstallClick,
  progressPercent,
  streakDays,
}: PlatformHeroProps) {
  return (
    <section className="hub-hero" id="home" aria-label="تعريف بالمنصّة">
      <div className="hub-hero-wave" aria-hidden="true" />
      <div className="hub-hero-glow" aria-hidden="true" />

      <div className="hub-hero-copy">
        <span className="mm-badge mm-badge-warm">
          <Sparkles size={14} aria-hidden="true" />
          تطبيق رياضيات شامل · يعمل بدون إنترنت
        </span>

        <h1>
          كل فكرة رياضية،
          <em>تُفهم بالرؤية والتجربة.</em>
        </h1>

        <p>
          منصّة عربية تفاعلية تجمع{" "}
          <strong>الحساب، الكسور، الجبر، والهندسة</strong> في تجربة واحدة سهلة
          على الهاتف والحاسوب — بخطوات مرئية تتحكّم بها بنفسك وبالأرقام القياسية{" "}
          <span className="mm-num">0–9</span>.
        </p>

        <div className="hub-hero-actions">
          <a className="mm-btn mm-btn-primary" href="#topics">
            استكشف المواضيع <ChevronLeft size={18} aria-hidden="true" />
          </a>

          {!isInstalled ? (
            <button
              type="button"
              className="mm-btn mm-btn-dark"
              onClick={onInstallClick}
            >
              <Download size={18} aria-hidden="true" />
              ثبّت التطبيق على هاتفك
            </button>
          ) : (
            <a className="mm-btn mm-btn-secondary" href="#labs">
              افتح الأدوات التفاعلية
            </a>
          )}
        </div>

        <div className="hub-trust-row">
          <div className="hub-domain-dots" aria-hidden="true">
            <span style={{ background: "var(--mm-arith)" }}>±</span>
            <span style={{ background: "var(--mm-frac)" }}>½</span>
            <span style={{ background: "var(--mm-alg)" }}>x</span>
            <span style={{ background: "var(--mm-geom)" }}>△</span>
          </div>
          <div className="hub-trust-text">
            <strong>4 عوالم رياضية + أدوات تفاعلية</strong>
            <small>
              <Smartphone size={12} aria-hidden="true" /> متجاوب للهاتف أولاً ·{" "}
              <ShieldCheck size={12} aria-hidden="true" /> بدون إعلانات أو تشتيت
            </small>
          </div>
        </div>
      </div>

      {/* Product App Mockup showcasing the whole platform (not division-only) */}
      <div
        className="hub-mockup-wrap"
        aria-label="معاينة واجهة تطبيق Mersel Math"
      >
        <div className="hub-float-chip chip-top" aria-hidden="true">
          <span className="hub-float-ico warm">🔥</span>
          <div>
            <b className="mm-num">
              {streakDays > 0 ? `${streakDays} أيام` : "ابدأ اليوم"}
            </b>
            <small>سلسلة التعلّم</small>
          </div>
        </div>

        <div className="hub-phone-frame">
          <div className="hub-phone-screen">
            <div className="hub-phone-status" aria-hidden="true">
              <span className="mm-num">9:41</span>
              <span className="hub-phone-island" />
              <span>PWA</span>
            </div>

            <div className="hub-phone-body">
              <div className="hub-p-head">
                <div className="hub-p-brand">
                  <span className="hub-p-mark">M</span>
                  <span>Mersel Math</span>
                </div>
                <span className="hub-p-pill">جاهز أوفلاين</span>
              </div>

              <div className="hub-p-progress">
                <div
                  className="hub-p-ring"
                  style={{
                    background: `conic-gradient(#ffffff ${progressPercent}%, rgba(255,255,255,0.28) ${progressPercent}% 100%)`,
                  }}
                >
                  <span className="mm-num">{progressPercent}%</span>
                </div>
                <div>
                  <b>هدفك اليومي</b>
                  <small>تابع التعلّم من أي فرع رياضيات</small>
                </div>
              </div>

              <div className="hub-p-chips" aria-hidden="true">
                <span className="active">الكل</span>
                <span>الحساب</span>
                <span>الكسور</span>
                <span>الجبر</span>
                <span>الهندسة</span>
              </div>

              <div className="hub-p-grid">
                <div className="hub-p-world">
                  <i
                    style={{
                      background: "var(--mm-arith-soft)",
                      color: "var(--mm-arith)",
                    }}
                  >
                    ±×
                  </i>
                  <b>الحساب</b>
                  <small>العمليات الأساسية</small>
                </div>
                <div className="hub-p-world">
                  <i
                    style={{
                      background: "var(--mm-frac-soft)",
                      color: "var(--mm-frac)",
                    }}
                  >
                    ½
                  </i>
                  <b>الكسور</b>
                  <small>أجزاء ونسب</small>
                </div>
                <div className="hub-p-world">
                  <i
                    style={{
                      background: "var(--mm-alg-soft)",
                      color: "var(--mm-alg)",
                    }}
                  >
                    x
                  </i>
                  <b>الجبر</b>
                  <small>معادلات وأنماط</small>
                </div>
                <div className="hub-p-world">
                  <i
                    style={{
                      background: "var(--mm-geom-soft)",
                      color: "var(--mm-geom)",
                    }}
                  >
                    △
                  </i>
                  <b>الهندسة</b>
                  <small>زوايا ومساحات</small>
                </div>
              </div>
            </div>

            <div className="hub-phone-tabbar" aria-hidden="true">
              <span className="active">الرئيسية</span>
              <span>المواضيع</span>
              <span>الأدوات</span>
              <span>تقدّمك</span>
            </div>
          </div>
        </div>

        <div className="hub-float-chip chip-bot" aria-hidden="true">
          <span className="hub-float-ico mint">✓</span>
          <div>
            <b>تطبيق واحد</b>
            <small>يعمل على الهاتف والحاسوب</small>
          </div>
        </div>
      </div>
    </section>
  );
}
```

#### `src/components/ProgressPanel.tsx` _(new)_

```tsx
import { ChevronLeft, Flame, Star, Target } from "lucide-react";
import { LEARNING_MODULES } from "../data/curriculum";
import type { PlatformProgress } from "../types/platform";

interface ProgressPanelProps {
  progress: PlatformProgress;
}

export function ProgressPanel({ progress }: ProgressPanelProps) {
  const goal = Math.max(1, progress.dailyGoal || 3);
  const doneToday = Math.min(progress.todayCompleted, goal);
  const pct = Math.min(100, Math.round((doneToday / goal) * 100));

  const recentModule =
    LEARNING_MODULES.find(
      (m) => m.id === progress.recentModuleId && m.status === "available",
    ) || LEARNING_MODULES.find((m) => m.status === "available");

  return (
    <section className="hub-section" id="progress" aria-label="تقدّمك اليومي">
      <div className="hub-progress-card">
        <div className="hub-progress-lead">
          <div
            className="hub-ring-lg"
            style={{
              background: `conic-gradient(var(--mm-spot) ${pct}%, #ebe5d6 ${pct}% 100%)`,
            }}
            aria-label={`إنجاز الهدف اليومي ${pct} بالمئة`}
          >
            <span className="mm-num">{pct}%</span>
          </div>

          <div style={{ minWidth: 0 }}>
            <span className="mm-badge">رحلتك في Mersel Math</span>
            <h2>
              {progress.completedLessons.length > 0
                ? "واصل التقدّم خطوة بخطوة!"
                : "ابدأ أول نشاط لك اليوم"}
            </h2>
            <p>
              يُحفظ تقدّمك تلقائياً على جهازك ويعمل حتى بدون اتصال بالإنترنت.
            </p>
          </div>
        </div>

        <div className="hub-stats-row">
          <div className="hub-stat-tile">
            <Star size={18} color="#c9730c" aria-hidden="true" />
            <div>
              <strong className="mm-num">{progress.stars}</strong>
              <small>نجمة مكتسبة</small>
            </div>
          </div>

          <div className="hub-stat-tile">
            <Flame size={18} color="#eb7214" aria-hidden="true" />
            <div>
              <strong className="mm-num">{progress.streakDays}</strong>
              <small>أيام متتالية</small>
            </div>
          </div>

          <div className="hub-stat-tile">
            <Target size={18} color="#1f5a45" aria-hidden="true" />
            <div>
              <strong className="mm-num">
                {doneToday} / {goal}
              </strong>
              <small>هدف اليوم</small>
            </div>
          </div>
        </div>

        {recentModule && recentModule.href && (
          <a
            href={recentModule.href}
            className="mm-btn mm-btn-primary hub-resume-btn"
          >
            {progress.completedLessons.length > 0
              ? `متابعة: ${recentModule.title}`
              : `ابدأ الآن: ${recentModule.title}`}
            <ChevronLeft size={18} aria-hidden="true" />
          </a>
        )}
      </div>
    </section>
  );
}
```

#### `src/components/ModuleExplorer.tsx` _(new — balanced worlds, filter chips, labs & principles)_

```tsx
import { useMemo, useState } from "react";
import {
  ChevronLeft,
  Compass,
  Hand,
  Layers,
  Search,
  WifiOff,
  X,
} from "lucide-react";
import {
  FILTER_CHIPS,
  LEARNING_MODULES,
  MATH_WORLDS,
  PLATFORM_PRINCIPLES,
} from "../data/curriculum";
import type { MathDomainId, PlatformPrinciple } from "../types/platform";
import { ModuleSymbol } from "./Icons";

function PrincipleIcon({ icon }: { icon: PlatformPrinciple["icon"] }) {
  switch (icon) {
    case "layers":
      return <Layers size={20} aria-hidden="true" />;
    case "touch":
      return <Hand size={20} aria-hidden="true" />;
    case "wifi":
      return <WifiOff size={20} aria-hidden="true" />;
    case "compass":
      return <Compass size={20} aria-hidden="true" />;
  }
}

export function ModuleExplorer() {
  const [selectedDomain, setSelectedDomain] = useState<MathDomainId>("all");
  const [query, setQuery] = useState("");

  const filteredModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LEARNING_MODULES.filter((mod) => {
      const domainMatch =
        selectedDomain === "all" || mod.domain === selectedDomain;
      if (!domainMatch) return false;
      if (!q) return true;
      return (
        mod.title.toLowerCase().includes(q) ||
        mod.description.toLowerCase().includes(q) ||
        mod.domainLabel.toLowerCase().includes(q) ||
        mod.searchTerms.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [selectedDomain, query]);

  const activeTools = LEARNING_MODULES.filter(
    (m) => m.kind === "reference" || m.kind === "lab",
  );

  return (
    <>
      {/* Balanced Math Worlds Overview */}
      <section className="hub-section" id="topics" aria-label="عوالم الرياضيات">
        <div className="hub-section-head">
          <div>
            <span className="mm-badge">خريطة التعلّم</span>
            <h2>4 عوالم رياضية في منصّة واحدة</h2>
          </div>
          <p>
            اختر المجال الذي تريد استكشافه — كل موضوع مصمّم ليكون مرئياً وسهل
            الفهم.
          </p>
        </div>

        <div className="hub-worlds-grid">
          {MATH_WORLDS.map((world) => {
            const isActive = selectedDomain === world.id;
            return (
              <button
                key={world.id}
                type="button"
                className={`hub-world-card${isActive ? " active" : ""}`}
                onClick={() => setSelectedDomain(isActive ? "all" : world.id)}
              >
                <span
                  className="hub-world-symbol mm-num"
                  style={{
                    background: world.softVar,
                    color: world.colorVar,
                    borderColor: world.borderVar,
                  }}
                >
                  {world.symbol}
                </span>
                <div className="hub-world-body">
                  <h3>{world.title}</h3>
                  <p>{world.description}</p>
                  <small style={{ color: world.colorVar }}>
                    {world.moduleCountLabel}
                  </small>
                </div>
              </button>
            );
          })}
        </div>

        {/* Filter Chips + Search Bar */}
        <div className="hub-filter-bar">
          <div
            className="hub-chips-scroll"
            role="tablist"
            aria-label="تصفية الوحدات حسب الموضوع"
          >
            {FILTER_CHIPS.map((chip) => (
              <button
                key={chip.id}
                type="button"
                role="tab"
                aria-selected={selectedDomain === chip.id}
                className={`hub-chip${selectedDomain === chip.id ? " active" : ""}`}
                onClick={() => setSelectedDomain(chip.id)}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <label className="hub-search-box" aria-label="ابحث في الوحدات">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن موضوع أو أداة..."
            />
            {query && (
              <button
                type="button"
                className="hub-search-clear"
                onClick={() => setQuery("")}
                aria-label="مسح البحث"
              >
                <X size={16} />
              </button>
            )}
          </label>
        </div>

        {/* Filtered Module Cards */}
        {filteredModules.length === 0 ? (
          <div className="hub-empty-state">
            <p>لا توجد نتائج مطابقة لبحثك حالياً.</p>
            <button
              type="button"
              className="mm-btn mm-btn-secondary mm-btn-sm"
              onClick={() => {
                setQuery("");
                setSelectedDomain("all");
              }}
            >
              عرض كل المواضيع
            </button>
          </div>
        ) : (
          <div className="module-grid">
            {filteredModules.map((mod) => {
              const isLive = mod.status === "available" && Boolean(mod.href);
              const content = (
                <>
                  <div className="module-card-top">
                    <span className="mm-badge">{mod.domainLabel}</span>
                    {mod.badge && (
                      <span
                        className={`module-status-pill${isLive ? " live" : ""}`}
                      >
                        {mod.badge}
                      </span>
                    )}
                  </div>

                  <div className={`module-icon-box domain-${mod.domain}`}>
                    <ModuleSymbol symbol={mod.symbol} />
                  </div>

                  <h3>{mod.title}</h3>
                  <p>{mod.description}</p>

                  <div className="module-card-foot">
                    {isLive ? (
                      <span className="module-cta">
                        افتح الوحدة الآن
                        <ChevronLeft size={17} aria-hidden="true" />
                      </span>
                    ) : (
                      <span className="module-soon-note">
                        ضمن خارطة التطوير
                      </span>
                    )}
                    {mod.estimatedMinutes && isLive && (
                      <span className="module-time mm-num">
                        {mod.estimatedMinutes} min
                      </span>
                    )}
                  </div>
                </>
              );

              if (isLive) {
                return (
                  <a
                    key={mod.id}
                    href={mod.href}
                    className="module-card available"
                  >
                    {content}
                  </a>
                );
              }
              return (
                <div key={mod.id} className="module-card roadmap">
                  {content}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Shared Interactive Tools & References */}
      <section
        className="hub-section"
        id="labs"
        aria-label="الأدوات والمختبرات"
      >
        <div className="hub-section-head">
          <div>
            <span className="mm-badge mm-badge-warm">مختبرات تفاعلية</span>
            <h2>أدوات مرجعية قابلة لإعادة الاستخدام</h2>
          </div>
          <p>
            نماذج مستقلة تعمل على الهاتف والحاسوب وتسمح بتجربة أرقامك الخاصة
            خطوة بخطوة.
          </p>
        </div>

        <div className="hub-labs-row">
          {activeTools.map((tool) => {
            const isLive = tool.status === "available" && tool.href;
            return isLive ? (
              <a key={tool.id} href={tool.href} className="hub-lab-card live">
                <div className={`module-icon-box domain-${tool.domain}`}>
                  <ModuleSymbol symbol={tool.symbol} />
                </div>
                <div className="hub-lab-copy">
                  <h3>{tool.title}</h3>
                  <p>{tool.description}</p>
                </div>
                <span className="hub-lab-arrow" aria-hidden="true">
                  <ChevronLeft size={20} />
                </span>
              </a>
            ) : (
              <div key={tool.id} className="hub-lab-card soon">
                <div className={`module-icon-box domain-${tool.domain}`}>
                  <ModuleSymbol symbol={tool.symbol} />
                </div>
                <div className="hub-lab-copy">
                  <h3>{tool.title}</h3>
                  <p>{tool.description}</p>
                </div>
                <span className="module-status-pill">قريباً</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Platform Learning Principles */}
      <section
        className="hub-section"
        id="why-mersel"
        aria-label="مميزات المنصّة"
      >
        <div className="hub-section-head">
          <div>
            <span className="mm-badge">لماذا Mersel Math؟</span>
            <h2>تجربة تعلّم هادئة، مرئية، ومناسبة لكل شاشة</h2>
          </div>
        </div>

        <div className="hub-principles-grid">
          {PLATFORM_PRINCIPLES.map((item) => (
            <article key={item.id} className="hub-principle-card">
              <div className="hub-principle-ico">
                <PrincipleIcon icon={item.icon} />
              </div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
```

#### `src/App.tsx` _(new)_

```tsx
import { useEffect, useState } from "react";
import { AppShell } from "./components/AppShell";
import { InstallModal } from "./components/InstallModal";
import { ModuleExplorer } from "./components/ModuleExplorer";
import { PlatformHero } from "./components/PlatformHero";
import { ProgressPanel } from "./components/ProgressPanel";
import { usePlatformProgress } from "./hooks/usePlatformProgress";
import { usePwaInstall } from "./hooks/usePwaInstall";

export default function App() {
  const pwa = usePwaInstall();
  const progress = usePlatformProgress();
  const [activeSection, setActiveSection] = useState("home");

  const dailyGoal = Math.max(1, progress.dailyGoal || 3);
  const progressPercent = Math.min(
    100,
    Math.round(
      (Math.min(progress.todayCompleted, dailyGoal) / dailyGoal) * 100,
    ),
  );

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const ids = ["home", "topics", "labs", "progress"];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0.01 },
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <AppShell
      activeSection={activeSection}
      isInstalled={pwa.isInstalled}
      isOnline={pwa.isOnline}
      stars={progress.stars}
      onInstallClick={pwa.triggerInstall}
    >
      <PlatformHero
        isInstalled={pwa.isInstalled}
        onInstallClick={pwa.triggerInstall}
        progressPercent={progressPercent}
        streakDays={progress.streakDays}
      />

      <ProgressPanel progress={progress} />

      <ModuleExplorer />

      <InstallModal open={pwa.showGuideModal} onClose={pwa.closeGuide} />
    </AppShell>
  );
}
```

#### `src/main.tsx` _(modified — clean entry point)_

```tsx
import * as React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .then((reg) => reg.update())
      .catch(() => undefined);
  });
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

#### `src/styles.css` _(modified — strictly mobile-first landing page styles)_

```css
/* ==========================================================================
   Mersel Math — Product Hub Styles (Mobile-First, consumes mersel-ui.css)
   ========================================================================== */
.hub-shell {
  min-height: 100vh;
}

.hub-main {
  max-width: 1120px;
  margin: 0 auto;
  padding: 16px max(12px, env(safe-area-inset-right)) 24px
    max(12px, env(safe-area-inset-left));
}

.hub-section {
  margin-top: 34px;
  scroll-margin-top: 78px;
}

.hub-section-head {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  margin-bottom: 16px;
}
.hub-section-head h2 {
  margin: 6px 0 0;
  font-size: clamp(21px, 4.4vw, 29px);
  line-height: 1.28;
  color: var(--mm-ink);
}
.hub-section-head p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.75;
  color: var(--mm-muted);
  max-width: 58ch;
}

/* ---------------- Hero (Mobile Base -> Desktop Split) ---------------- */
.hub-hero {
  position: relative;
  overflow: hidden;
  background: var(--mm-surface);
  border: 2px solid var(--mm-border);
  border-radius: 26px;
  padding: 22px 16px 26px;
  box-shadow: var(--mm-shadow-soft);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 24px;
  align-items: center;
  scroll-margin-top: 84px;
}

.hub-hero-wave {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 50%;
  background: linear-gradient(
    145deg,
    var(--mm-wave-mint) 0%,
    var(--mm-wave-lavender) 100%
  );
  border-top-right-radius: 48% 28px;
  border-top-left-radius: 52% 36px;
  opacity: 0.72;
  pointer-events: none;
}

.hub-hero-glow {
  position: absolute;
  width: 280px;
  height: 280px;
  border-radius: 50%;
  left: -60px;
  bottom: -60px;
  background: radial-gradient(
    circle,
    rgba(235, 114, 20, 0.2),
    rgba(42, 145, 102, 0.14) 55%,
    transparent 74%
  );
  pointer-events: none;
}

.hub-hero-copy,
.hub-mockup-wrap {
  position: relative;
  z-index: 1;
  min-width: 0;
}

.hub-hero h1 {
  margin: 12px 0 10px;
  font-size: clamp(28px, 6.2vw, 46px);
  line-height: 1.2;
  color: var(--mm-ink);
  letter-spacing: -0.015em;
}
.hub-hero h1 em {
  display: block;
  font-style: normal;
  color: var(--mm-brand);
}
.hub-hero p {
  margin: 0 0 18px;
  font-size: 14.5px;
  line-height: 1.85;
  color: var(--mm-ink-soft);
  max-width: 520px;
}

.hub-hero-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: stretch;
}

.hub-trust-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
}

.hub-domain-dots {
  display: flex;
  align-items: center;
}
.hub-domain-dots span {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 2.5px solid #fff;
  display: grid;
  place-items: center;
  font-family: var(--mm-font-num);
  font-size: 13px;
  font-weight: 700;
  color: #fff;
  margin-inline-start: -8px;
}
.hub-domain-dots span:first-child {
  margin-inline-start: 0;
}

.hub-trust-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 12px;
  line-height: 1.4;
}
.hub-trust-text strong {
  color: var(--mm-ink);
}
.hub-trust-text small {
  color: var(--mm-muted);
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
}

/* Miniature App Phone Frame inside Hero */
.hub-mockup-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 6px 0;
}

.hub-phone-frame {
  width: 266px;
  max-width: 100%;
  background: #14221c;
  border-radius: 36px;
  padding: 9px;
  box-shadow: 0 24px 52px rgba(20, 42, 33, 0.22);
  border: 2px solid #2b4037;
}

.hub-phone-screen {
  background: #fbfaf5;
  border-radius: 28px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.hub-phone-status {
  position: relative;
  height: 26px;
  padding: 6px 14px 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 9.5px;
  font-weight: 800;
  color: var(--mm-ink);
}
.hub-phone-island {
  position: absolute;
  top: 6px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 14px;
  border-radius: 999px;
  background: #14221c;
}

.hub-phone-body {
  padding: 10px 11px 11px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.hub-p-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.hub-p-brand {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: var(--mm-font-num);
  font-size: 11px;
  font-weight: 700;
}
.hub-p-mark {
  width: 22px;
  height: 22px;
  border-radius: 7px;
  background: var(--mm-brand);
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 11px;
}
.hub-p-pill {
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 8.5px;
  font-weight: 700;
  background: var(--mm-brand-soft);
  color: var(--mm-brand);
}

.hub-p-progress {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border-radius: 15px;
  background: linear-gradient(135deg, #f38831, #e06a0d);
  color: #fff;
}
.hub-p-ring {
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  border-radius: 50%;
  display: grid;
  place-items: center;
}
.hub-p-ring span {
  width: 29px;
  height: 29px;
  border-radius: 50%;
  background: #ea761c;
  display: grid;
  place-items: center;
  font-size: 9px;
  font-weight: 700;
}
.hub-p-progress b {
  display: block;
  font-size: 11px;
}
.hub-p-progress small {
  display: block;
  font-size: 8.5px;
  opacity: 0.92;
}

.hub-p-chips {
  display: flex;
  gap: 4px;
  overflow: hidden;
}
.hub-p-chips span {
  padding: 4px 8px;
  border-radius: 999px;
  font-size: 8.5px;
  font-weight: 700;
  background: #fff;
  border: 1px solid var(--mm-border);
  color: var(--mm-ink-soft);
  white-space: nowrap;
}
.hub-p-chips span.active {
  background: var(--mm-ink);
  color: #fff;
  border-color: var(--mm-ink);
}

.hub-p-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}
.hub-p-world {
  background: #fff;
  border: 1.5px solid var(--mm-border);
  border-radius: 13px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.hub-p-world i {
  font-style: normal;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  font-family: var(--mm-font-num);
  font-size: 12px;
  font-weight: 700;
}
.hub-p-world b {
  font-size: 10px;
}
.hub-p-world small {
  font-size: 8px;
  color: var(--mm-muted);
}

.hub-phone-tabbar {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 2px;
  padding: 7px 6px 9px;
  background: #fff;
  border-top: 1px solid var(--mm-border);
  font-size: 8.5px;
  font-weight: 700;
  color: var(--mm-muted);
  text-align: center;
}
.hub-phone-tabbar span {
  padding: 4px 2px;
  border-radius: 8px;
}
.hub-phone-tabbar span.active {
  background: var(--mm-brand-soft);
  color: var(--mm-brand);
}

.hub-float-chip {
  display: none;
  position: absolute;
  z-index: 3;
  align-items: center;
  gap: 9px;
  padding: 9px 12px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.96);
  border: 1.5px solid var(--mm-border);
  box-shadow: 0 12px 28px rgba(23, 45, 36, 0.13);
}
.hub-float-chip b {
  display: block;
  font-size: 12.5px;
  line-height: 1.2;
}
.hub-float-chip small {
  display: block;
  font-size: 10.5px;
  color: var(--mm-muted);
  font-weight: 600;
}
.hub-float-ico {
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 16px;
}
.hub-float-ico.warm {
  background: var(--mm-spot-soft);
}
.hub-float-ico.mint {
  background: var(--mm-frac-soft);
  color: var(--mm-frac);
  font-weight: 800;
}
.hub-float-chip.chip-top {
  top: 38px;
  inset-inline-end: 0;
}
.hub-float-chip.chip-bot {
  bottom: 42px;
  inset-inline-start: 0;
}

/* ---------------- Progress & Streak Card ---------------- */
.hub-progress-card {
  background: var(--mm-surface);
  border: 2px solid var(--mm-border);
  border-radius: 24px;
  padding: 18px 16px;
  box-shadow: var(--mm-shadow-card);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  align-items: center;
}
.hub-progress-lead {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}
.hub-ring-lg {
  width: 66px;
  height: 66px;
  flex: 0 0 66px;
  border-radius: 50%;
  display: grid;
  place-items: center;
}
.hub-ring-lg span {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: var(--mm-surface);
  display: grid;
  place-items: center;
  font-size: 14px;
  font-weight: 700;
  color: var(--mm-ink);
}
.hub-progress-lead h2 {
  margin: 6px 0 3px;
  font-size: clamp(17px, 3.6vw, 21px);
  line-height: 1.3;
}
.hub-progress-lead p {
  margin: 0;
  font-size: 12.5px;
  color: var(--mm-muted);
  line-height: 1.6;
}

.hub-stats-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.hub-stat-tile {
  background: var(--mm-surface-muted);
  border: 1.5px solid var(--mm-border);
  border-radius: 14px;
  padding: 10px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 4px;
  min-width: 0;
}
.hub-stat-tile strong {
  display: block;
  font-size: 17px;
  line-height: 1.15;
  color: var(--mm-ink);
}
.hub-stat-tile small {
  display: block;
  font-size: 10.5px;
  font-weight: 700;
  color: var(--mm-muted);
}
.hub-resume-btn {
  width: 100%;
}

/* ---------------- Math Worlds Grid ---------------- */
.hub-worlds-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 18px;
}
.hub-world-card {
  width: 100%;
  text-align: right;
  background: var(--mm-surface);
  border: 2px solid var(--mm-border);
  border-radius: 20px;
  padding: 13px;
  box-shadow: var(--mm-shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 0;
  transition:
    border-color 0.15s ease,
    transform 0.15s ease,
    background 0.15s ease;
}
.hub-world-card:hover {
  border-color: var(--mm-brand-border);
  transform: translateY(-2px);
}
.hub-world-card.active {
  border-color: var(--mm-brand);
  background: var(--mm-brand-soft);
}
.hub-world-symbol {
  width: 44px;
  height: 44px;
  border-radius: 13px;
  border: 1.5px solid transparent;
  display: grid;
  place-items: center;
  font-size: 16px;
  font-weight: 700;
  direction: ltr;
}
.hub-world-body {
  min-width: 0;
}
.hub-world-body h3 {
  margin: 0 0 4px;
  font-size: 14.5px;
  line-height: 1.3;
  color: var(--mm-ink);
}
.hub-world-body p {
  display: none;
  margin: 0 0 6px;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--mm-muted);
}
.hub-world-body small {
  font-size: 11px;
  font-weight: 700;
}

/* ---------------- Filter Chips & Search Bar ---------------- */
.hub-filter-bar {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}

.hub-chips-scroll {
  display: flex;
  align-items: center;
  gap: 8px;
  overflow-x: auto;
  padding: 2px 2px 6px;
  scrollbar-width: none;
  scroll-snap-type: x proximity;
  -webkit-overflow-scrolling: touch;
}
.hub-chips-scroll::-webkit-scrollbar {
  display: none;
}

.hub-chip {
  flex: 0 0 auto;
  scroll-snap-align: start;
  min-height: 44px;
  padding: 8px 15px;
  border-radius: 999px;
  background: var(--mm-surface);
  border: 2px solid var(--mm-border);
  font-size: 13px;
  font-weight: 700;
  color: var(--mm-ink-soft);
  white-space: nowrap;
  transition: all 0.15s ease;
}
.hub-chip.active {
  background: var(--mm-ink);
  border-color: var(--mm-ink);
  color: #fff;
}

.hub-search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 48px;
  padding: 0 13px;
  border-radius: 15px;
  background: var(--mm-surface);
  border: 2px solid var(--mm-border);
  color: var(--mm-muted);
}
.hub-search-box:focus-within {
  border-color: var(--mm-brand);
}
.hub-search-box input {
  flex: 1 1 auto;
  min-width: 0;
  border: 0;
  background: transparent;
  outline: none;
  color: var(--mm-ink);
  font-size: 14px;
  min-height: 44px;
}
.hub-search-clear {
  width: 36px;
  height: 36px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  color: var(--mm-muted);
}

/* ---------------- Module Cards Grid ---------------- */
.module-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}

.module-card {
  text-align: right;
  background: var(--mm-surface);
  border: 2px solid var(--mm-border);
  border-radius: 22px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 9px;
  text-decoration: none;
  color: var(--mm-ink);
  box-shadow: var(--mm-shadow-card);
  min-width: 0;
  transition:
    transform 0.15s ease,
    border-color 0.15s ease;
}
.module-card.available:hover {
  transform: translateY(-3px);
  border-color: var(--mm-brand-border);
}
.module-card.roadmap {
  background: var(--mm-surface-muted);
  box-shadow: var(--mm-shadow-sm);
}

.module-card-top {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.module-status-pill {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  background: var(--mm-surface-soft);
  color: var(--mm-muted);
  border: 1.5px solid var(--mm-border);
  white-space: nowrap;
}
.module-status-pill.live {
  background: var(--mm-quo-soft);
  color: #145e3d;
  border-color: var(--mm-quo-border);
}

.module-icon-box {
  width: 48px;
  height: 48px;
  flex: 0 0 48px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  font-family: var(--mm-font-num);
  font-size: 23px;
  font-weight: 700;
  border: 1.5px solid transparent;
}
.module-icon-box.domain-arithmetic,
.module-icon-box.domain-tools {
  background: var(--mm-arith-soft);
  color: var(--mm-arith);
  border-color: var(--mm-arith-border);
}
.module-icon-box.domain-numbers {
  background: var(--mm-frac-soft);
  color: var(--mm-frac);
  border-color: var(--mm-frac-border);
}
.module-icon-box.domain-algebra {
  background: var(--mm-alg-soft);
  color: var(--mm-alg);
  border-color: var(--mm-alg-border);
}
.module-icon-box.domain-geometry {
  background: var(--mm-geom-soft);
  color: var(--mm-geom);
  border-color: var(--mm-geom-border);
}

.module-card h3 {
  margin: 2px 0 0;
  font-size: 17px;
  color: var(--mm-ink);
}
.module-card p {
  margin: 0;
  font-size: 13px;
  line-height: 1.8;
  color: var(--mm-ink-soft);
}

.module-card-foot {
  margin-top: auto;
  padding-top: 8px;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.module-cta {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--mm-brand);
}
.module-soon-note {
  font-size: 12px;
  font-weight: 700;
  color: var(--mm-muted);
}
.module-time {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--mm-muted);
  background: var(--mm-surface-soft);
  padding: 3px 9px;
  border-radius: 999px;
}

.hub-empty-state {
  text-align: center;
  padding: 28px 16px;
  border-radius: 20px;
  background: var(--mm-surface);
  border: 2px dashed var(--mm-border-strong);
  color: var(--mm-muted);
}

/* ---------------- Interactive Labs Row ---------------- */
.hub-labs-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}
.hub-lab-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: 20px;
  background: var(--mm-surface);
  border: 2px solid var(--mm-border);
  box-shadow: var(--mm-shadow-sm);
  text-decoration: none;
  color: var(--mm-ink);
  min-width: 0;
  transition:
    transform 0.15s ease,
    border-color 0.15s ease;
}
.hub-lab-card.live:hover {
  transform: translateY(-2px);
  border-color: var(--mm-brand-border);
}
.hub-lab-card.soon {
  background: var(--mm-surface-muted);
}
.hub-lab-copy {
  flex: 1 1 auto;
  min-width: 0;
}
.hub-lab-copy h3 {
  margin: 0 0 3px;
  font-size: 15.5px;
}
.hub-lab-copy p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--mm-muted);
}
.hub-lab-arrow {
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  border-radius: 12px;
  background: var(--mm-brand-soft);
  color: var(--mm-brand);
  display: grid;
  place-items: center;
}

/* ---------------- Principles Grid ---------------- */
.hub-principles-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}
.hub-principle-card {
  background: var(--mm-surface);
  border: 2px solid var(--mm-border);
  border-radius: 20px;
  padding: 18px;
  box-shadow: var(--mm-shadow-sm);
}
.hub-principle-ico {
  width: 44px;
  height: 44px;
  border-radius: 13px;
  background: var(--mm-brand-soft);
  color: var(--mm-brand);
  display: grid;
  place-items: center;
  margin-bottom: 10px;
}
.hub-principle-card h3 {
  margin: 0 0 5px;
  font-size: 15.5px;
}
.hub-principle-card p {
  margin: 0;
  font-size: 13px;
  line-height: 1.75;
  color: var(--mm-muted);
}

/* ---------------- Progressive Breakpoints ---------------- */
@media (min-width: 640px) {
  .hub-main {
    padding: 22px 20px 32px;
  }
  .hub-hero {
    padding: 32px 28px;
    border-radius: 30px;
  }
  .hub-hero-actions {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
  }
  .hub-float-chip {
    display: flex;
  }
  .hub-world-body p {
    display: block;
  }
  .hub-filter-bar {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
  .hub-search-box {
    min-width: 240px;
    flex: 0 0 260px;
  }
  .module-grid,
  .hub-labs-row,
  .hub-principles-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }
}

@media (min-width: 900px) {
  .hub-hero {
    grid-template-columns: 1.18fr 0.82fr;
    padding: 40px 38px;
    gap: 28px;
  }
  .hub-hero-wave {
    height: 60%;
  }
  .hub-float-chip.chip-top {
    inset-inline-end: -14px;
    top: 44px;
  }
  .hub-float-chip.chip-bot {
    inset-inline-start: -14px;
    bottom: 46px;
  }
  .hub-progress-card {
    grid-template-columns: 1.25fr 1fr auto;
    padding: 20px 22px;
  }
  .hub-resume-btn {
    width: auto;
    white-space: nowrap;
  }
  .hub-worlds-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
  }
}

@media (min-width: 1080px) {
  .hub-principles-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
```

---

### 4. Reusable Artifact Core (`public/artifact/core/`)

#### `public/artifact/core/artifact-core.css` _(modified — touch-safe `44px` controls + smooth inner scroll)_

```css
/* ==========================================================================
   Mersel Math — Reusable Educational Artifact Shell & Step Engine
   Mobile-first, touch-friendly controls (>=44px), isolated horizontal scrolling
   ========================================================================== */
.ma-card {
  width: 100%;
  min-width: 0;
  background: var(--mm-surface, #fff);
  border: 2px solid var(--mm-border, #e3dcc9);
  border-radius: 20px;
  padding: 14px;
  color: var(--mm-ink, #172d24);
  box-shadow: var(
    --mm-shadow-card,
    0 5px 0 #e6dec9,
    0 12px 26px rgba(23, 45, 36, 0.06)
  );
  font-family: var(--mm-font-ar, sans-serif);
}

.ma-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding-bottom: 12px;
  border-bottom: 2px solid var(--mm-surface-soft, #f3efe4);
}

.ma-title-group {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.ma-icon-badge {
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  border-radius: 13px;
  background: var(--mm-brand-soft, #e4f4ec);
  border: 1.5px solid var(--mm-brand-border, #add9c2);
  color: var(--mm-brand, #1f5a45);
  display: grid;
  place-items: center;
}

.ma-kicker {
  display: block;
  font-size: 11px;
  font-weight: 700;
  color: var(--mm-muted, #5f7167);
}

.ma-header h3 {
  margin: 2px 0 0;
  font-size: clamp(16px, 3vw, 19px);
  font-weight: 800;
  color: var(--mm-ink, #172d24);
}

.ma-header-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  max-width: 100%;
}

.ma-expression {
  font-family: var(--mm-font-num, sans-serif);
  font-size: clamp(18px, 3.6vw, 23px);
  font-weight: 700;
  direction: ltr;
  unicode-bidi: isolate;
  color: var(--mm-ink, #172d24);
  background: var(--mm-surface-soft, #f3efe4);
  border: 1.5px solid var(--mm-border, #e3dcc9);
  border-radius: 13px;
  padding: 6px 12px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  overflow-wrap: anywhere;
}

.ma-mode-btn {
  min-height: 44px;
  padding: 8px 13px;
  border-radius: 12px;
  border: 1.5px solid var(--mm-border, #e3dcc9);
  background: var(--mm-surface, #fff);
  color: var(--mm-ink-soft, #3f554a);
  font-size: 12.5px;
  font-weight: 700;
  box-shadow: 0 2px 0 var(--mm-border, #e3dcc9);
}
.ma-mode-btn:hover {
  background: var(--mm-brand-soft, #e4f4ec);
  border-color: var(--mm-brand-border, #add9c2);
}

.ma-legend-wrap {
  padding: 12px 0;
}

/* Step-by-Step Pedagogical Guide */
.ma-guide {
  background: linear-gradient(155deg, #f6fbf8 0%, #fffdf8 100%);
  border: 2px solid var(--mm-brand-border, #add9c2);
  border-radius: 18px;
  padding: 13px;
  margin-bottom: 14px;
}

.ma-guide-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.ma-step-dots {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  max-width: 100%;
}

.ma-step-dot {
  min-width: 44px;
  height: 44px;
  padding: 0 8px;
  border-radius: 12px;
  background: var(--mm-surface, #fff);
  border: 1.5px solid var(--mm-border, #e3dcc9);
  font-family: var(--mm-font-num, sans-serif);
  font-size: 14px;
  font-weight: 700;
  color: var(--mm-muted, #5f7167);
  display: grid;
  place-items: center;
  transition:
    transform 0.15s ease,
    background 0.15s ease,
    border-color 0.15s ease;
}
.ma-step-dot.done {
  background: var(--mm-quo-soft, #e2f5ec);
  border-color: var(--mm-quo-border, #9adab9);
  color: var(--mm-quo, #1d865b);
}
.ma-step-dot.active {
  background: var(--mm-brand, #1f5a45);
  border-color: var(--mm-brand, #1f5a45);
  color: #fff;
  box-shadow: 0 3px 0 var(--mm-brand-dark, #143d2e);
  transform: scale(1.04);
}

.ma-progress-label {
  font-family: var(--mm-font-num, sans-serif);
  font-size: 13px;
  font-weight: 700;
  color: var(--mm-brand, #1f5a45);
  background: var(--mm-brand-soft, #e4f4ec);
  padding: 5px 11px;
  border-radius: 999px;
}

.ma-progress-bar {
  height: 8px;
  background: #e9e4d5;
  border-radius: 999px;
  overflow: hidden;
  margin: 10px 0 12px;
}
.ma-progress-bar > span {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(
    90deg,
    var(--mm-brand-bright, #2a9166),
    var(--mm-gold, #f4b93b)
  );
  transition: width 0.35s cubic-bezier(0.34, 1.4, 0.64, 1);
}

/* Look Here Callout Banner */
.ma-look-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 10px 12px;
  border-radius: 13px;
  background: linear-gradient(135deg, #fff8e4, #fff1ca);
  border: 1.5px solid #f0cb72;
  margin-bottom: 10px;
}
.ma-look-pill {
  font-size: 11px;
  font-weight: 800;
  padding: 3px 9px;
  border-radius: 999px;
  background: #f4b93b;
  color: #4c2d02;
}
.ma-look-text {
  font-size: 13px;
  font-weight: 600;
  color: #5c4012;
  line-height: 1.65;
  flex: 1 1 180px;
  min-width: 0;
}
.ma-look-focus {
  font-family: var(--mm-font-mono, monospace);
  font-size: 16px;
  font-weight: 800;
  color: var(--mm-div, #216ca8);
  background: #fff;
  border: 1.5px solid var(--mm-div-border, #add4f5);
  border-radius: 9px;
  padding: 3px 10px;
  direction: ltr;
  max-width: 100%;
  overflow-wrap: anywhere;
}

.ma-step-title {
  margin: 4px 0 4px;
  font-size: 16px;
  font-weight: 800;
  color: var(--mm-brand, #1f5a45);
}
.ma-step-desc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.85;
  color: var(--mm-ink-soft, #3f554a);
}

.ma-guide-math {
  display: flex;
  align-items: stretch;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
  margin: 11px 0 9px;
}
.ma-math-chip {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  background: #fff;
  border: 1.5px solid var(--mm-border, #e3dcc9);
  border-radius: 12px;
  padding: 8px 12px;
  max-width: 100%;
}
.ma-math-chip small {
  font-size: 11px;
  font-weight: 700;
  color: var(--mm-muted, #5f7167);
}
.ma-math-chip strong {
  font-family: var(--mm-font-mono, monospace);
  font-size: clamp(14px, 3vw, 17px);
  color: var(--mm-ink, #172d24);
  direction: ltr;
  overflow-wrap: anywhere;
  text-align: center;
}

.ma-step-takeaway {
  margin: 0;
  padding: 9px 12px;
  border-radius: 11px;
  background: var(--mm-rem-soft, #fff4dc);
  border-inline-start: 3.5px solid var(--mm-rem, #c9730c);
  font-size: 12.5px;
  font-weight: 600;
  color: #6b460c;
  line-height: 1.75;
}

/* Wrapping touch-friendly controls for 320px+ */
.ma-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
  align-items: center;
}
.ma-controls .mm-btn {
  min-height: 46px;
}
.ma-controls [data-ma-action="prev"],
.ma-controls [data-ma-action="replay"] {
  flex: 1 1 92px;
}
.ma-controls [data-ma-action="next"] {
  flex: 2 1 150px;
}

.ma-step-enter {
  animation: maStepIn 0.3s ease-out both;
}
@keyframes maStepIn {
  from {
    opacity: 0.45;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Isolated horizontal scroll viewport for wide math work */
.ma-stage-viewport {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-x: contain;
  border: 2px solid var(--mm-border, #e3dcc9);
  border-radius: 18px;
  background: var(--mm-surface-muted, #faf8f2);
  padding: 14px 10px;
}

.ma-error {
  padding: 14px;
  border-radius: var(--mm-radius-md, 14px);
  background: var(--mm-over-soft, #fdebe8);
  border: 2px solid var(--mm-over-border, #efb2a9);
  color: #8f2d22;
  font-size: 13.5px;
  font-weight: 700;
}

@media (min-width: 640px) {
  .ma-card {
    padding: 18px;
    border-radius: var(--mm-radius-xl, 24px);
  }
  .ma-guide {
    padding: 15px 16px;
    border-radius: var(--mm-radius-lg, 20px);
  }
  .ma-stage-viewport {
    padding: 16px 14px;
    border-radius: var(--mm-radius-lg, 20px);
  }
  .ma-controls {
    flex-wrap: nowrap;
  }
}
```

#### `public/artifact/core/artifact-core.js` _(modified — resets step on problem change, passes step cleanly)_

```javascript
(() => {
  "use strict";

  const MerselSymbols = {
    divisionMark(size = 20) {
      return `<svg class="mm-div-svg" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="6.2" r="2.1" fill="#f4b93b"/>
        <rect x="4" y="10.6" width="16" height="2.8" rx="1.4" fill="currentColor"/>
        <circle cx="12" cy="17.8" r="2.1" fill="#f4b93b"/>
      </svg>`;
    },
    longDivisionHouse(size = 22) {
      return `<svg class="mm-bracket-svg" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 5V17.5C9 18.9 7.8 20 6.5 20M9 5H20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="15" cy="11.5" r="1.4" fill="#f4b93b"/>
        <rect x="11.5" y="14.5" width="7" height="1.9" rx="0.95" fill="currentColor"/>
        <circle cx="15" cy="18.3" r="1.4" fill="#f4b93b"/>
      </svg>`;
    },
  };

  const RESET_STEP_ATTRS = new Set([
    "dividend",
    "divisor",
    "precision",
    "rounding",
  ]);

  /**
   * Reusable Educational Artifact Base Class
   * Animations stay strictly step-by-step on user click (Next/Prev/Dot/Replay).
   */
  class MerselArtifactBase extends HTMLElement {
    constructor() {
      super();
      this.activeStep = 0;
      this.showComplete = false;
      this._stepCount = 1;
      this._triggerReplay = false;
      this._pendingRender = false;

      this.addEventListener("click", (e) => {
        const actionBtn = e.target.closest("[data-ma-action]");
        if (actionBtn) {
          const action = actionBtn.dataset.maAction;
          if (action === "next") {
            this.activeStep =
              this.activeStep >= this._stepCount - 1 ? 0 : this.activeStep + 1;
            this.showComplete = false;
            this._triggerReplay = true;
          } else if (action === "prev") {
            this.activeStep = Math.max(0, this.activeStep - 1);
            this.showComplete = false;
            this._triggerReplay = true;
          } else if (action === "replay") {
            this._triggerReplay = true;
          } else if (action === "toggle-mode") {
            this.showComplete = !this.showComplete;
            if (!this.showComplete) this._triggerReplay = true;
          }
          this.render();
          return;
        }

        const dotBtn = e.target.closest("[data-ma-step]");
        if (dotBtn) {
          this.activeStep = Math.max(
            0,
            Math.min(this._stepCount - 1, Number(dotBtn.dataset.maStep) || 0),
          );
          this.showComplete = false;
          this._triggerReplay = true;
          this.render();
        }
      });
    }

    connectedCallback() {
      if (this.getAttribute("mode") === "complete") this.showComplete = true;
      const initStep = Number.parseInt(
        this.getAttribute("initial-step") || "0",
        10,
      );
      if (!Number.isNaN(initStep) && initStep >= 0) this.activeStep = initStep;
      this.render();
    }

    attributeChangedCallback(name, oldVal, newVal) {
      if (!this.isConnected || oldVal === newVal) return;
      if (name === "mode") {
        this.showComplete = newVal === "complete";
      }
      if (oldVal !== null && RESET_STEP_ATTRS.has(name)) {
        this.activeStep = 0;
        this._triggerReplay = true;
      }
      // Batch multiple simultaneous setAttribute calls into one render frame
      if (this._pendingRender) return;
      this._pendingRender = true;
      queueMicrotask(() => {
        this._pendingRender = false;
        if (this.isConnected) this.render();
      });
    }

    computeModel() {
      throw new Error("Subclass must implement computeModel()");
    }
    buildSteps() {
      return [];
    }
    renderIcon() {
      return MerselSymbols.divisionMark(22);
    }
    renderHeaderMeta() {
      return "";
    }
    renderLegend() {
      return "";
    }
    renderStage() {
      return "";
    }
    renderExtras() {
      return "";
    }

    renderError(message) {
      this.innerHTML = `<div class="ma-error" role="alert">${message}</div>`;
    }

    render() {
      let model;
      try {
        model = this.computeModel();
      } catch (err) {
        this.renderError(err.message || "تعذّر عرض هذا النموذج الرياضي.");
        return;
      }
      if (!model || model.error) {
        this.renderError(model?.error || "بيانات غير صالحة.");
        return;
      }

      const steps = this.buildSteps(model);
      this._stepCount = Math.max(1, steps.length);
      this.activeStep = Math.max(
        0,
        Math.min(this._stepCount - 1, this.activeStep),
      );

      const step = steps[this.activeStep] || {};
      const isLast = this.activeStep === this._stepCount - 1;
      const percent = Math.round(
        ((this.activeStep + 1) / this._stepCount) * 100,
      );
      const kicker =
        this.getAttribute("kicker") || "Mersel Math · وحدة تفاعلية";
      const title =
        this.getAttribute("title") || model.defaultTitle || "مرجع رياضي";
      const hideGuide = this.hasAttribute("hide-guide");
      const showFull = this.showComplete || hideGuide;

      const guideHTML =
        hideGuide || this.showComplete
          ? ""
          : `
        <section class="ma-guide ${this._triggerReplay ? "ma-step-enter" : ""}" aria-label="الشرح خطوة بخطوة">
          <div class="ma-guide-top">
            <div class="ma-step-dots" role="tablist" aria-label="خطوات الحل">
              ${steps
                .map((_, idx) => {
                  const cls =
                    idx === this.activeStep
                      ? "active"
                      : idx < this.activeStep
                        ? "done"
                        : "";
                  return `<button type="button" class="ma-step-dot ${cls}" data-ma-step="${idx}" aria-label="الخطوة ${idx + 1}" aria-selected="${idx === this.activeStep}">${idx + 1}</button>`;
                })
                .join("")}
            </div>
            <span class="ma-progress-label mm-num">${this.activeStep + 1} / ${this._stepCount} (${percent}%)</span>
          </div>

          <div class="ma-progress-bar"><span style="width:${percent}%"></span></div>

          <div class="ma-look-banner">
            <span class="ma-look-pill">👀 انظر هنا</span>
            <span class="ma-look-text">${step.lookText || ""}</span>
            ${step.focusValue ? `<span class="ma-look-focus">${step.focusValue}</span>` : ""}
          </div>

          <h4 class="ma-step-title">${step.title || ""}</h4>
          <p class="ma-step-desc">${step.description || ""}</p>

          ${
            step.chips && step.chips.length
              ? `
            <div class="ma-guide-math">
              ${step.chips
                .map(
                  (c) => `
                <div class="ma-math-chip">
                  <small>${c.label}</small>
                  <strong>${c.expr}</strong>
                </div>
              `,
                )
                .join("")}
            </div>`
              : ""
          }

          ${step.takeaway ? `<p class="ma-step-takeaway">${step.takeaway}</p>` : ""}

          <div class="ma-controls">
            <button type="button" class="mm-btn mm-btn-secondary mm-btn-sm" data-ma-action="prev" ${this.activeStep === 0 ? "disabled" : ""}>→ السابق</button>
            <button type="button" class="mm-btn mm-btn-soft-blue mm-btn-sm" data-ma-action="replay" title="إعادة حركة الخطوة">↻ إعادة</button>
            <button type="button" class="mm-btn mm-btn-primary mm-btn-sm" data-ma-action="next">${isLast ? "↻ أعد من البداية" : "الخطوة التالية ←"}</button>
          </div>
        </section>`;

      this.innerHTML = `
        <section class="ma-card" dir="rtl">
          <header class="ma-header">
            <div class="ma-title-group">
              <div class="ma-icon-badge">${this.renderIcon()}</div>
              <div style="min-width:0">
                <span class="ma-kicker">${kicker}</span>
                <h3>${title}</h3>
              </div>
            </div>
            <div class="ma-header-right">
              ${this.renderHeaderMeta(model)}
              ${!hideGuide ? `<button type="button" class="ma-mode-btn" data-ma-action="toggle-mode">${this.showComplete ? "🎯 خطوة بخطوة" : "📄 الحل كاملاً"}</button>` : ""}
            </div>
          </header>

          <div class="ma-legend-wrap">${this.renderLegend(model)}</div>

          ${guideHTML}

          <div class="ma-stage-viewport" tabindex="0">
            ${this.renderStage(model, step, this.activeStep, showFull)}
          </div>

          ${this.renderExtras(model, this.activeStep, showFull, step)}
        </section>`;

      this._triggerReplay = false;
    }
  }

  window.MerselSymbols = MerselSymbols;
  window.MerselArtifactBase = MerselArtifactBase;
})();
```

---

### 5. Long-Division Artifact & Reference Page (`public/artifact/long-division/`)

#### `public/artifact/long-division/assets/long-division.css` _(modified — mobile-first)_

```css
/* ==========================================================================
   Long Division Artifact — Mobile-First Grid Layout & Step Spotlights
   Inherits tokens & shell from mersel-ui.css + artifact-core.css
   ========================================================================== */
division-artifact {
  display: block;
  width: 100%;
  min-width: 0;
  margin: 10px auto;
}

.da-operation {
  width: max-content;
  min-width: 100%;
  display: grid;
  grid-template-columns: max-content 3px minmax(108px, max-content);
  align-items: stretch;
  justify-content: center;
  gap: 10px;
  direction: ltr;
}

.da-work {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  min-width: 0;
  direction: rtl;
}

.da-work-label {
  direction: rtl;
  text-align: right;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--mm-muted, #5f7167);
  margin: 0 0 8px;
  width: 100%;
}

.da-work-grid {
  --cols: 3;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  width: max-content;
  padding: 4px 0 6px;
}

.da-row {
  direction: ltr;
  display: grid;
  grid-template-columns: 1.05rem repeat(var(--cols), 1.5rem);
  align-items: center;
  min-height: 2.05rem;
  width: max-content;
  border-radius: 9px;
  transition: background 0.2s ease;
}

.da-row.is-active {
  background: rgba(244, 185, 59, 0.16);
  box-shadow: inset 0 0 0 1.5px rgba(244, 185, 59, 0.65);
}

.da-digit {
  grid-row: 1;
  text-align: center;
  font-family: var(--mm-font-mono, monospace);
  font-size: 20px;
  line-height: 1.35;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  border-radius: 6px;
}

.da-original .da-digit {
  color: var(--mm-div, #216ca8);
  font-size: 22px;
}
.da-original .da-digit.is-focus {
  background: #fff2c4;
  box-shadow: 0 0 0 2px var(--mm-gold, #f4b93b);
  animation: mmPopIn 0.35s ease;
}
.da-original .da-digit.is-bring {
  background: var(--mm-div-soft, #e7f2fc);
  box-shadow: 0 0 0 2px var(--mm-div, #216ca8);
}

.da-sign {
  grid-row: 1;
  display: grid;
  place-items: center;
  font-family: var(--mm-font-mono, monospace);
  color: var(--mm-over, #cf483a);
  font-size: 19px;
  font-weight: 800;
}

.da-subtract .da-digit {
  color: var(--mm-ink-soft, #3f554a);
}
.da-brought .da-digit {
  color: var(--mm-div, #216ca8);
}
.da-brought .da-digit.just-down {
  color: var(--mm-brand, #1f5a45);
  background: #fff2c4;
  box-shadow: 0 0 0 2px var(--mm-gold, #f4b93b);
  animation: mmPopIn 0.4s ease;
}
.da-remainder .da-digit {
  color: var(--mm-rem, #c9730c);
  font-weight: 800;
}

.da-rule-row {
  min-height: 6px;
  height: 6px;
}
.da-rule {
  grid-row: 1;
  border-top: 2.5px solid #4c6256;
  align-self: start;
  margin-top: 1px;
}

.da-work-note {
  direction: rtl;
  font-size: 12px;
  font-weight: 600;
  color: #6b4e16;
  background: var(--mm-rem-soft, #fff4dc);
  border-inline-start: 3px solid var(--mm-rem, #c9730c);
  padding: 8px 11px;
  margin: 6px 0;
  border-radius: 9px;
  max-width: 100%;
}

.da-wall {
  width: 3px;
  background: var(--mm-ink, #172d24);
  border-radius: 4px;
  min-height: 100%;
}

.da-answer-house {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  min-width: 108px;
  padding-top: 8px;
  text-align: center;
}

.da-answer-part {
  display: flex;
  flex-direction: column;
  gap: 3px;
  align-items: center;
  padding: 4px 6px;
}

.da-answer-label {
  font-size: 11.5px;
  color: var(--mm-muted, #5f7167);
  font-weight: 700;
}

.da-divisor,
.da-quotient {
  font-family: var(--mm-font-mono, monospace);
  font-size: clamp(22px, 3.8vw, 32px);
  line-height: 1.3;
  font-weight: 800;
  direction: ltr;
  white-space: nowrap;
}
.da-divisor {
  color: var(--mm-dvs, #6d4aa6);
}
.da-quotient {
  color: var(--mm-quo, #1d865b);
  display: inline-flex;
  gap: 2px;
}

.da-q-char {
  display: inline-block;
  padding: 0 3px;
  border-radius: 7px;
}
.da-q-char.pending {
  color: #b8c2ba;
}
.da-q-char.is-new {
  background: var(--mm-quo-soft, #e2f5ec);
  box-shadow: 0 0 0 2px var(--mm-quo, #1d865b);
  animation: mmPopIn 0.35s ease;
}

.da-house-rule {
  height: 2.5px;
  background: var(--mm-ink, #172d24);
  width: 100%;
  margin: 6px 0;
}

/* Footer Summary, Decimals, Verification, Multiples */
.da-result {
  margin-top: 14px;
  border: 2px solid var(--mm-quo-border, #9adab9);
  background: var(--mm-brand-soft, #e4f4ec);
  border-radius: 16px;
  padding: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px 12px;
  flex-wrap: wrap;
  text-align: center;
}
.da-result-label,
.da-identity-label {
  font-size: 11.5px;
  color: var(--mm-muted, #5f7167);
  font-weight: 700;
  width: 100%;
}
.da-result-equation {
  font-family: var(--mm-font-mono, monospace);
  font-size: clamp(18px, 3.8vw, 24px);
  font-weight: 800;
  direction: ltr;
  color: var(--mm-brand, #1f5a45);
  overflow-wrap: anywhere;
}
.da-remainder-pill {
  background: var(--mm-rem-soft, #fff4dc);
  color: #8f5306;
  border: 1.5px solid var(--mm-rem-border, #f0ca75);
  border-radius: 9px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 700;
}
.da-result-sub {
  width: 100%;
  font-size: 12px;
  color: var(--mm-ink-soft, #3f554a);
  font-weight: 600;
}

.da-identity {
  margin-top: 12px;
  padding: 12px;
  border: 2px dashed var(--mm-border-strong, #cfc6ae);
  border-radius: 15px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  background: var(--mm-surface, #fff);
}
.da-identity strong {
  font-family: var(--mm-font-mono, monospace);
  font-size: clamp(14px, 3.2vw, 19px);
  direction: ltr;
  color: var(--mm-ink, #172d24);
  overflow-wrap: anywhere;
  max-width: 100%;
}
.da-identity small {
  font-size: 11.5px;
  color: var(--mm-muted, #5f7167);
}

.da-decimal-panel,
.da-multiples {
  margin-top: 12px;
  border: 1.5px solid var(--mm-border, #e3dcc9);
  background: var(--mm-surface-muted, #faf8f2);
  border-radius: 15px;
  padding: 13px;
}
.da-panel-title {
  font-size: 13px;
  font-weight: 800;
  color: var(--mm-brand, #1f5a45);
  margin-bottom: 6px;
}
.da-decimal-panel > p {
  font-size: 12px;
  color: var(--mm-muted, #5f7167);
  margin: 0 0 10px;
}

.da-decimal-steps {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 8px;
}
.da-decimal-row {
  border: 1.5px solid var(--mm-border, #e3dcc9);
  background: var(--mm-surface, #fff);
  border-radius: 11px;
  padding: 9px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 11.5px;
  color: var(--mm-ink-soft, #3f554a);
  min-width: 0;
}
.da-decimal-row.is-active {
  border-color: var(--mm-gold, #f4b93b);
  background: #fffbef;
  box-shadow: 0 0 0 2px rgba(244, 185, 59, 0.4);
}
.da-decimal-row strong {
  font-family: var(--mm-font-mono, monospace);
  direction: ltr;
  font-size: 14px;
  color: var(--mm-brand, #1f5a45);
  text-align: center;
  overflow-wrap: anywhere;
}
.da-decimal-rem {
  color: var(--mm-rem, #c9730c);
  font-weight: 800;
}

/* Mobile-first multiples grid: 2 cols on phones -> 5 cols on tablets/desktop */
.da-multiples-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}
.da-multiple {
  display: flex;
  flex-direction: column;
  align-items: center;
  border: 1.5px solid var(--mm-border, #e3dcc9);
  background: var(--mm-surface, #fff);
  padding: 8px 6px;
  border-radius: 10px;
  min-width: 0;
}
.da-multiple.is-used {
  background: var(--mm-quo-soft, #e2f5ec);
  border-color: var(--mm-quo, #1d865b);
  box-shadow: 0 2px 0 var(--mm-quo-border, #9adab9);
  transform: translateY(-1px);
}
.da-multiple small {
  font-family: var(--mm-font-mono, monospace);
  direction: ltr;
  font-size: 11px;
  color: var(--mm-muted, #5f7167);
}
.da-multiple b {
  font-family: var(--mm-font-mono, monospace);
  direction: ltr;
  font-size: 15px;
  color: var(--mm-ink, #172d24);
  overflow-wrap: anywhere;
}

@media (min-width: 560px) {
  .da-operation {
    gap: 16px;
    grid-template-columns: max-content 3px minmax(136px, max-content);
  }
  .da-answer-house {
    min-width: 136px;
  }
  .da-row {
    grid-template-columns: 1.35rem repeat(var(--cols), 1.8rem);
    min-height: 2.35rem;
  }
  .da-digit {
    font-size: 24px;
  }
  .da-original .da-digit {
    font-size: 26px;
  }
  .da-sign {
    font-size: 21px;
  }
  .da-multiples-row {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}
```

#### `public/artifact/long-division/assets/long-division.js` _(modified — fixes `"ready."` bug & avoids duplicate `buildSteps`)_

```javascript
(() => {
  "use strict";

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  function rowHTML(
    value,
    start,
    columns,
    kind = "",
    sign = "",
    highlightIdx = -1,
    digitClass = "",
  ) {
    const chars = String(value).split("");
    const safeStart = clamp(start, 0, Math.max(0, columns - chars.length));
    const cells = chars
      .map((ch, idx) => {
        const colPos = safeStart + idx;
        const cls =
          colPos === highlightIdx && digitClass ? ` ${digitClass}` : "";
        return `<span class="da-digit${cls}" style="grid-column:${safeStart + idx + 2}">${ch}</span>`;
      })
      .join("");
    const signCell = sign
      ? `<span class="da-sign" style="grid-column:${safeStart + 1}">${sign}</span>`
      : "";
    return `<div class="da-row ${kind}" style="--cols:${columns}">${signCell}${cells}</div>`;
  }

  function ruleHTML(start, length, columns) {
    const safeStart = clamp(start, 0, Math.max(0, columns - 1));
    const safeLength = clamp(length, 1, columns - safeStart);
    return `<div class="da-row da-rule-row" style="--cols:${columns}"><span class="da-rule" style="grid-column:${safeStart + 2}/span ${safeLength}"></span></div>`;
  }

  class DivisionArtifact extends window.MerselArtifactBase {
    static get observedAttributes() {
      return [
        "dividend",
        "divisor",
        "precision",
        "rounding",
        "show-multiples",
        "title",
        "mode",
        "hide-guide",
      ];
    }

    computeModel() {
      const a = this.getAttribute("dividend") || "578";
      const b = this.getAttribute("divisor") || "5";
      const precision = this.getAttribute("precision") || "0";
      const rounding = this.getAttribute("rounding") || "down";
      return window.MerselDivisionMath.solve(a, b, precision, rounding);
    }

    renderIcon() {
      return window.MerselSymbols.longDivisionHouse(23);
    }

    renderHeaderMeta(m) {
      return `<div class="ma-expression">
        <span class="c-div">${m.aText}</span>
        ${window.MerselSymbols.divisionMark(18)}
        <span class="c-dvs">${m.bText}</span>
      </div>`;
    }

    renderLegend(m) {
      const finalR = m.precision
        ? m.remainderAtPrecision.toString()
        : m.integerRemainder.toString();
      return `<div class="mm-legend">
        <span class="mm-legend-pill div"><i></i>المقسوم <b class="mm-num">${m.aText}</b></span>
        <span class="mm-legend-pill dvs"><i></i>المقسوم عليه <b class="mm-num">${m.bText}</b></span>
        <span class="mm-legend-pill quo"><i></i>الحاصل <b class="mm-num">${m.quotientDisplay}</b></span>
        <span class="mm-legend-pill rem"><i></i>${m.precision ? "الباقي بعد المنازل" : "الباقي"} <b class="mm-num">${finalR}</b></span>
      </div>`;
    }

    buildSteps(m) {
      const steps = [];

      const firstTarget = m.intSteps[0]
        ? m.intSteps[0].currentNum.toString()
        : m.aText;
      steps.push({
        type: "setup",
        revealIntCount: 0,
        revealDecCount: 0,
        title: "تهيئة العملية: نقرأ من اليسار إلى اليمين",
        lookText: m.skipped
          ? `نبدأ من اليسار: العدد ${m.skipped} أصغر من ${m.bText}، لذا نضم إليه الرقم التالي لنبدأ بالعدد ${firstTarget}.`
          : `نبدأ بأول منزلة من اليسار في المقسوم (${m.aText}) ونقارنها بالمقسوم عليه (${m.bText}).`,
        focusValue: `${m.aText} ÷ ${m.bText}`,
        description: `نضع المقسوم <b class="c-div mm-num">${m.aText}</b> على اليسار والمقسوم عليه <b class="c-dvs mm-num">${m.bText}</b> داخل بيت القسمة.`,
        chips: [
          { label: "المقسوم", expr: m.aText },
          { label: "المقسوم عليه", expr: m.bText },
        ],
        takeaway:
          "نبدأ دائماً من أعلى قيمة مكانية (أقصى اليسار) ثم ننتقل رقماً تلو الآخر نحو اليمين.",
      });

      m.intSteps.forEach((st, idx) => {
        const isLastInt = idx === m.intSteps.length - 1;
        const tooSmall = st.quotientDigit === "0";
        const nextAction =
          st.nextDigit !== null
            ? `بقي لدينا <b class="mm-num">${st.remainderNum.toString()}</b>، وفي الخطوة التالية ننزل الرقم <b class="c-div mm-num">${st.nextDigit}</b> لمتابعة القسمة.`
            : m.precision > 0
              ? `انتهت الأرقام الصحيحة وبقي <b class="mm-num">${st.remainderNum.toString()}</b>. نضع الفاصلة العشرية ونواصل!`
              : `انتهت كل أرقام المقسوم! الباقي النهائي هو <b class="c-rem mm-num">${st.remainderNum.toString()}</b> (أصغر من ${m.bText}).`;

        steps.push({
          type: "int-step",
          intIdx: idx,
          revealIntCount: idx + 1,
          revealDecCount: 0,
          highlightFactor: Number(st.quotientDigit),
          title: tooSmall
            ? `الخطوة ${idx + 1}: الجزء ${st.currentNum} أصغر من ${m.bText}`
            : `الخطوة ${idx + 1}: نقسم ${st.currentNum} على ${m.bText}`,
          lookText: tooSmall
            ? `انظر إلى ${st.currentNum} في السطر المظلّل بالأصفر: لا يدخل فيه ${m.bText} ولا مرة، فنكتب 0 في الحاصل.`
            : `انظر إلى ${st.currentNum} في السطر المظلّل: أكبر مضاعف لـ ${m.bText} لا يتجاوزه هو ${st.productNum} (${m.bText} × ${st.quotientDigit}).`,
          focusValue: `${st.currentNum} ÷ ${m.bText} → ${st.quotientDigit}`,
          description: tooSmall
            ? `بما أن <b class="mm-num">${st.currentNum} &lt; ${m.bText}</b>، نضع <b class="c-quo mm-num">0</b> في خانة الحاصل ونحفظ القيمة المكانية.`
            : `نسأل: كم مرة يوجد <b class="c-dvs mm-num">${m.bText}</b> داخل <b class="c-div mm-num">${st.currentNum}</b>؟ الجواب <b class="c-quo mm-num">${st.quotientDigit}</b>، ثم نطرح <b class="mm-num">${st.currentNum} − ${st.productNum} = ${st.remainderNum}</b>.`,
          chips: [
            {
              label: "نضرب",
              expr: `${m.bText} × ${st.quotientDigit} = ${st.productNum}`,
            },
            {
              label: "نطرح",
              expr: `${st.currentNum} − ${st.productNum} = ${st.remainderNum}`,
            },
          ],
          takeaway:
            isLastInt && m.precision === 0
              ? `اكتملت القسمة الصحيحة: الحاصل <b class="c-quo mm-num">${m.integerQuotient}</b> والباقي <b class="c-rem mm-num">${m.integerRemainder}</b>.`
              : nextAction,
        });
      });

      if (m.intSteps.length === 0) {
        steps.push({
          type: "too-small",
          revealIntCount: 0,
          revealDecCount: 0,
          title: "المقسوم أصغر من المقسوم عليه",
          lookText: `انظر إلى المقسوم (${m.aText}): إنه أصغر من ${m.bText}.`,
          focusValue: `${m.aText} < ${m.bText}`,
          description: `لا توجد أي مجموعة كاملة من ${m.bText} داخل ${m.aText}، لذلك الحاصل الصحيح يساوي <b class="c-quo mm-num">0</b> والباقي <b class="c-rem mm-num">${m.aText}</b>.`,
          chips: [
            { label: "الناتج الصحيح", expr: "0" },
            { label: "الباقي", expr: m.aText },
          ],
          takeaway: "نستطيع التوقف هنا أو المتابعة بعد الفاصلة العشرية.",
        });
      }

      m.decimalSteps.forEach((ds, dIdx) => {
        steps.push({
          type: "dec-step",
          decIdx: dIdx,
          revealIntCount: m.intSteps.length,
          revealDecCount: dIdx + 1,
          highlightFactor: Number(ds.quotientDigit),
          title: `المنزلة العشرية ${ds.place}: نضرب الباقي في 10`,
          lookText: `أضفنا صفراً إلى الباقي (${ds.before}) ليصبح ${ds.current}، ثم قسمناه على ${m.bText}.`,
          focusValue: `${ds.current} ÷ ${m.bText} → .${ds.quotientDigit}`,
          description: `لإيجاد المنزلة العشرية رقم ${ds.place}، نحوّل الباقي <b class="mm-num">${ds.before}</b> إلى أعشار (<b class="mm-num">${ds.current}</b>) ونقسم: <b class="mm-num">${m.bText} × ${ds.quotientDigit} = ${ds.product}</b>.`,
          chips: [
            { label: "توسيع", expr: `${ds.before} × 10 = ${ds.current}` },
            {
              label: "الباقي الجديد",
              expr: `${ds.current} − ${ds.product} = ${ds.remainder}`,
            },
          ],
          takeaway: `الرقم العشري ${ds.place} في الحاصل هو <b class="c-quo mm-num">${ds.quotientDigit}</b>.`,
        });
      });

      if (steps.length > 1) {
        steps.push({
          type: "verify",
          revealIntCount: m.intSteps.length,
          revealDecCount: m.decimalSteps.length,
          title: "النتيجة النهائية والتحقق الإقليدي",
          lookText: `انظر إلى التحقق أسفل البطاقة: نضرب المقسوم عليه × الحاصل ثم نضيف الباقي لنعود إلى المقسوم.`,
          focusValue: m.quotientDisplay,
          description: `حصلنا على الناتج <b class="c-quo mm-num">${m.quotientDisplay}</b>. للتأكد من صحة الحسابات نطبق العلاقة العكسية بالضرب.`,
          chips: [{ label: "علاقة التحقق", expr: m.verificationEquation }],
          takeaway:
            m.roundingNote ||
            "التحقق بالضرب والجمع يضمن خلو الحل من أي خطأ في الطرح أو التنزيل.",
        });
      }

      return steps;
    }

    renderStage(m, step, _stepIdx, showFull) {
      const revealInt = showFull
        ? m.intSteps.length
        : (step.revealIntCount ?? 0);
      const revealDec = showFull
        ? m.decimalSteps.length
        : (step.revealDecCount ?? 0);
      const activeIntIdx =
        !showFull && step.type === "int-step" ? step.intIdx : -1;
      const showFinalRem =
        revealInt === m.intSteps.length && m.intSteps.length > 0;

      const focusIdx = activeIntIdx >= 0 ? m.intSteps[activeIntIdx].index : -1;
      const workRows = [
        rowHTML(
          m.digits,
          0,
          m.columns,
          "da-original",
          "",
          focusIdx,
          "is-focus",
        ),
      ];

      if (m.skipped && revealInt === 0 && m.intSteps.length > 0) {
        workRows.push(
          `<div class="da-work-note">الجزء <b class="mm-num">${m.skipped}</b> أصغر من <b class="mm-num">${m.bText}</b>؛ نضم إليه الرقم التالي.</div>`,
        );
      }

      for (let i = 0; i < revealInt; i++) {
        const st = m.intSteps[i];
        const isCurrent = i === activeIntIdx;
        workRows.push(
          rowHTML(
            st.productText,
            st.start,
            m.columns,
            `da-subtract${isCurrent ? " is-active" : ""}`,
            "−",
          ),
        );
        workRows.push(ruleHTML(st.start, st.productText.length, m.columns));

        const next = m.intSteps[i + 1];
        if (next && i + 1 < revealInt) {
          const isNextActive = i + 1 === activeIntIdx;
          workRows.push(
            rowHTML(
              next.currentText,
              next.start,
              m.columns,
              `da-brought${isNextActive ? " is-active" : ""}`,
              "",
              next.index,
              isNextActive ? "just-down" : "",
            ),
          );
        } else if (!next && showFinalRem) {
          const remText = m.integerRemainder
            .toString()
            .padStart(st.index + 1, "0");
          workRows.push(
            rowHTML(
              remText,
              0,
              m.columns,
              `da-remainder${isCurrent ? " is-active" : ""}`,
            ),
          );
        } else {
          workRows.push(
            rowHTML(
              st.remainderText,
              st.start,
              m.columns,
              `da-brought${isCurrent ? " is-active" : ""}`,
            ),
          );
        }
      }

      if (m.intSteps.length === 0) {
        workRows.push(
          `<div class="da-work-note">العدد <b class="mm-num">${m.aText}</b> أصغر من <b class="mm-num">${m.bText}</b>؛ الناتج الصحيح <b class="mm-num">0</b> والباقي <b class="mm-num">${m.aText}</b>.</div>`,
        );
      }

      const fullIntQ = m.integerQuotient;
      const revealedIntDigits =
        m.intSteps.length === 0
          ? revealInt >= 0
            ? "0"
            : "?"
          : m.intSteps
              .slice(0, revealInt)
              .map((s) => s.quotientDigit)
              .join("")
              .replace(/^0+(?=\d)/, "") || (revealInt > 0 ? "0" : "");

      let qHTML = "";
      if (showFull) {
        qHTML = `<span class="da-q-char">${m.quotientDisplay}</span>`;
      } else {
        if (m.intSteps.length === 0) {
          qHTML += `<span class="da-q-char${step.type === "too-small" ? " is-new" : ""}">0</span>`;
        } else {
          for (let i = 0; i < fullIntQ.length; i++) {
            const visible = i < revealedIntDigits.length;
            const isNewest =
              activeIntIdx >= 0 && i === revealedIntDigits.length - 1;
            qHTML += `<span class="da-q-char ${visible ? (isNewest ? "is-new" : "") : "pending"}">${visible ? fullIntQ[i] : "_"}</span>`;
          }
        }
        if (m.precision > 0) {
          qHTML += `<span class="da-q-char ${revealDec > 0 ? "" : "pending"}">.</span>`;
          for (let d = 0; d < m.precision; d++) {
            const vis = d < revealDec;
            const isNewDec = step.type === "dec-step" && d === step.decIdx;
            qHTML += `<span class="da-q-char ${vis ? (isNewDec ? "is-new" : "") : "pending"}">${vis ? m.fraction[d] : "_"}</span>`;
          }
        }
      }

      return `
        <div class="da-operation">
          <div class="da-work">
            <div class="da-work-label">خطوات الحل · من اليسار إلى اليمين</div>
            <div class="da-work-grid" style="--cols:${m.columns}">${workRows.join("")}</div>
          </div>
          <div class="da-wall" aria-hidden="true"></div>
          <div class="da-answer-house">
            <div class="da-answer-part">
              <span class="da-answer-label">المقسوم عليه</span>
              <strong class="da-divisor">${m.bText}</strong>
            </div>
            <div class="da-house-rule"></div>
            <div class="da-answer-part">
              <span class="da-answer-label">الحاصل</span>
              <strong class="da-quotient">${qHTML}</strong>
            </div>
          </div>
        </div>`;
    }

    renderExtras(m, _stepIdx, showFull, passedStep) {
      const curStep = passedStep || {};
      const revealDec = showFull
        ? m.decimalSteps.length
        : (curStep.revealDecCount ?? 0);
      const activeFactor = !showFull ? curStep.highlightFactor : -1;
      const showSummary =
        showFull ||
        curStep.type === "verify" ||
        (curStep.revealIntCount === m.intSteps.length && m.precision === 0);

      const decimalHTML =
        m.precision > 0 && revealDec > 0
          ? `
        <div class="da-decimal-panel">
          <div class="da-panel-title">متابعة القسمة بعد الفاصلة العشرية</div>
          <p>في كل منزلة عشرية نضرب الباقي في <b class="mm-num">10</b> ثم نقسم على <b class="mm-num">${m.bText}</b>.</p>
          <div class="da-decimal-steps">
            ${m.decimalSteps
              .slice(0, revealDec)
              .map(
                (ds, idx) => `
              <div class="da-decimal-row ${!showFull && curStep.type === "dec-step" && idx === curStep.decIdx ? "is-active" : ""}">
                <span>المنزلة العشرية ${ds.place}</span>
                <strong>${ds.before} × 10 = ${ds.current}</strong>
                <span>${m.bText} × ${ds.quotientDigit} = ${ds.product}</span>
                <span class="da-decimal-rem">الباقي: ${ds.remainder}</span>
              </div>
            `,
              )
              .join("")}
          </div>
          ${m.roundingNote && (showFull || curStep.type === "verify") ? `<div class="da-work-note" style="margin-top:10px">${m.roundingNote} (قبل التقريب: <b class="mm-num">${m.quotientPlain}</b> → بعد التقريب: <b class="mm-num c-quo">${m.quotientDisplay}</b>)</div>` : ""}
        </div>`
          : "";

      const summaryHTML = showSummary
        ? `
        <div class="da-result">
          <span class="da-result-label">النتيجة النهائية</span>
          <strong class="da-result-equation">${m.aText} ÷ ${m.bText} = ${m.quotientDisplay}</strong>
          <span class="da-remainder-pill">الباقي <b class="mm-num">${m.precision ? m.remainderAtPrecision.toString() : m.integerRemainder.toString()}</b></span>
          <div class="da-result-sub">${m.precision ? `دقة ${m.precision} منازل عشرية` : `حاصل صحيح ${m.integerQuotient} وباقٍ ${m.integerRemainder}`}</div>
        </div>
        <div class="da-identity">
          <span class="da-identity-label">التحقق الإقليدي</span>
          <strong>${m.verificationEquation}</strong>
          <small>المقسوم = (المقسوم عليه × الحاصل) + الباقي</small>
        </div>`
        : "";

      const multiplesHTML = this.hasAttribute("show-multiples")
        ? `
        <div class="da-multiples">
          <div class="da-panel-title">مضاعفات المقسوم عليه (<span class="mm-num">${m.bText}</span>)</div>
          <div class="da-multiples-row">
            ${m.multiples
              .map(
                (item) => `
              <span class="da-multiple ${activeFactor === item.factor ? "is-used" : ""}">
                <small>${m.bText} × ${item.factor}</small>
                <b>${item.value}</b>
              </span>
            `,
              )
              .join("")}
          </div>
        </div>`
        : "";

      return summaryHTML + decimalHTML + multiplesHTML;
    }
  }

  if (!customElements.get("division-artifact")) {
    customElements.define("division-artifact", DivisionArtifact);
  }
})();
```

#### `public/artifact/long-division/index.html` _(modified — unified PWA, mobile-first playground & bottom nav)_

````html
<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="utf-8" />
    <meta
      name="viewport"
      content="width=device-width,initial-scale=1,viewport-fit=cover"
    />
    <meta name="theme-color" content="#1f5a45" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="apple-mobile-web-app-title" content="Mersel Math" />
    <title>مختبر القسمة المطوّلة | Mersel Math</title>
    <link rel="manifest" href="/manifest.json" />
    <link rel="icon" type="image/svg+xml" href="/assets/brand-mark.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Roboto+Mono:wght@500;700&display=swap"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="/design-system/mersel-ui.css" />
    <link rel="stylesheet" href="/artifact/core/artifact-core.css" />
    <link
      rel="stylesheet"
      href="/artifact/long-division/assets/long-division.css"
    />
    <script src="/pwa/mersel-pwa.js" defer></script>
    <script src="/artifact/core/artifact-core.js" defer></script>
    <script
      src="/artifact/long-division/assets/division-math.js"
      defer
    ></script>
    <script
      src="/artifact/long-division/assets/long-division.js"
      defer
    ></script>
    <style>
      .ref-main {
        max-width: 980px;
        margin: 0 auto;
        padding: 16px max(12px, env(safe-area-inset-right)) 24px
          max(12px, env(safe-area-inset-left));
      }
      .ref-hero {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 14px;
        background: linear-gradient(
          145deg,
          var(--mm-wave-mint) 0%,
          var(--mm-wave-lavender) 100%
        );
        border: 2px solid #d5e2d5;
        border-radius: 24px;
        padding: 18px 16px;
        box-shadow: var(--mm-shadow-card);
        margin-bottom: 20px;
      }
      .ref-symbol {
        width: 58px;
        height: 58px;
        flex: 0 0 58px;
        border-radius: 18px;
        background: var(--mm-brand);
        color: #fff;
        display: grid;
        place-items: center;
        box-shadow: 0 4px 0 var(--mm-brand-dark);
      }
      .ref-hero h1 {
        margin: 6px 0 4px;
        font-size: clamp(20px, 4.2vw, 28px);
        line-height: 1.3;
        color: var(--mm-brand);
      }
      .ref-hero p {
        margin: 0;
        font-size: 13.5px;
        line-height: 1.8;
        color: var(--mm-ink-soft);
      }
      .ref-example {
        margin: 22px 0 28px;
      }
      .ref-example-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 8px;
      }
      .ref-example-head h2 {
        margin: 0;
        font-size: 17px;
        color: var(--mm-ink);
      }
      .ref-example-head p {
        margin: 0;
        font-size: 12.5px;
        color: var(--mm-muted);
        font-weight: 600;
      }
      .ref-playground {
        margin-bottom: 24px;
      }
      .pg-controls {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
        align-items: end;
      }
      .pg-field {
        display: grid;
        gap: 5px;
        font-size: 12.5px;
        font-weight: 700;
        color: var(--mm-ink-soft);
        min-width: 0;
      }
      .pg-field input,
      .pg-field select {
        width: 100%;
        min-width: 0;
        height: 46px;
        padding: 0 12px;
        border-radius: 13px;
        border: 2px solid var(--mm-border);
        background: #fff;
        font-family: var(--mm-font-num);
        font-size: 17px;
        font-weight: 700;
        direction: ltr;
        text-align: center;
      }
      .pg-apply-btn {
        grid-column: 1 / -1;
        width: 100%;
      }
      @media (min-width: 640px) {
        .ref-main {
          padding: 22px 20px 32px;
        }
        .ref-hero {
          flex-direction: row;
          align-items: center;
          padding: 22px;
        }
        .pg-controls {
          grid-template-columns: repeat(4, minmax(0, 1fr)) auto;
        }
        .pg-apply-btn {
          grid-column: auto;
          width: auto;
        }
      }
    </style>
  </head>
  <body>
    <header class="mm-topbar">
      <div class="mm-topbar-in">
        <a class="mm-brand" href="/">
          <div class="mm-brand-mark">
            <img src="/assets/brand-mark.svg" alt="Mersel Math" />
          </div>
          <div class="mm-brand-text">
            <b>Mersel Math</b>
            <small>مختبر القسمة المطوّلة</small>
          </div>
        </a>
        <div class="mm-top-actions">
          <a
            class="mm-pill mm-pill-soft"
            href="/lessons/division/"
            aria-label="درس القسمة"
          >
            <span aria-hidden="true">📘</span>
            <span class="mm-pill-label">درس القسمة</span>
          </a>
          <button
            class="mm-pill mm-pill-brand"
            id="installBtn"
            type="button"
            aria-label="تثبيت التطبيق"
          >
            <span aria-hidden="true">📲</span>
            <span class="mm-pill-label">ثبّت</span>
          </button>
        </div>
      </div>
    </header>

    <div class="mm-offline-chip" id="offlineBadge" role="status">
      ✓ تعمل الآن بدون إنترنت
    </div>

    <main class="ref-main">
      <section class="ref-hero">
        <div class="ref-symbol" aria-hidden="true">
          <svg width="34" height="34" viewBox="0 0 24 24">
            <path
              d="M9 5V17.5C9 18.9 7.8 20 6.5 20M9 5H20"
              fill="none"
              stroke="currentColor"
              stroke-width="2.4"
              stroke-linecap="round"
            />
            <circle cx="15" cy="11.5" r="1.6" fill="#f4b93b" />
            <rect
              x="11.3"
              y="14.4"
              width="7.4"
              height="2"
              rx="1"
              fill="#ffffff"
            />
            <circle cx="15" cy="18.3" r="1.6" fill="#f4b93b" />
          </svg>
        </div>
        <div style="min-width:0">
          <span class="mm-badge">أداة مرجعية · وحدة الحساب</span>
          <h1>القسمة المطوّلة — المرجع التفاعلي</h1>
          <p>
            تتبّع كل خطوة في القسمة المطوّلة عند ضغط <strong>التالي</strong>:
            تحديد الجزء المقسوم، اختيار المضاعف، الطرح، تنزيل الرقم، والأرقام
            العشرية.
          </p>
        </div>
      </section>

      <section class="mm-card ref-playground">
        <h2 style="margin:0 0 12px;font-size:17px">
          جرّب أي عملية قسمة مطوّلة
        </h2>
        <div class="pg-controls">
          <label class="pg-field"
            >المقسوم
            <input
              id="pgA"
              type="number"
              value="578"
              min="0"
              max="999999"
              inputmode="numeric"
          /></label>
          <label class="pg-field"
            >المقسوم عليه
            <input
              id="pgB"
              type="number"
              value="5"
              min="1"
              max="999"
              inputmode="numeric"
          /></label>
          <label class="pg-field"
            >منازل عشرية
            <input
              id="pgP"
              type="number"
              value="0"
              min="0"
              max="6"
              inputmode="numeric"
          /></label>
          <label class="pg-field"
            >التقريب
            <select id="pgR">
              <option value="down">دون تقريب</option>
              <option value="nearest">لأقرب قيمة</option>
              <option value="up">للأعلى</option>
            </select>
          </label>
          <button
            type="button"
            id="pgApply"
            class="mm-btn mm-btn-primary pg-apply-btn"
          >
            تحديث
          </button>
        </div>
        <div style="margin-top:14px">
          <division-artifact
            id="pgArtifact"
            dividend="578"
            divisor="5"
            precision="0"
            show-multiples
            kicker="Mersel Math · الحساب"
            title="مختبر القسمة المطوّلة"
          ></division-artifact>
        </div>
      </section>

      <section class="ref-example">
        <div class="ref-example-head">
          <h2>مثال 1 · <span class="mm-num">19879 ÷ 18</span></h2>
          <p>مسألة تتضمّن صفراً في منتصف الحاصل للحفاظ على القيمة المكانية.</p>
        </div>
        <division-artifact
          dividend="19879"
          divisor="18"
          show-multiples
          kicker="مثال تطبيقي"
          title="صفر داخل الحاصل"
        ></division-artifact>
      </section>

      <section class="ref-example">
        <div class="ref-example-head">
          <h2>
            مثال 2 · <span class="mm-num">29 ÷ 7</span> (ثلاث منازل عشرية)
          </h2>
          <p>توضيح كيف نواصل القسمة بعد الفاصلة العشرية بضرب الباقي في 10.</p>
        </div>
        <division-artifact
          dividend="29"
          divisor="7"
          precision="3"
          rounding="nearest"
          show-multiples
          kicker="مثال تطبيقي"
          title="القسمة العشرية والتقريب"
        ></division-artifact>
      </section>
    </main>

    <footer class="mm-footer">
      <b>Mersel Math</b> · منصّة تعلّم الرياضيات بالفهم والرؤية
    </footer>

    <nav class="mm-bottom-nav" aria-label="التنقل الرئيسي">
      <a href="/" class="mm-bnav-item">
        <span class="ico">🏠</span><span>الرئيسية</span>
      </a>
      <a href="/#topics" class="mm-bnav-item">
        <span class="ico">🧩</span><span>المواضيع</span>
      </a>
      <a href="/lessons/division/" class="mm-bnav-item">
        <span class="ico">📘</span><span>درس القسمة</span>
      </a>
      <a href="/artifact/long-division/" class="mm-bnav-item active">
        <span class="ico">📐</span><span>المرجع</span>
      </a>
    </nav>

    <script>
            document.getElementContinuing directly from the closing `<script>` of `public/artifact/long-division/index.html`, followed by the complete updated `public/lessons/division/` files and a quick verification checklist.

      #### `public/artifact/long-division/index.html` *(continuation — replace from `<script>` to EOF)*
      ```html
          <script>
            document.getElementById("pgApply").addEventListener("click", () => {
              const art = document.getElementById("pgArtifact");
              const rawA = document.getElementById("pgA").value || "0";
              const rawB = document.getElementById("pgB").value || "1";
              const rawP = document.getElementById("pgP").value || "0";
              const rawR = document.getElementById("pgR").value || "down";

              // Attribute batching in artifact-core.js resets activeStep to 0 cleanly
              art.setAttribute("dividend", rawA);
              art.setAttribute("divisor", rawB);
              art.setAttribute("precision", rawP);
              art.setAttribute("rounding", rawR);
              window.MerselProgress?.setRecentModule?.("long-division-ref");
            });
    </script>
  </body>
</html>
````

---

### 6. Interactive Division Lesson (`public/lessons/division/`)

#### `public/lessons/division/index.html` _(modified — unified manifest, shared PWA script, compact topbar & unified bottom nav)_

```html
<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="utf-8" />
    <meta
      name="viewport"
      content="width=device-width,initial-scale=1,viewport-fit=cover"
    />
    <meta name="theme-color" content="#1f5a45" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="apple-mobile-web-app-title" content="Mersel Math" />
    <meta
      name="description"
      content="مفتاح القسمة — درس تفاعلي ضمن منصّة Mersel Math لتعلّم القسمة بالأرقام القياسية والخطوات المرئية."
    />
    <title>مفتاح القسمة | Mersel Math</title>
    <link rel="manifest" href="/manifest.json" />
    <link rel="icon" type="image/svg+xml" href="/assets/brand-mark.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Roboto+Mono:wght@500;700&display=swap"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="/design-system/mersel-ui.css" />
    <link rel="stylesheet" href="/artifact/core/artifact-core.css" />
    <link
      rel="stylesheet"
      href="/artifact/long-division/assets/long-division.css"
    />
    <link rel="stylesheet" href="/lessons/division/assets/lesson.css" />
    <script src="/pwa/mersel-pwa.js" defer></script>
    <script src="/artifact/core/artifact-core.js" defer></script>
    <script
      src="/artifact/long-division/assets/division-math.js"
      defer
    ></script>
    <script
      src="/artifact/long-division/assets/long-division.js"
      defer
    ></script>
    <script src="/lessons/division/assets/lesson.js" defer></script>
  </head>
  <body>
    <canvas id="confettiCanvas"></canvas>
    <div id="flyingLayer"></div>

    <header class="mm-topbar">
      <div class="mm-topbar-in">
        <a class="mm-brand" href="/">
          <div class="mm-brand-mark">
            <img src="/assets/brand-mark.svg" alt="Mersel Math" />
          </div>
          <div class="mm-brand-text">
            <b>Mersel Math</b>
            <small>الحساب · مفتاح القسمة</small>
          </div>
        </a>
        <div class="mm-top-actions">
          <div
            class="mm-pill mm-pill-star pill-star"
            id="starPill"
            aria-label="عدد النجوم"
          >
            <span class="star-ico" aria-hidden="true">⭐</span>
            <span class="num" id="starCount">0</span>
          </div>
          <button
            class="mm-pill mm-pill-icon"
            id="soundToggle"
            type="button"
            aria-label="تشغيل أو إيقاف الصوت"
            title="الصوت"
          >
            🔊
          </button>
          <a
            class="mm-pill mm-pill-soft"
            href="/artifact/long-division/"
            aria-label="افتح مرجع القسمة المطوّلة"
          >
            <svg
              class="mm-bracket-svg"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M9 5V17.5C9 18.9 7.8 20 6.5 20M9 5H20"
                fill="none"
                stroke="currentColor"
                stroke-width="2.4"
                stroke-linecap="round"
              />
              <circle cx="15" cy="11.5" r="1.4" fill="#f4b93b" />
              <rect
                x="11.5"
                y="14.5"
                width="7"
                height="1.9"
                rx="0.95"
                fill="currentColor"
              />
              <circle cx="15" cy="18.3" r="1.4" fill="#f4b93b" />
            </svg>
            <span class="mm-pill-label">المرجع</span>
          </a>
          <button
            class="mm-pill mm-pill-brand"
            id="installBtn"
            type="button"
            aria-label="تثبيت التطبيق"
          >
            <span aria-hidden="true">📲</span>
            <span class="mm-pill-label">ثبّت</span>
          </button>
        </div>
      </div>
    </header>

    <div class="mm-offline-chip" id="offlineBadge" role="status">
      ✓ تعمل الآن بدون إنترنت
    </div>

    <main>
      <!-- Breadcrumb back to general math hub -->
      <nav class="lesson-crumb" aria-label="مسار الصفحة">
        <a href="/">الرئيسية</a>
        <span aria-hidden="true">‹</span>
        <a href="/#topics">الحساب</a>
        <span aria-hidden="true">‹</span>
        <strong>مفتاح القسمة</strong>
      </nav>

      <!-- Hero -->
      <section class="hero" aria-label="مقدمة الدرس">
        <div class="hero-copy">
          <span class="mm-badge">✨ وحدة الحساب · التمثيل المرئي</span>
          <h1>ما معنى القسمة؟<br />كم مجموعة كاملة؟</h1>
          <p>
            تتبّع المجموعات وخط الأعداد والقسمة المطوّلة خطوة بخطوة. اضغط
            <strong>التالي</strong> في كل مرحلة لترى العملية تتحرّك أمامك.
          </p>
          <div class="hero-cta-row">
            <button class="mm-btn mm-btn-primary" id="startBtn" type="button">
              ابدأ الشرح ←
            </button>
            <a href="#game" class="mm-btn mm-btn-gold">🎮 تطبيق عملي</a>
          </div>
          <div class="mm-legend" aria-label="دليل ألوان الأعداد">
            <span class="mm-legend-pill div"><i></i>المقسوم</span>
            <span class="mm-legend-pill dvs"><i></i>حجم المجموعة</span>
            <span class="mm-legend-pill quo"><i></i>عدد المجموعات</span>
            <span class="mm-legend-pill rem"><i></i>الباقي</span>
          </div>
        </div>
        <div class="hero-eq-showcase">
          <div class="hero-eq-big">
            <span class="hero-tile t1">15</span>
            <span style="color:#9e865d">÷</span>
            <span class="hero-tile t2">3</span>
            <span style="color:#9e865d">=</span>
            <span class="hero-tile t3">5</span>
          </div>
          <div class="hero-mini-dots" aria-hidden="true">
            <div class="hero-mini-group"><i></i><i></i><i></i></div>
            <div class="hero-mini-group"><i></i><i></i><i></i></div>
            <div class="hero-mini-group"><i></i><i></i><i></i></div>
            <div class="hero-mini-group"><i></i><i></i><i></i></div>
            <div class="hero-mini-group"><i></i><i></i><i></i></div>
          </div>
          <div class="hero-note">
            الأرقام القياسية: <span class="num">0 1 2 3 4 5 6 7 8 9</span>
          </div>
        </div>
      </section>

      <!-- Section 1: Lesson & Step-by-Step Animated Theater -->
      <section class="section" id="lesson">
        <div class="sec-head">
          <div>
            <span class="mm-badge">1 · الشرح التفاعلي</span>
            <h2>اختر مسألة وتتبّعها خطوة بخطوة</h2>
          </div>
          <p>اضغط على أي رقم لتعرف دوره الرياضي</p>
        </div>

        <div class="mm-card">
          <div
            class="tabs"
            id="exampleTabs"
            role="tablist"
            aria-label="أمثلة القسمة"
          ></div>
          <div class="eq-stage">
            <div class="eq-row" id="eqRow"></div>
            <div class="eq-bubble" id="eqBubble">
              👆 اضغط على أي عدد فوق لتفهم دوره!
            </div>
          </div>
        </div>

        <div class="mm-card step-card" style="margin-top:14px">
          <div class="step-top">
            <div class="step-dots" id="stepDots" aria-label="الخطوات"></div>
            <span class="step-counter num" id="stepCounter">1 / 6</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" id="progressFill"></div>
          </div>

          <div class="guide-bar">
            <div class="mascot" id="mascotWrap" aria-hidden="true"></div>
            <div class="guide-text">
              <span class="guide-tag">👀 انظر هنا</span>
              <p id="lookHereText">انظر إلى العدد الكبير.</p>
            </div>
          </div>

          <h3 class="step-heading" id="stepHeading">1. افهم السؤال</h3>
          <p class="step-desc" id="stepDesc"></p>

          <div class="stage" id="stepStage" aria-live="polite"></div>

          <div class="step-actions">
            <button class="mm-btn mm-btn-secondary" id="prevBtn" type="button">
              → السابق
            </button>
            <button
              class="mm-btn mm-btn-soft-blue replay-btn"
              id="replayBtn"
              type="button"
              aria-label="أعد حركة هذه الخطوة"
              title="أعد الحركة"
            >
              ↻ إعادة
            </button>
            <button class="mm-btn mm-btn-primary" id="nextBtn" type="button">
              التالي ←
            </button>
          </div>
        </div>
      </section>

      <!-- Section 2: Interactive Hands-on Game -->
      <section class="section" id="game">
        <div class="sec-head">
          <div>
            <span class="mm-badge">2 · التجميع اليدوي</span>
            <h2>كوِّن المجموعات بنفسك</h2>
          </div>
          <p>انقل العناصر إلى السلال واكتشف الباقي</p>
        </div>

        <div class="mm-card">
          <div class="game-toolbar">
            <div class="preset-row" id="gamePresets" style="margin:0"></div>
            <div
              class="game-themes"
              id="gameThemes"
              aria-label="اختر شكل العناصر"
            ></div>
          </div>

          <div class="eq-stage" style="padding:12px">
            <div class="eq-row" id="gameEq"></div>
          </div>

          <div class="game-zone">
            <div class="game-box">
              <div class="game-box-head">
                <span>العناصر المتبقية</span>
                <span
                  class="badge num"
                  id="gamePileCount"
                  style="background:var(--mm-div-soft);color:var(--mm-div)"
                  >19</span
                >
              </div>
              <div class="pile-items" id="gamePile"></div>
            </div>
            <div class="game-box">
              <div class="game-box-head">
                <span>المجموعات الكاملة</span>
                <span
                  class="badge num"
                  id="gameBasketCount"
                  style="background:var(--mm-quo-soft);color:var(--mm-quo)"
                  >0</span
                >
              </div>
              <div class="game-baskets" id="gameBaskets"></div>
            </div>
          </div>

          <div class="game-action-bar">
            <button
              class="mm-btn mm-btn-primary"
              id="gamePackBtn"
              type="button"
            >
              ضع 4 في سلة ←
            </button>
            <button
              class="mm-btn mm-btn-secondary mm-btn-sm"
              id="gameResetBtn"
              type="button"
            >
              ↻ أعد المسألة
            </button>
            <button
              class="mm-btn mm-btn-gold mm-btn-sm"
              id="gameNewBtn"
              type="button"
            >
              🎲 مسألة جديدة
            </button>
          </div>

          <div id="gameResult" hidden></div>
        </div>
      </section>

      <!-- Section 3: Number Lab / Visual Calculator -->
      <section class="section" id="lab">
        <div class="sec-head">
          <div>
            <span class="mm-badge">3 · مختبر الأعداد</span>
            <h2>اختبر أي عددين</h2>
          </div>
          <p>قارن التمثيل بالمجموعات، خط الأعداد، والقسمة المطوّلة</p>
        </div>

        <div class="mm-card">
          <div class="lab-inputs">
            <div class="stepper-box">
              <label for="labA" class="c-div">المقسوم (العدد الكلي)</label>
              <div class="num-ctrl">
                <button
                  class="step-pm"
                  id="labAMinus"
                  type="button"
                  aria-label="إنقاص المقسوم"
                >
                  −
                </button>
                <input
                  id="labA"
                  type="number"
                  min="0"
                  max="999"
                  value="73"
                  inputmode="numeric"
                />
                <button
                  class="step-pm"
                  id="labAPlus"
                  type="button"
                  aria-label="زيادة المقسوم"
                >
                  +
                </button>
              </div>
            </div>
            <div class="stepper-box">
              <label for="labB" class="c-dvs"
                >المقسوم عليه (حجم المجموعة)</label
              >
              <div class="num-ctrl">
                <button
                  class="step-pm"
                  id="labBMinus"
                  type="button"
                  aria-label="إنقاص المقسوم عليه"
                >
                  −
                </button>
                <input
                  id="labB"
                  type="number"
                  min="1"
                  max="99"
                  value="8"
                  inputmode="numeric"
                />
                <button
                  class="step-pm"
                  id="labBPlus"
                  type="button"
                  aria-label="زيادة المقسوم عليه"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div class="preset-row" id="labPresets"></div>

          <div class="lab-result-head">
            <div class="lab-eq" id="labEq"></div>
            <div class="lab-proof" id="labProof"></div>
            <div class="lab-warn" id="labWarn"></div>
          </div>

          <div class="view-tabs" id="labViewTabs">
            <button class="vtab active" type="button" data-view="groups">
              📦 المجموعات
            </button>
            <button class="vtab" type="button" data-view="line">
              📈 خط الأعداد
            </button>
            <button class="vtab" type="button" data-view="house">
              📐 القسمة المطوّلة
            </button>
          </div>

          <div class="lab-visual" id="labVisual"></div>
        </div>
      </section>

      <!-- Section 4: Fun Quiz -->
      <section class="section" id="quiz">
        <div class="sec-head">
          <div>
            <span class="mm-badge">4 · التمرين التفاعلي</span>
            <h2>اختبر فهمك</h2>
          </div>
          <p>أجب عن الأسئلة وتحقق من صحة استنتاجك</p>
        </div>

        <div class="mm-card">
          <div class="quiz-top">
            <div class="q-dots" id="quizDots"></div>
            <span class="streak-pill" id="quizStreak"
              >🔥 السلسلة: <span class="num">0</span></span
            >
          </div>
          <div id="quizBody"></div>
        </div>
      </section>

      <!-- Section 5: Visual Summary Cards -->
      <section class="section" id="rules">
        <div class="sec-head">
          <div>
            <span class="mm-badge">5 · ملخّص القواعد</span>
            <h2>4 قواعد أساسية في القسمة</h2>
          </div>
        </div>

        <div class="rules-grid">
          <div class="rule-card">
            <span class="rule-num">1</span>
            <h3>القسمة = مجموعات متساوية</h3>
            <p>نسأل: كم مجموعة كاملة من المقسوم عليه توجد داخل المقسوم؟</p>
            <div class="rule-demo">
              <span class="c-div">54</span> ÷ <span class="c-dvs">6</span> =
              <span class="c-quo">9</span>
            </div>
          </div>
          <div class="rule-card">
            <span class="rule-num">2</span>
            <h3>لا نتجاوز المقسوم</h3>
            <p>نختار أكبر مضاعف لا يتعدى المقسوم، ونرفض الذي يتجاوزه.</p>
            <div class="rule-demo">
              <span class="c-quo">72 ✓</span> &nbsp;|&nbsp;
              <span class="c-over">80 ✕</span>
            </div>
          </div>
          <div class="rule-card">
            <span class="rule-num">3</span>
            <h3>الباقي دائماً أصغر من المقسوم عليه</h3>
            <p>
              إذا كان الباقي يساوي المقسوم عليه أو أكبر منه، فهناك مجموعة إضافية
              لم نحسبها.
            </p>
            <div class="rule-demo">
              <span class="c-rem">1</span> &lt; <span class="c-dvs">8</span>
            </div>
          </div>
          <div class="rule-card">
            <span class="rule-num">4</span>
            <h3>التحقق بالعملية العكسية</h3>
            <p>
              نضرب المقسوم عليه في الحاصل ثم نضيف الباقي لنسترجع المقسوم الأصلي.
            </p>
            <div class="rule-demo">
              <span class="c-dvs">8</span> × <span class="c-quo">9</span> +
              <span class="c-rem">1</span> = <span class="c-div">73</span>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="mm-footer">
      <b>Mersel Math</b> · وحدة الحساب (مفتاح القسمة) ·
      <span class="num">0 1 2 3 4 5 6 7 8 9</span>
    </footer>

    <!-- Unified Native Mobile Bottom Tab Bar (shared visual style from mersel-ui.css) -->
    <nav class="mm-bottom-nav" aria-label="التنقل داخل الدرس">
      <a href="#lesson" class="mm-bnav-item active" data-sec="lesson"
        ><span class="ico">🎬</span><span>الدرس</span></a
      >
      <a href="#game" class="mm-bnav-item" data-sec="game"
        ><span class="ico">🧺</span><span>التطبيق</span></a
      >
      <a href="#lab" class="mm-bnav-item" data-sec="lab"
        ><span class="ico">🧪</span><span>المختبر</span></a
      >
      <a href="#quiz" class="mm-bnav-item" data-sec="quiz"
        ><span class="ico">⭐</span><span>التمرين</span></a
      >
    </nav>
  </body>
</html>
```

#### `public/lessons/division/assets/lesson.css` _(modified — mobile-first, `>=44px` tap targets, missing animations added, inherits shared bottom nav & modal)_

```css
/* ==========================================================================
   Mersel Math — Division Lesson Styles (Mobile-First)
   Inherits tokens, header, bottom-nav & install modal from mersel-ui.css
   ========================================================================== */
:root {
  --bg: var(--mm-bg);
  --paper: var(--mm-surface);
  --soft: var(--mm-surface-soft);
  --line: var(--mm-border);
  --ink: var(--mm-ink);
  --muted: var(--mm-muted);
  --brand: var(--mm-brand);
  --brand-soft: var(--mm-brand-soft);
  --dividend: var(--mm-div);
  --dividend-soft: var(--mm-div-soft);
  --divisor: var(--mm-dvs);
  --divisor-soft: var(--mm-dvs-soft);
  --quotient: var(--mm-quo);
  --quotient-soft: var(--mm-quo-soft);
  --rem: var(--mm-rem);
  --rem-soft: var(--mm-rem-soft);
  --over: var(--mm-over);
  --over-soft: var(--mm-over-soft);
  --gold: var(--mm-gold);
  --font-ar: var(--mm-font-ar);
  --font-num: var(--mm-font-num);
}

#confettiCanvas {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 999;
}
#flyingLayer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 950;
  overflow: hidden;
}

.pill-star.bump .star-ico {
  display: inline-block;
  animation: popIn 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
}

main {
  max-width: 980px;
  margin: 0 auto;
  padding: 14px max(12px, env(safe-area-inset-right)) 24px
    max(12px, env(safe-area-inset-left));
}

.lesson-crumb {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--muted);
}
.lesson-crumb a {
  text-decoration: none;
  color: var(--brand);
  padding: 4px 2px;
}
.lesson-crumb a:hover {
  text-decoration: underline;
}
.lesson-crumb strong {
  color: var(--ink);
}

.section {
  margin-top: 26px;
  scroll-margin-top: 78px;
}
.sec-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.sec-head h2 {
  margin: 5px 0 0;
  font-size: clamp(20px, 4.2vw, 26px);
  line-height: 1.3;
}
.sec-head p {
  margin: 0;
  font-size: 13px;
  color: var(--muted);
  font-weight: 600;
}

/* Hero (Mobile Base: 1 column centered -> Desktop 2 columns) */
.hero {
  background: linear-gradient(
    145deg,
    var(--mm-wave-mint) 0%,
    var(--mm-wave-lavender) 100%
  );
  border: 2px solid #d5e2d5;
  border-radius: 26px;
  padding: 20px 16px;
  box-shadow: var(--mm-shadow-card);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  align-items: center;
  text-align: center;
}
.hero-copy {
  min-width: 0;
}
.hero h1 {
  margin: 8px 0;
  font-size: clamp(25px, 5.5vw, 38px);
  line-height: 1.25;
  color: var(--brand);
}
.hero p {
  margin: 0 0 14px;
  font-size: 14px;
  line-height: 1.85;
  color: var(--mm-ink-soft);
  font-weight: 500;
}
.hero-cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  align-items: center;
  justify-content: center;
}
.hero .mm-legend {
  margin-top: 12px;
  justify-content: center;
}
.hero-eq-showcase {
  background: #fff;
  border: 2px solid #d6e4d8;
  border-radius: 22px;
  padding: 16px 10px;
  text-align: center;
  box-shadow: 0 6px 0 #d3e1d5;
  direction: ltr;
  min-width: 0;
}
.hero-eq-big {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-family: var(--font-num);
  font-weight: 700;
  font-size: clamp(30px, 7vw, 46px);
  line-height: 1;
}
.hero-tile {
  display: inline-grid;
  place-items: center;
  min-width: 48px;
  padding: 9px;
  border-radius: 15px;
  animation: floatSlow 3.2s ease-in-out infinite;
}
.hero-tile.t1 {
  background: var(--dividend-soft);
  color: var(--dividend);
}
.hero-tile.t2 {
  background: var(--divisor-soft);
  color: var(--divisor);
  animation-delay: 0.35s;
}
.hero-tile.t3 {
  background: var(--quotient-soft);
  color: var(--quotient);
  animation-delay: 0.7s;
}
.hero-mini-dots {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 12px;
}
.hero-mini-group {
  display: grid;
  grid-template-columns: repeat(3, 8px);
  gap: 3px;
  padding: 5px;
  border-radius: 10px;
  background: var(--quotient-soft);
  border: 1.5px solid var(--mm-quo-border);
}
.hero-mini-group i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--quotient);
}
.hero-note {
  margin-top: 10px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--muted);
  direction: rtl;
}

/* Tabs & Equation Stage */
.tabs {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 4px 2px 10px;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}
.tabs::-webkit-scrollbar {
  display: none;
}
.tab {
  flex: 0 0 auto;
  min-height: 46px;
  padding: 8px 15px;
  border-radius: 14px;
  background: #fff;
  border: 2px solid var(--line);
  box-shadow: 0 3px 0 var(--line);
  font-family: var(--font-num);
  font-size: 17px;
  font-weight: 700;
  color: var(--ink);
  direction: ltr;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.tab.active {
  background: var(--brand);
  border-color: var(--brand);
  color: #fff;
  box-shadow: 0 3px 0 var(--mm-brand-dark);
}
.tab .done-star {
  font-size: 14px;
  color: var(--gold);
}

.eq-stage {
  background: linear-gradient(180deg, #fcfaf4, #f3efe3);
  border: 2px solid var(--line);
  border-radius: 18px;
  padding: 14px 10px;
  margin-top: 8px;
  text-align: center;
}
.eq-row {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: clamp(6px, 2vw, 14px);
  direction: ltr;
}
.eq-part {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  min-width: 54px;
  min-height: 54px;
  padding: 8px 12px;
  border-radius: 17px;
  font-family: var(--font-num);
  font-weight: 700;
  font-size: clamp(28px, 7.5vw, 48px);
  line-height: 1.05;
  background: #fff;
  border: 2px solid var(--line);
  box-shadow: 0 4px 0 var(--line);
  cursor: pointer;
  transition: transform 0.15s ease;
}
.eq-part.p-div {
  color: var(--dividend);
  background: var(--dividend-soft);
  border-color: var(--mm-div-border);
  box-shadow: 0 4px 0 #95c5ee;
}
.eq-part.p-dvs {
  color: var(--divisor);
  background: var(--divisor-soft);
  border-color: var(--mm-dvs-border);
  box-shadow: 0 4px 0 #bfa5ec;
}
.eq-part.p-quo {
  color: var(--quotient);
  background: var(--quotient-soft);
  border-color: var(--mm-quo-border);
  box-shadow: 0 4px 0 #7ecaa5;
}
.eq-part.p-rem {
  color: var(--rem);
  background: var(--rem-soft);
  border-color: var(--mm-rem-border);
  box-shadow: 0 4px 0 #e5b755;
  font-size: clamp(21px, 5.6vw, 32px);
}
.eq-part small {
  font-family: var(--font-ar);
  font-size: 10.5px;
  font-weight: 700;
  margin-top: 3px;
  white-space: nowrap;
}
.eq-op {
  font-family: var(--font-num);
  font-size: clamp(24px, 5.5vw, 36px);
  font-weight: 700;
  color: #8e7953;
}
.eq-part.selected {
  transform: scale(1.06);
  border-color: var(--gold);
  box-shadow: 0 0 0 4px rgba(244, 185, 59, 0.35);
}
.eq-bubble {
  margin: 12px auto 0;
  max-width: 560px;
  padding: 9px 13px;
  border-radius: 14px;
  background: #fff;
  border: 2px dashed #e2cfa1;
  font-size: 13px;
  font-weight: 600;
  color: #4e4128;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

/* Stepper (>=44px step dots!) */
.step-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.step-dots {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.step-dot {
  min-width: 44px;
  height: 44px;
  border-radius: 12px;
  font-family: var(--font-num);
  font-size: 15px;
  font-weight: 700;
  background: var(--soft);
  border: 2px solid var(--line);
  color: var(--muted);
  display: grid;
  place-items: center;
}
.step-dot.done {
  background: var(--quotient-soft);
  border-color: var(--mm-quo-border);
  color: var(--quotient);
}
.step-dot.active {
  background: var(--brand);
  border-color: var(--brand);
  color: #fff;
  transform: scale(1.06);
}
.step-counter {
  font-family: var(--font-num);
  font-size: 14px;
  font-weight: 700;
  color: var(--brand);
  background: var(--brand-soft);
  padding: 6px 12px;
  border-radius: 999px;
}
.progress-track {
  height: 10px;
  border-radius: 999px;
  background: #ece7d9;
  overflow: hidden;
  margin: 12px 0 14px;
}
.progress-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--mm-brand-bright), var(--gold));
  transition: width 0.35s ease;
}

.guide-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  background: linear-gradient(135deg, #fff9e6, #fff2cc);
  border: 2px solid #f2cf78;
  border-radius: 18px;
  padding: 10px 12px;
  margin-bottom: 14px;
}
.mascot {
  width: 50px;
  height: 50px;
  flex: 0 0 50px;
  display: grid;
  place-items: center;
}
.mascot svg {
  width: 50px;
  height: 50px;
}
.guide-tag {
  display: inline-flex;
  font-size: 11px;
  font-weight: 700;
  color: #8e5305;
  background: #ffe299;
  padding: 2px 8px;
  border-radius: 999px;
  margin-bottom: 3px;
}
.guide-text {
  min-width: 0;
}
.guide-text p {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: #5a4118;
  line-height: 1.65;
}
.step-heading {
  margin: 0 0 6px;
  font-size: clamp(18px, 3.8vw, 22px);
  color: var(--brand);
}
.step-desc {
  margin: 0 0 14px;
  font-size: 14px;
  line-height: 1.85;
  color: var(--mm-ink-soft);
  font-weight: 500;
}

.stage {
  background: linear-gradient(180deg, #fafaf4, #f2f0e6);
  border: 2px solid var(--line);
  border-radius: 18px;
  padding: 14px 10px;
  min-height: 210px;
  position: relative;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}
.spotlight {
  animation: mmSpotlightPulse 1.5s ease-in-out infinite;
  border-color: var(--gold) !important;
}
.look-arrow {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: var(--gold);
  color: #4a2d00;
  font-size: 11.5px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
}

.ld-title {
  font-size: 13px;
  font-weight: 800;
  color: var(--brand);
}

.live-stats {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-bottom: 12px;
}
.stat-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 13px;
  background: #fff;
  border: 2px solid var(--line);
  font-size: 12px;
  font-weight: 700;
}
.stat-chip b {
  font-family: var(--font-num);
  font-size: 19px;
}

.pile-box {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 6px;
  padding: 12px;
  border-radius: 16px;
  background: var(--dividend-soft);
  border: 2px dashed #82bceb;
  min-height: 76px;
  direction: ltr;
}
.token {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: radial-gradient(circle at 32% 30%, #7cc3ff, #216ca8 72%);
  display: inline-grid;
  place-items: center;
}
.token.sm {
  width: 13px;
  height: 13px;
}
.token.xs {
  width: 10px;
  height: 10px;
}
.token.green {
  background: radial-gradient(circle at 32% 30%, #6ae2ad, #1d8a5b 72%);
}
.token.gold {
  background: radial-gradient(circle at 32% 30%, #ffe484, #d67d12 75%);
}
.token.pop-in {
  animation: popIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

.baskets-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  direction: ltr;
  margin-top: 8px;
}
.basket {
  background: #fff;
  border: 2px solid #cfd8cf;
  border-radius: 15px;
  padding: 8px;
  min-width: 82px;
  max-width: 136px;
  box-shadow: 0 3px 0 #d9dfd7;
}
.basket.compact {
  min-width: 68px;
  max-width: 104px;
  padding: 6px;
}
.basket.empty {
  background: #f7f8f5;
  border-style: dashed;
  opacity: 0.68;
}
.basket.filled {
  background: var(--quotient-soft);
  border-color: var(--mm-quo-border);
}
.basket.extra-filled {
  background: #e6faf2;
  border-color: #26a575;
}
.basket.just-filled {
  animation: basketBounce 0.42s ease;
}
.basket-head {
  display: flex;
  justify-content: space-between;
  font-family: var(--font-num);
  font-size: 12px;
  font-weight: 700;
  color: var(--brand);
  margin-bottom: 5px;
}
.basket-head .cnt {
  background: #fff;
  border-radius: 999px;
  padding: 1px 6px;
  font-size: 11px;
  color: var(--divisor);
}
.basket-dots {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px;
  min-height: 18px;
}
.slot-empty {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  border: 1.5px dashed #b2bfb4;
  background: #fff;
}
.chunk-divider {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 4px 0;
  font-size: 12px;
  font-weight: 700;
  color: var(--quotient);
  direction: rtl;
}
.chunk-divider::before,
.chunk-divider::after {
  content: "";
  flex: 1;
  height: 2px;
  background: #b9dfc9;
}
.leftover-tray {
  margin-top: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 9px 14px;
  border-radius: 16px;
  background: var(--rem-soft);
  border: 2px dashed var(--mm-rem-border);
  color: #8e5305;
  font-size: 13px;
  font-weight: 700;
  max-width: 100%;
}
.exact-badge {
  margin-top: 12px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 16px;
  border-radius: 999px;
  background: var(--quotient-soft);
  border: 2px solid var(--mm-quo-border);
  color: #176542;
  font-size: 13px;
  font-weight: 700;
}

.compare-wrap {
  direction: ltr;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.compare-row {
  background: #fff;
  border: 2px solid var(--line);
  border-radius: 16px;
  padding: 12px 13px;
}
.compare-row.good {
  border-color: var(--mm-quo-border);
  background: #f4fcf8;
}
.compare-row.bad {
  border-color: var(--mm-over-border);
  background: #fff6f4;
}
.compare-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}
.compare-eq {
  font-family: var(--font-num);
  font-size: clamp(17px, 4vw, 20px);
  font-weight: 700;
}
.status-pill {
  font-size: 12px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 999px;
  direction: rtl;
}
.status-pill.ok {
  background: var(--quotient-soft);
  color: #146842;
}
.status-pill.no {
  background: var(--over-soft);
  color: #a52c1f;
}
.bar-track {
  position: relative;
  height: 34px;
  border-radius: 11px;
  background: #eceae1;
}
.bar-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 10px;
  font-family: var(--font-num);
  font-size: 14.5px;
  font-weight: 700;
  color: #fff;
  transform-origin: left center;
  animation: growBar 0.7s ease both;
}
.bar-fill.green {
  background: linear-gradient(90deg, #2da171, #1a7850);
}
.bar-fill.red {
  background: linear-gradient(90deg, #e06958, #c43b2d);
}
.wall-line {
  position: absolute;
  top: -8px;
  bottom: -8px;
  width: 3px;
  background: repeating-linear-gradient(
    to bottom,
    var(--dividend) 0 6px,
    transparent 6px 10px
  );
}
.wall-flag {
  position: absolute;
  top: -21px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--dividend);
  color: #fff;
  font-family: var(--font-num);
  font-size: 11px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 6px;
}

.nl-wrap {
  width: 100%;
  overflow-x: auto;
}
.nl-svg {
  width: 100%;
  min-width: 300px;
  height: auto;
  display: block;
}
.nl-arc {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: drawDash 0.55s ease forwards;
}

.split-stage {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
}
.sub-card {
  background: #fff;
  border: 2px solid var(--line);
  border-radius: 18px;
  padding: 14px;
  text-align: center;
}
.sub-eq {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
  direction: ltr;
  font-family: var(--font-num);
  font-size: clamp(22px, 5vw, 32px);
  font-weight: 700;
  margin-bottom: 10px;
}
.split-bar {
  height: 36px;
  border-radius: 12px;
  background: #eceae1;
  display: flex;
  overflow: hidden;
  direction: ltr;
}
.split-used {
  background: linear-gradient(90deg, #2da171, #1d8a5b);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-num);
  font-weight: 700;
  font-size: 14px;
}
.split-rem {
  background: linear-gradient(90deg, #f5c249, #d67d12);
  color: #4f2e00;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-num);
  font-weight: 700;
  font-size: 14px;
  min-width: 28px;
}

.verify-eq {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  direction: ltr;
  padding: 12px 8px;
}
.verify-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  border: 2px solid var(--line);
  border-radius: 15px;
  padding: 8px 12px;
  min-width: 56px;
  font-family: var(--font-num);
  font-size: clamp(24px, 6vw, 36px);
  font-weight: 700;
  animation: popIn 0.4s ease both;
}
.verify-tile small {
  font-family: var(--font-ar);
  font-size: 10.5px;
  font-weight: 700;
  margin-top: 3px;
}
.verify-op {
  font-family: var(--font-num);
  font-size: 24px;
  font-weight: 700;
  color: #8e7953;
}
.array-grid {
  display: inline-flex;
  flex-direction: column;
  gap: 4px;
  background: #fff;
  border: 2px solid var(--mm-quo-border);
  border-radius: 16px;
  padding: 10px;
  margin-top: 10px;
  direction: ltr;
  max-width: 100%;
  overflow-x: auto;
}
.array-row {
  display: flex;
  gap: 4px;
  align-items: center;
}
.array-idx {
  font-family: var(--font-num);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--muted);
  width: 18px;
  text-align: right;
}

/* Wrapping touch-safe Step Actions */
.step-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 14px;
  align-items: center;
}
.step-actions #prevBtn,
.step-actions #replayBtn {
  flex: 1 1 98px;
}
.step-actions #nextBtn {
  flex: 2 1 160px;
}

/* Game, Lab, Quiz & Rules (Mobile-First Base: 1 column) */
.game-toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}
.game-themes {
  display: flex;
  gap: 6px;
}
.theme-chip {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: var(--soft);
  border: 2px solid var(--line);
  font-size: 19px;
  display: grid;
  place-items: center;
}
.theme-chip.active {
  background: var(--rem-soft);
  border-color: var(--gold);
}
.game-zone {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  margin-top: 12px;
}
.game-box {
  background: var(--mm-surface-muted);
  border: 2px solid var(--line);
  border-radius: 18px;
  padding: 12px;
  min-height: 140px;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.game-box-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 9px;
}
.game-box-head .badge {
  font-family: var(--font-num);
  font-size: 16px;
  padding: 2px 10px;
  border-radius: 999px;
}
.pile-items {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  flex: 1;
  padding: 6px;
  direction: ltr;
}
.pile-items.rem-mode {
  background: var(--rem-soft);
  border: 2px dashed var(--mm-rem-border);
  border-radius: 14px;
}
.game-item {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
}
.game-item svg {
  width: 26px;
  height: 26px;
}
.game-baskets {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 7px;
  direction: ltr;
}
.g-basket {
  background: var(--quotient-soft);
  border: 2px solid var(--mm-quo-border);
  border-radius: 14px;
  padding: 5px 6px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 2px;
  min-width: 62px;
  max-width: 110px;
}
.g-basket .num-tag {
  width: 100%;
  text-align: center;
  font-family: var(--font-num);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--brand);
}
.g-basket svg {
  width: 18px;
  height: 18px;
}
.game-action-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 9px;
  margin-top: 14px;
}
.game-action-bar #gamePackBtn {
  flex: 1 1 200px;
}
.game-result {
  margin-top: 12px;
  background: linear-gradient(135deg, #e4f6ed, #fff7e0);
  border: 2px solid var(--mm-quo-border);
  border-radius: 18px;
  padding: 14px;
  text-align: center;
}

.lab-inputs {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}
.stepper-box {
  background: var(--mm-surface-muted);
  border: 2px solid var(--line);
  border-radius: 18px;
  padding: 12px;
  text-align: center;
}
.stepper-box label {
  display: block;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 8px;
}
.num-ctrl {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  direction: ltr;
}
.step-pm {
  width: 48px;
  height: 48px;
  flex: 0 0 48px;
  border-radius: 13px;
  background: #fff;
  border: 2px solid var(--line);
  box-shadow: 0 3px 0 var(--line);
  font-family: var(--font-num);
  font-size: 24px;
  font-weight: 700;
  color: var(--brand);
}
.num-ctrl input {
  width: 100%;
  max-width: 118px;
  height: 48px;
  border: 2px solid var(--line);
  border-radius: 13px;
  background: #fff;
  font-family: var(--font-num);
  font-size: 24px;
  font-weight: 700;
  text-align: center;
  direction: ltr;
}
.preset-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 7px;
  margin-top: 11px;
}
.preset-chip {
  min-height: 44px;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--soft);
  border: 1.5px solid var(--line);
  font-family: var(--font-num);
  font-size: 14.5px;
  font-weight: 700;
  direction: ltr;
}
.lab-result-head {
  margin-top: 14px;
  background: linear-gradient(180deg, #f2faf5, #ecf6f0);
  border: 2px solid var(--mm-brand-border);
  border-radius: 18px;
  padding: 14px;
  text-align: center;
}
.lab-eq {
  font-family: var(--font-num);
  font-size: clamp(26px, 7vw, 40px);
  font-weight: 700;
  direction: ltr;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.lab-proof {
  margin-top: 6px;
  font-size: 13px;
  font-weight: 600;
  color: var(--mm-ink-soft);
}
.lab-warn {
  margin-top: 8px;
  background: var(--over-soft);
  color: #a02f22;
  border: 2px solid var(--mm-over-border);
  padding: 8px 12px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 700;
  display: none;
}
.view-tabs {
  display: flex;
  justify-content: center;
  gap: 7px;
  margin-top: 12px;
  flex-wrap: wrap;
}
.vtab {
  min-height: 44px;
  padding: 7px 14px;
  border-radius: 12px;
  background: #fff;
  border: 2px solid var(--line);
  font-size: 13px;
  font-weight: 700;
  color: var(--muted);
}
.vtab.active {
  background: var(--brand);
  border-color: var(--brand);
  color: #fff;
}
.lab-visual {
  margin-top: 12px;
  background: var(--mm-surface-muted);
  border: 2px solid var(--line);
  border-radius: 18px;
  padding: 12px;
  min-height: 110px;
  text-align: center;
  overflow-x: auto;
}

.quiz-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 12px;
}
.q-dots {
  display: flex;
  gap: 6px;
}
.q-dot {
  width: 24px;
  height: 10px;
  border-radius: 999px;
  background: #e8e2d3;
}
.q-dot.cur {
  background: var(--gold);
  width: 34px;
}
.q-dot.ok {
  background: var(--quotient);
}
.q-dot.no {
  background: var(--over);
}
.streak-pill {
  font-size: 12px;
  font-weight: 700;
  padding: 5px 12px;
  border-radius: 999px;
  background: #fff0df;
  color: #b84f0d;
  border: 1.5px solid #f7c391;
}
.quiz-q-card {
  background: linear-gradient(180deg, #fdfbf6, #f4f0e4);
  border: 2px solid var(--line);
  border-radius: 20px;
  padding: 16px 12px;
  text-align: center;
}
.quiz-prompt {
  font-size: clamp(16px, 3.8vw, 20px);
  font-weight: 700;
  margin: 0 0 10px;
}
.quiz-big-eq {
  font-family: var(--font-num);
  font-size: clamp(28px, 7.5vw, 44px);
  font-weight: 700;
  direction: ltr;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}
.q-blank {
  display: inline-grid;
  place-items: center;
  min-width: 58px;
  height: 54px;
  padding: 0 12px;
  border-radius: 15px;
  border: 3px dashed var(--gold);
  background: #fff9e6;
  color: #9b6209;
}
.quiz-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 14px;
}
.opt-btn {
  min-height: 56px;
  border-radius: 16px;
  background: #fff;
  border: 2px solid var(--line);
  box-shadow: 0 4px 0 var(--line);
  font-family: var(--font-num);
  font-size: 24px;
  font-weight: 700;
}
.opt-btn.correct {
  background: var(--quotient-soft);
  border-color: var(--quotient);
  color: var(--quotient);
}
.opt-btn.wrong {
  background: var(--over-soft);
  border-color: var(--over);
  color: var(--over);
}
.pad-wrap {
  max-width: 290px;
  margin: 14px auto 0;
  direction: ltr;
}
.pad-screen {
  height: 54px;
  border-radius: 15px;
  background: #fff;
  border: 2px solid var(--brand);
  font-family: var(--font-num);
  font-size: 30px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
}
.pad-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.pad-key {
  min-height: 52px;
  border-radius: 13px;
  background: #fff;
  border: 2px solid var(--line);
  box-shadow: 0 3px 0 var(--line);
  font-family: var(--font-num);
  font-size: 21px;
  font-weight: 700;
}
.pad-key.enter {
  background: var(--brand);
  border-color: var(--brand);
  color: #fff;
  font-family: var(--font-ar);
  font-size: 14px;
}
.pad-key.del {
  background: var(--over-soft);
  border-color: var(--mm-over-border);
  color: var(--over);
}
.quiz-fb {
  margin-top: 12px;
  border-radius: 16px;
  padding: 13px;
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.75;
  text-align: center;
}
.quiz-fb.ok {
  background: var(--quotient-soft);
  color: #145f3e;
  border: 2px solid var(--mm-quo-border);
}
.quiz-fb.no {
  background: var(--over-soft);
  color: #8e2a1f;
  border: 2px solid var(--mm-over-border);
}
.quiz-mini-vis {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 5px;
  direction: ltr;
}

.rules-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}
.rule-card {
  background: #fff;
  border: 2px solid var(--line);
  border-radius: 20px;
  padding: 16px;
  box-shadow: var(--mm-shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.rule-num {
  display: inline-grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 10px;
  background: var(--brand);
  color: #fff;
  font-family: var(--font-num);
  font-weight: 700;
}
.rule-card h3 {
  margin: 0;
  font-size: 16px;
  color: var(--brand);
}
.rule-card p {
  margin: 0;
  font-size: 13px;
  line-height: 1.75;
  color: var(--muted);
}
.rule-demo {
  background: var(--soft);
  border-radius: 13px;
  padding: 9px 10px;
  text-align: center;
  font-family: var(--font-num);
  font-size: 19px;
  font-weight: 700;
  direction: ltr;
}

/* Missing animation helpers referenced in lesson.js */
.pop {
  animation: popIn 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.bounce {
  animation: basketBounce 0.42s ease;
}
.shake-it {
  animation: gentleShake 0.4s ease 0.62s both;
}
.pulse-next {
  animation: nextGlow 1.6s ease-in-out infinite;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes popIn {
  0% {
    opacity: 0;
    transform: scale(0.65);
  }
  70% {
    opacity: 1;
    transform: scale(1.06);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}
@keyframes basketBounce {
  0% {
    transform: scale(0.9);
  }
  50% {
    transform: scale(1.06);
  }
  100% {
    transform: scale(1);
  }
}
@keyframes floatSlow {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-6px);
  }
}
@keyframes growBar {
  0% {
    transform: scaleX(0);
  }
  100% {
    transform: scaleX(1);
  }
}
@keyframes drawDash {
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes gentleShake {
  0%,
  100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-4px);
  }
  75% {
    transform: translateX(4px);
  }
}
@keyframes nextGlow {
  0%,
  100% {
    box-shadow:
      0 4px 0 var(--mm-brand-dark),
      0 0 0 0 rgba(42, 145, 102, 0.4);
  }
  50% {
    box-shadow:
      0 4px 0 var(--mm-brand-dark),
      0 0 0 7px rgba(42, 145, 102, 0.16);
  }
}

/* Progressive Enhancement: Larger Phones & Tablets */
@media (min-width: 560px) {
  main {
    padding: 18px 18px 32px;
  }
  .lab-inputs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .step-actions {
    flex-wrap: nowrap;
  }
  .game-action-bar #gamePackBtn {
    flex: 0 1 auto;
  }
}

/* Progressive Enhancement: Desktop */
@media (min-width: 780px) {
  .hero {
    grid-template-columns: 1.28fr 0.92fr;
    text-align: right;
    padding: 26px 24px;
  }
  .hero-cta-row,
  .hero .mm-legend {
    justify-content: flex-start;
  }
  .game-zone,
  .rules-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
```

#### `public/lessons/division/assets/lesson.js` _(modified — unified `MerselPWA` & `MerselProgress`, removes duplicate Blob manifest, fixes `mm-btn` quiz classes, preserves all features & click-driven steps)_

```javascript
(() => {
  "use strict";

  /* ===================== Helpers & Unified Platform Storage ===================== */
  const $ = (id) => document.getElementById(id);
  const REDUCED =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(k, fallback) {
      try {
        const v = localStorage.getItem("mersel_div_" + k);
        return v === null ? fallback : JSON.parse(v);
      } catch {
        return fallback;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem("mersel_div_" + k, JSON.stringify(v));
      } catch {}
    },
  };

  /* ===================== Web Audio Sound Effects ===================== */
  let soundOn = store.get("sound", true);
  let audioCtx = null;

  function ensureAudio() {
    if (!soundOn) return null;
    try {
      if (!audioCtx)
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    } catch {
      return null;
    }
  }
  function tone(
    freq,
    dur = 0.09,
    type = "sine",
    vol = 0.08,
    delay = 0,
    freqEnd = null,
  ) {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch {}
  }
  const sfx = {
    pop() {
      tone(520, 0.075, "triangle", 0.07, 0, 680);
    },
    hop(i = 0) {
      const scale = [392, 440, 494, 523, 587, 659, 698, 784, 880, 988];
      tone(
        scale[i % scale.length],
        0.1,
        "triangle",
        0.065,
        0,
        scale[i % scale.length] * 1.12,
      );
    },
    bonk() {
      tone(190, 0.18, "sawtooth", 0.055, 0, 110);
    },
    chime() {
      tone(523, 0.14, "sine", 0.08, 0);
      tone(659, 0.14, "sine", 0.08, 0.08);
      tone(784, 0.22, "sine", 0.09, 0.16);
    },
    fanfare() {
      [523, 659, 784, 1047].forEach((f, i) =>
        tone(f, 0.22, "triangle", 0.085, i * 0.09),
      );
    },
  };
  function updateSoundBtn() {
    $("soundToggle").textContent = soundOn ? "🔊" : "🔇";
  }
  updateSoundBtn();
  $("soundToggle").addEventListener("click", () => {
    soundOn = !soundOn;
    store.set("sound", soundOn);
    updateSoundBtn();
    if (soundOn) sfx.pop();
  });

  // Optional pop feedback when tapping unified install button (modal & SW live in mersel-pwa.js)
  $("installBtn")?.addEventListener("click", () => sfx.pop());

  /* ===================== Stars, Unified Progress & Confetti ===================== */
  function getSharedStars() {
    return window.MerselProgress
      ? window.MerselProgress.get().stars
      : store.get("stars", 0);
  }
  function getSharedDoneLessons() {
    return window.MerselProgress
      ? window.MerselProgress.getTopicLessons("division")
      : store.get("doneLessons", []);
  }

  let stars = getSharedStars();
  let doneLessons = getSharedDoneLessons();
  $("starCount").textContent = stars;

  function syncStarUI(newTotal) {
    stars = newTotal;
    $("starCount").textContent = stars;
    const pill = $("starPill");
    pill.classList.remove("bump");
    void pill.offsetWidth;
    pill.classList.add("bump");
  }

  function addStars(n = 1) {
    if (window.MerselProgress) {
      const state = window.MerselProgress.addStars(n, "division-lesson");
      syncStarUI(state.stars);
    } else {
      stars += n;
      store.set("stars", stars);
      syncStarUI(stars);
    }
  }

  function markExampleComplete(exId) {
    if (window.MerselProgress) {
      const { state, isNew } = window.MerselProgress.markLessonComplete(
        "division",
        exId,
        "division-lesson",
      );
      doneLessons = window.MerselProgress.getTopicLessons("division");
      if (isNew) syncStarUI(state.stars);
    } else if (!doneLessons.includes(exId)) {
      doneLessons.push(exId);
      store.set("doneLessons", doneLessons);
      addStars(1);
    }
  }

  window.MerselProgress?.setRecentModule?.("division-lesson");

  const confettiCanvas = $("confettiCanvas");
  const cCtx = confettiCanvas.getContext("2d");
  let particles = [];
  let confettiRaf = null;

  function launchConfetti(count = 42) {
    if (REDUCED) return;
    const w = (confettiCanvas.width = window.innerWidth);
    const h = (confettiCanvas.height = window.innerHeight);
    const colors = [
      "#26a36e",
      "#f4b93b",
      "#216ca8",
      "#6d4aa6",
      "#ef6c57",
      "#ffffff",
    ];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: w * (0.25 + Math.random() * 0.5),
        y: h * 0.35 + Math.random() * 40,
        vx: (Math.random() - 0.5) * 11,
        vy: -6 - Math.random() * 8,
        size: 6 + Math.random() * 7,
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 12,
        color: colors[i % colors.length],
        life: 65 + Math.random() * 40,
        shape: Math.random() > 0.45 ? "rect" : "circle",
      });
    }
    if (!confettiRaf) tickConfetti();
  }
  function tickConfetti() {
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    particles = particles.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.32;
      p.rot += p.vrot;
      p.life--;
      cCtx.save();
      cCtx.translate(p.x, p.y);
      cCtx.rotate((p.rot * Math.PI) / 180);
      cCtx.globalAlpha = Math.max(0, Math.min(1, p.life / 30));
      cCtx.fillStyle = p.color;
      if (p.shape === "circle") {
        cCtx.beginPath();
        cCtx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        cCtx.fill();
      } else {
        cCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      }
      cCtx.restore();
      return p.life > 0;
    });
    if (particles.length) confettiRaf = requestAnimationFrame(tickConfetti);
    else {
      confettiRaf = null;
      cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  /* ===================== Mascot SVG ("مرسال") ===================== */
  function mascotSVG(mood = "happy") {
    let eyes = `
    <circle cx="22" cy="28" r="3.6" fill="#18382b"/>
    <circle cx="34" cy="28" r="3.6" fill="#18382b"/>
    <circle cx="23.2" cy="26.8" r="1.3" fill="#fff"/>
    <circle cx="35.2" cy="26.8" r="1.3" fill="#fff"/>`;
    let mouth = `<path d="M23 36 Q28 41 33 36" fill="none" stroke="#18382b" stroke-width="2.6" stroke-linecap="round"/>`;
    let brow = "";
    let spark = "";
    if (mood === "thinking") {
      eyes = `
      <circle cx="22" cy="27" r="3.5" fill="#18382b"/>
      <circle cx="34" cy="27" r="3.5" fill="#18382b"/>
      <circle cx="23.5" cy="25.8" r="1.2" fill="#fff"/>
      <circle cx="35.5" cy="25.8" r="1.2" fill="#fff"/>`;
      brow = `<path d="M18 21 L25 22" stroke="#18382b" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M31 20 Q34.5 18 38 20" fill="none" stroke="#18382b" stroke-width="2.2" stroke-linecap="round"/>`;
      mouth = `<path d="M24 37 Q28 35 32 37" fill="none" stroke="#18382b" stroke-width="2.5" stroke-linecap="round"/>`;
    } else if (mood === "oops") {
      eyes = `
      <circle cx="22" cy="28" r="4" fill="#18382b"/>
      <circle cx="34" cy="28" r="4" fill="#18382b"/>
      <circle cx="23.2" cy="26.5" r="1.4" fill="#fff"/>
      <circle cx="35.2" cy="26.5" r="1.4" fill="#fff"/>`;
      mouth = `<ellipse cx="28" cy="38" rx="4" ry="4.5" fill="#cf483a"/>`;
    } else if (mood === "wow") {
      mouth = `<path d="M21 35 Q28 45 35 35 Z" fill="#cf483a" stroke="#18382b" stroke-width="2"/>`;
      spark = `<text x="45" y="13" font-size="13">✨</text><text x="1" y="16" font-size="11">⭐</text>`;
    }
    return `<svg viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg">
    ${spark}
    <rect x="6" y="10" width="44" height="40" rx="18" fill="#2a8d64" stroke="#164b35" stroke-width="2.5"/>
    <rect x="11" y="15" width="34" height="30" rx="13" fill="#e9f8f0"/>
    <circle cx="17" cy="34" r="3.4" fill="#f5a593" opacity=".75"/>
    <circle cx="39" cy="34" r="3.4" fill="#f5a593" opacity=".75"/>
    <path d="M24 10 L28 3 L32 10" fill="#f4b93b" stroke="#b97b10" stroke-width="1.8" stroke-linejoin="round"/>
    ${brow}${eyes}${mouth}
  </svg>`;
  }

  /* ===================== Item Theme SVGs for Pack Game ===================== */
  const THEMES = [
    {
      id: "marble",
      icon: "🔵",
      svg: () =>
        `<svg viewBox="0 0 32 32"><defs><radialGradient id="mg" cx="35%" cy="30%"><stop offset="0%" stop-color="#8cd0ff"/><stop offset="70%" stop-color="#216ca8"/><stop offset="100%" stop-color="#13456e"/></radialGradient></defs><circle cx="16" cy="16" r="13" fill="url(#mg)"/><ellipse cx="12" cy="11" rx="4" ry="2.5" fill="#fff" opacity=".55" transform="rotate(-25 12 11)"/></svg>`,
    },
    {
      id: "apple",
      icon: "🍎",
      svg: () =>
        `<svg viewBox="0 0 32 32"><path d="M16 9 C16 5,20 3,22 4" fill="none" stroke="#6f4e28" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="19.5" cy="7.5" rx="4" ry="2.2" fill="#2c9c64" transform="rotate(-25 19.5 7.5)"/><path d="M16 10 C10 8,5 12,6 19 C7 26,12 29,16 27 C20 29,25 26,26 19 C27 12,22 8,16 10Z" fill="#e54f44"/><ellipse cx="11.5" cy="15" rx="2.3" ry="3.8" fill="#fff" opacity=".35" transform="rotate(15 11.5 15)"/></svg>`,
    },
    {
      id: "star",
      icon: "⭐",
      svg: () =>
        `<svg viewBox="0 0 32 32"><path d="M16 3 L19.8 11.2 L29 12.2 L22.2 18.4 L24.1 27.5 L16 22.9 L7.9 27.5 L9.8 18.4 L3 12.2 L12.2 11.2 Z" fill="#f4b93b" stroke="#c9860d" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    },
    {
      id: "cookie",
      icon: "🍪",
      svg: () =>
        `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#d99a52" stroke="#9e6529" stroke-width="1.8"/><circle cx="11" cy="12" r="2.2" fill="#5d3616"/><circle cx="20" cy="11" r="1.9" fill="#5d3616"/><circle cx="15" cy="19" r="2.3" fill="#5d3616"/><circle cx="21" cy="21" r="1.8" fill="#5d3616"/><circle cx="10" cy="21" r="1.6" fill="#5d3616"/></svg>`,
    },
  ];
  let gameThemeId = "apple";

  /* ===================== Lesson Data (6 Examples, 6 Click-Controlled Steps Each) ===================== */
  const EXAMPLES = [
    { id: "15-3", a: 15, b: 3, tag: "تمهيد" },
    { id: "54-6", a: 54, b: 6, tag: "" },
    { id: "73-8", a: 73, b: 8, tag: "باقٍ" },
    { id: "72-5", a: 72, b: 5, tag: "قفزة 10×" },
    { id: "82-6", a: 82, b: 6, tag: "قفزة 10×" },
    { id: "64-8", a: 64, b: 8, tag: "" },
  ];

  function buildSteps(a, b) {
    const q = Math.floor(a / b);
    const r = a % b;
    const used = q * b;
    const nextMul = (q + 1) * b;
    const overBy = nextMul - a;
    const hasTurbo = q > 10;
    const extraQ = q - 10;

    return [
      {
        title: "1. افهم السؤال",
        mood: "happy",
        text: `لدينا <b class="c-div num">${a}</b> شيئاً. نريد وضع <b class="c-dvs num">${b}</b> في كل مجموعة. كم مجموعة كاملة نستطيع صنعها؟`,
        look: `انظر إلى الكومة الزرقاء (${a}) وإلى السلة الفارغة التي تتسع لـ ${b} فقط.`,
        kind: "intro",
      },
      {
        title: "2. نعبّئ المجموعات",
        mood: "wow",
        text: hasTurbo
          ? `العدد كبير! نملأ أول <b class="num c-quo">10</b> مجموعات (${b * 10})، ثم نضيف <b class="num c-quo">${extraQ}</b> مجموعات أخرى (${extraQ * b}). المجموع <b class="num c-quo">${q}</b> مجموعات!`
          : `نوزّع الأشياء <b class="num c-dvs">${b}</b> في كل سلة. كلما امتلأت سلة، يقل عدد الكومة وتزداد المجموعات!`,
        look:
          r > 0
            ? `راقب العداد الأخضر وهو يصعد إلى ${q}، والباقي الذهبي (${r}) في الأسفل!`
            : `راقب الكومة وهي تنقص حتى 0! كل الأشياء دخلت في ${q} سلال.`,
        kind: "pack",
      },
      {
        title: "3. قفزات على خط الأعداد",
        mood: "happy",
        text: hasTurbo
          ? `بدلاً من العد البطيء: قفزة عملاقة <b class="num c-dvs">+${b * 10}</b> (أي 10 مجموعات!) ثم <b class="num c-quo">${extraQ}</b> قفزات صغيرة بـ <b class="num c-dvs">+${b}</b> لنصل إلى <b class="num c-quo">${used}</b>.`
          : `كل قفزة تساوي <b class="num c-dvs">+${b}</b>. عدد القفزات هو نفسه عدد المجموعات: <b class="num c-quo">${q}</b> قفزات!`,
        look:
          r > 0
            ? `انظر أين هبطت القفزة الأخيرة: عند ${used} قبل الجدار الأزرق (${a}) مباشرة!`
            : `رائع! القفزة الأخيرة هبطت بالضبط على الجدار الأزرق ${a}!`,
        kind: "numberline",
      },
      {
        title: "4. لماذا لا نختار مجموعة أخرى؟",
        mood: r > 0 ? "oops" : "thinking",
        text: `<b class="num">${b} × ${q} = ${used}</b> يناسب داخل <b class="num c-div">${a}</b>. أما <b class="num">${b} × ${q + 1} = ${nextMul}</b> فيتجاوز <b class="num c-div">${a}</b> بمقدار <b class="num c-over">${overBy}</b>!`,
        look: `قارن الشريط الأخضر (${used}) بالشريط الأحمر (${nextMul}) الذي يخرج بعد الخط المنقّط ${a}!`,
        kind: "compare",
      },
      {
        title: "5. الباقي وبيت القسمة",
        mood: r > 0 ? "thinking" : "wow",
        text:
          r > 0
            ? `استعملنا <b class="num c-quo">${used}</b> من أصل <b class="num c-div">${a}</b>. نطرح: <b class="num">${a} − ${used} = ${r}</b>. بقي <b class="num c-rem">${r}</b> وهو أصغر من <b class="num c-dvs">${b}</b>.`
            : `استعملنا <b class="num c-quo">${used}</b> بالضبط! نطرح: <b class="num">${a} − ${used} = 0</b>. إذن القسمة تامة ولا يوجد باقٍ!`,
        look: `انظر إلى الرقم الذهبي (${r}) في الشريط وفي أسفل بيت القسمة!`,
        kind: "remainder",
      },
      {
        title: "6. التحقق السحري بالضرب",
        mood: "wow",
        text:
          r > 0
            ? `نرجع إلى البداية: <b class="num">${b} × ${q} + ${r} = ${a}</b>! حلّك صحيح <span class="num">100%</span>!`
            : `نرجع إلى البداية: <b class="num">${b} × ${q} = ${a}</b>! حلّك صحيح <span class="num">100%</span>!`,
        look: `الألوان تحكي القصة: البنفسجي × الأخضر${r > 0 ? " + الذهبي" : ""} = الأزرق!`,
        kind: "verify",
      },
    ];
  }

  /* ===================== Step Animation Timer Manager ===================== */
  let animTimers = [];
  let animToken = 0;
  function clearAnimTimers() {
    animTimers.forEach((t) => clearTimeout(t));
    animTimers = [];
    animToken++;
  }
  function later(fn, ms, token) {
    const id = setTimeout(() => {
      if (token === animToken) fn();
    }, ms);
    animTimers.push(id);
  }

  /* ===================== State for Lesson ===================== */
  let curEx = EXAMPLES[0];
  let curStep = 0;
  let selectedEqPart = null;

  function renderTabs() {
    const wrap = $("exampleTabs");
    wrap.innerHTML = EXAMPLES.map((ex) => {
      const active = ex.id === curEx.id ? " active" : "";
      const done = doneLessons.includes(ex.id)
        ? `<span class="done-star">★</span>`
        : "";
      return `<button class="tab${active}" type="button" role="tab" data-id="${ex.id}" aria-selected="${ex.id === curEx.id}">${ex.a} ÷ ${ex.b}${done}</button>`;
    }).join("");
  }

  function renderEqStage() {
    const { a, b } = curEx;
    const q = Math.floor(a / b),
      r = a % b;
    const row = $("eqRow");
    row.innerHTML = `
    <button type="button" class="eq-part p-div${selectedEqPart === "div" ? " selected" : ""}" data-part="div">${a}<small>المقسوم</small></button>
    <span class="eq-op">÷</span>
    <button type="button" class="eq-part p-dvs${selectedEqPart === "dvs" ? " selected" : ""}" data-part="dvs">${b}<small>حجم المجموعة</small></button>
    <span class="eq-op">=</span>
    <button type="button" class="eq-part p-quo${selectedEqPart === "quo" ? " selected" : ""}" data-part="quo">${q}<small>المجموعات</small></button>
    ${r > 0 ? `<button type="button" class="eq-part p-rem${selectedEqPart === "rem" ? " selected" : ""}" data-part="rem">باقي ${r}<small>المتبقي</small></button>` : ""}
  `;
    const msgs = {
      div: `العدد الكبير <b class="c-div num">${a}</b>: هو كل الأشياء التي نملكها في البداية!`,
      dvs: `العدد <b class="c-dvs num">${b}</b>: نضع <b class="num">${b}</b> أشياء داخل كل مجموعة واحدة.`,
      quo: `الناتج <b class="c-quo num">${q}</b>: هذا هو عدد المجموعات الكاملة التي صنعناها.`,
      rem: `الباقي <b class="c-rem num">${r}</b>: بقي <b class="num">${r}</b> خارج السلال لأنه أصغر من <b class="num">${b}</b>.`,
    };
    const bubble = $("eqBubble");
    bubble.innerHTML = selectedEqPart
      ? `💡 ${msgs[selectedEqPart]}`
      : `👆 اضغط على أي عدد فوق لتفهم معناه!`;
    bubble.classList.remove("pop");
    void bubble.offsetWidth;
    bubble.classList.add("pop");
  }

  $("exampleTabs").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-id]");
    if (!btn) return;
    const ex = EXAMPLES.find((x) => x.id === btn.dataset.id);
    if (!ex) return;
    sfx.pop();
    curEx = ex;
    curStep = 0;
    selectedEqPart = null;
    renderTabs();
    renderEqStage();
    renderStep();
  });

  $("eqRow").addEventListener("click", (e) => {
    const p = e.target.closest(".eq-part");
    if (!p) return;
    sfx.pop();
    selectedEqPart = p.dataset.part;
    renderEqStage();
  });

  /* ===================== Shared Visual Builders ===================== */
  function buildNumberLineSVG(a, b, animate = true) {
    const q = Math.floor(a / b);
    const r = a % b;
    const used = q * b;
    if (a === 0 || b <= 0) {
      return `<div style="padding:18px;font-weight:700;color:var(--muted)">العدد <span class="num">0</span> — لا توجد قفزات!</div>`;
    }

    const hops = [];
    if (q === 0) {
      hops.push({ from: 0, to: b, label: `+${b}`, over: true, turbo: false });
    } else if (q <= 10) {
      for (let i = 1; i <= q; i++) {
        hops.push({
          from: (i - 1) * b,
          to: i * b,
          label: `+${b}`,
          turbo: false,
          idx: i,
        });
      }
    } else {
      const tens = Math.floor(q / 10);
      let pos = 0;
      if (tens >= 1) {
        const jump = tens * 10 * b;
        hops.push({
          from: 0,
          to: jump,
          label: `${tens * 10}× = +${jump}`,
          turbo: true,
        });
        pos = jump;
      }
      const remQ = q - tens * 10;
      for (let i = 1; i <= remQ; i++) {
        hops.push({ from: pos, to: pos + b, label: `+${b}`, turbo: false });
        pos += b;
      }
    }

    const maxVal = Math.max(
      a,
      used,
      q === 0 ? b : q * b + Math.max(b * 0.4, r),
    );
    const axisMax = Math.ceil(maxVal * 1.08);
    const W = 560,
      H = 205,
      L = 34,
      R = 30,
      baseY = 148;
    const toX = (v) => L + (v / axisMax) * (W - L - R);

    let arcs = "";
    let points = "";
    hops.forEach((h, i) => {
      const x1 = toX(h.from),
        x2 = toX(h.to);
      const span = Math.max(20, x2 - x1);
      const arcH = h.turbo ? 94 : Math.min(72, Math.max(36, span * 0.56));
      const midX = (x1 + x2) / 2;
      const ctrlY = baseY - arcH;
      const stroke = h.over ? "#cf483a" : h.turbo ? "#6d4aa6" : "#1d8a5b";
      const sw = h.turbo ? 4.2 : 3.4;
      const dashAttr = h.over ? `stroke-dasharray="7 6"` : "";
      const delay = animate && !REDUCED ? (i * 0.17).toFixed(2) : "0";
      const cls = animate && !REDUCED && !h.over ? "nl-arc" : "";
      const labelColor = h.over ? "#b42e20" : h.turbo ? "#5b3694" : "#156d47";
      const labelY = Math.max(22, baseY - arcH * 0.62 - 6);
      const lblText = h.turbo
        ? h.label
        : hops.length <= 7 || i === 0 || i === hops.length - 1 || i % 2 === 1
          ? h.label
          : "";
      arcs += `
      <path class="${cls}" pathLength="100" d="M ${x1} ${baseY} Q ${midX} ${ctrlY} ${x2} ${baseY}"
        fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${dashAttr}
        style="animation-delay:${delay}s"/>
      ${
        lblText
          ? `<text x="${midX}" y="${labelY}" text-anchor="middle" fill="${labelColor}" font-family="Fredoka,sans-serif" font-size="${h.turbo ? 15 : 13}" font-weight="700"
        ${animate && !REDUCED ? `opacity="0" style="animation:fadeIn .25s ${delay}s forwards"` : ""}>${lblText}</text>`
          : ""
      }
    `;
      const isLast = !h.over && i === hops.length - 1;
      const showNum =
        h.over || isLast || h.turbo || hops.length <= 6 || i % 2 === 1;
      const tickY =
        baseY + (i % 2 === 1 && hops.length > 6 && !isLast ? 34 : 22);
      points += `
      <circle cx="${x2}" cy="${baseY}" r="${isLast ? 8 : 5.5}" fill="${h.over ? "#cf483a" : isLast ? "#f4b93b" : "#1d8a5b"}" stroke="#fff" stroke-width="2"
        ${animate && !REDUCED ? `opacity="0" style="animation:fadeIn .2s ${(Number(delay) + 0.18).toFixed(2)}s forwards"` : ""}/>
      ${isLast ? `<circle cx="${x2}" cy="${baseY}" r="14" fill="none" stroke="#f4b93b" stroke-width="3" opacity=".75"/>` : ""}
      ${showNum ? `<text x="${x2}" y="${tickY}" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="${isLast ? 17 : 13.5}" font-weight="700" fill="${h.over ? "#b42e20" : isLast ? "#9e5c04" : "#284c3c"}">${h.to}</text>` : ""}
    `;
    });

    const wallX = toX(a);
    const gapBadge =
      r > 0 && q > 0
        ? `<line x1="${toX(used)}" y1="${baseY}" x2="${wallX}" y2="${baseY}" stroke="#d67d12" stroke-width="6" stroke-linecap="round"/>
       <rect x="${Math.min(W - 88, Math.max(8, (toX(used) + wallX) / 2 - 34))}" y="${baseY - 40}" width="68" height="22" rx="11" fill="#fff3db" stroke="#e4a836" stroke-width="2"/>
       <text x="${Math.min(W - 54, Math.max(42, (toX(used) + wallX) / 2))}" y="${baseY - 25}" text-anchor="middle" font-family="IBM Plex Sans Arabic,sans-serif" font-size="11.5" font-weight="700" fill="#8f5406">باقي ${r}</text>`
        : "";

    return `
  <div class="nl-wrap">
    <svg class="nl-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="خط الأعداد للقسمة ${a} على ${b}">
      <line x1="${L - 8}" y1="${baseY}" x2="${W - R + 8}" y2="${baseY}" stroke="#c9c2af" stroke-width="5" stroke-linecap="round"/>
      <line x1="${wallX}" y1="30" x2="${wallX}" y2="${baseY + 46}" stroke="#216ca8" stroke-width="3" stroke-dasharray="6 5"/>
      <rect x="${Math.max(6, Math.min(W - 56, wallX - 24))}" y="8" width="48" height="24" rx="12" fill="#216ca8"/>
      <text x="${Math.max(30, Math.min(W - 32, wallX))}" y="25" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="14" font-weight="700" fill="#fff">${a}</text>
      ${arcs}
      ${gapBadge}
      <circle cx="${L}" cy="${baseY}" r="6" fill="#284c3c"/>
      <text x="${L}" y="${baseY + 23}" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="14" font-weight="700" fill="#284c3c">0</text>
      ${points}
    </svg>
  </div>`;
  }

  function buildLongDivisionHTML(a, b, animate = false) {
    const animationAttribute = animate ? " data-enter='true'" : "";
    return `<division-artifact dividend="${a}" divisor="${b}" kicker="مختبر القسمة المطوّلة" show-multiples${animationAttribute}></division-artifact>`;
  }

  function buildGroupsHTML(a, b, limit = 16) {
    const q = Math.floor(a / b),
      r = a % b;
    const compact = q > 9 || b > 8;
    const showQ = Math.min(q, limit);
    let html = `<div class="baskets-grid">`;
    for (let i = 0; i < showQ; i++) {
      html += `<div class="basket filled${compact ? " compact" : ""}">
      <div class="basket-head"><span>#${i + 1}</span><span class="cnt">${b}</span></div>
      <div class="basket-dots">${Array.from({ length: b }, () => `<i class="token green ${compact ? "xs" : "sm"}"></i>`).join("")}</div>
    </div>`;
    }
    if (q > limit) {
      html += `<div class="basket filled compact" style="display:grid;place-items:center;font-weight:700;color:var(--quotient);font-size:13px"><span class="num">+${q - limit}</span>مجموعة</div>`;
    }
    html += `</div>`;
    if (r > 0) {
      html += `<div style="text-align:center"><div class="leftover-tray"><span>الباقي:</span>${Array.from({ length: Math.min(r, 24) }, () => `<i class="token gold sm"></i>`).join("")}${r > 24 ? `<span class="num">(${r})</span>` : ""}<b class="num c-rem">${r}</b></div></div>`;
    } else if (q > 0) {
      html += `<div style="text-align:center"><div class="exact-badge">✓ لا يوجد باقٍ! (الباقي <span class="num">0</span>)</div></div>`;
    }
    return html;
  }

  /* ===================== Render Current Step & Single-Step Animation ===================== */
  function renderStep() {
    clearAnimTimers();
    const token = animToken;
    const { a, b } = curEx;
    const q = Math.floor(a / b),
      r = a % b,
      used = q * b,
      nextMul = (q + 1) * b;
    const steps = buildSteps(a, b);
    const s = steps[curStep];

    $("stepDots").innerHTML = steps
      .map((_, idx) => {
        const cls = idx === curStep ? "active" : idx < curStep ? "done" : "";
        return `<button type="button" class="step-dot ${cls}" data-step="${idx}" aria-label="الخطوة ${idx + 1}" aria-selected="${idx === curStep}">${idx + 1}</button>`;
      })
      .join("");
    $("stepCounter").textContent = `${curStep + 1} / ${steps.length}`;
    $("progressFill").style.width = `${((curStep + 1) / steps.length) * 100}%`;

    const mascot = $("mascotWrap");
    mascot.innerHTML = mascotSVG(s.mood);
    mascot.classList.remove("bounce");
    void mascot.offsetWidth;
    mascot.classList.add("bounce");
    $("lookHereText").textContent = s.look;

    $("stepHeading").textContent = s.title;
    $("stepDesc").innerHTML = s.text;

    $("prevBtn").disabled = curStep === 0;
    const isLast = curStep === steps.length - 1;
    $("nextBtn").textContent = isLast ? "↻ أعد الدرس" : "التالي ←";
    $("nextBtn").classList.remove("pulse-next");

    const stage = $("stepStage");

    if (s.kind === "intro") {
      const showTokens = Math.min(a, 54);
      stage.innerHTML = `
      <div class="live-stats">
        <div class="stat-chip spotlight"><span>المجموع الكلي:</span><b class="c-div">${a}</b></div>
        <div class="stat-chip"><span>حجم كل سلة:</span><b class="c-dvs">${b}</b></div>
      </div>
      <div class="pile-box">
        ${Array.from({ length: showTokens }, (_, i) => `<i class="token sm${REDUCED ? "" : " pop-in"}" style="animation-delay:${Math.min(i * 12, 420)}ms"></i>`).join("")}
        ${a > showTokens ? `<span class="stat-chip" style="padding:3px 9px"><b class="c-div" style="font-size:15px">+${a - showTokens}</b></span>` : ""}
      </div>
      <div style="text-align:center;margin-top:12px">
        <div class="look-arrow" style="margin-bottom:6px">👇 كل سلة تتسع لـ ${b} فقط</div>
        <div style="display:flex;justify-content:center">
          <div class="basket empty spotlight" style="min-width:130px;max-width:180px">
            <div class="basket-head"><span>سلة فارغة</span><span class="cnt">${b}</span></div>
            <div class="basket-dots">${Array.from({ length: b }, () => `<i class="slot-empty"></i>`).join("")}</div>
          </div>
        </div>
      </div>`;
      later(() => $("nextBtn").classList.add("pulse-next"), 700, token);
    } else if (s.kind === "pack") {
      const compact = q > 9 || b > 8;
      const basketsHTML = Array.from({ length: q }, (_, i) => {
        const divider =
          q > 10 && i === 10
            ? `<div class="chunk-divider">أول <span class="num">10</span> مجموعات = <span class="num">${10 * b}</span> &nbsp;|&nbsp; نضيف <span class="num">${q - 10}</span> مجموعات إضافية</div>`
            : "";
        return `${divider}<div class="basket empty${compact ? " compact" : ""}" id="sb-${i}">
        <div class="basket-head"><span>#${i + 1}</span><span class="cnt">${b}</span></div>
        <div class="basket-dots" id="sbd-${i}">${Array.from({ length: b }, () => `<i class="slot-empty"></i>`).join("")}</div>
      </div>`;
      }).join("");
      stage.innerHTML = `
      <div class="live-stats">
        <div class="stat-chip" id="stRemChip"><span>المتبقي بالكومة:</span><b class="c-div" id="stRemVal">${a}</b></div>
        <div class="stat-chip spotlight" id="stGrpChip"><span>المجموعات الكاملة:</span><b class="c-quo" id="stGrpVal">0</b></div>
      </div>
      <div class="baskets-grid">${basketsHTML}</div>
      <div style="text-align:center" id="stEndArea"></div>`;

      const perMs = REDUCED
        ? 0
        : Math.min(200, Math.max(95, Math.floor(1700 / Math.max(q, 1))));
      let left = a;
      for (let i = 0; i < q; i++) {
        later(
          () => {
            const el = $(`sb-${i}`);
            const dots = $(`sbd-${i}`);
            if (!el || !dots) return;
            el.classList.remove("empty");
            el.classList.add(
              q > 10 && i >= 10 ? "extra-filled" : "filled",
              "just-filled",
            );
            dots.innerHTML = Array.from(
              { length: b },
              () => `<i class="token green ${compact ? "xs" : "sm"}"></i>`,
            ).join("");
            left -= b;
            const rv = $("stRemVal"),
              gv = $("stGrpVal");
            if (rv) rv.textContent = left;
            if (gv) gv.textContent = i + 1;
            const gc = $("stGrpChip");
            if (gc) {
              gc.classList.remove("pop");
              void gc.offsetWidth;
              gc.classList.add("pop");
            }
            if (!REDUCED) sfx.hop(i);
          },
          120 + i * perMs,
          token,
        );
      }
      later(
        () => {
          const end = $("stEndArea");
          if (!end) return;
          if (r > 0) {
            end.innerHTML = `<div class="leftover-tray spotlight"><span>👀 الباقي:</span>${Array.from({ length: r }, () => `<i class="token gold sm pop-in"></i>`).join("")}<b class="num c-rem">${r}</b><span>(لا تكفي لسلة!)</span></div>`;
            if (!REDUCED) sfx.bonk();
          } else {
            end.innerHTML = `<div class="exact-badge spotlight">✓ قسمة تامة! الباقي <span class="num">0</span></div>`;
            if (!REDUCED) sfx.chime();
          }
          $("nextBtn").classList.add("pulse-next");
        },
        180 + q * perMs,
        token,
      );
    } else if (s.kind === "numberline") {
      stage.innerHTML = `
      <div class="live-stats">
        <div class="stat-chip"><span>كل قفزة:</span><b class="c-dvs">+${b}</b></div>
        <div class="stat-chip spotlight"><span>وصلنا إلى:</span><b class="c-quo">${used}</b></div>
        <div class="stat-chip"><span>الجدار:</span><b class="c-div">${a}</b></div>
      </div>
      ${buildNumberLineSVG(a, b, true)}
      <div style="text-align:center;margin-top:8px;font-size:12.5px;font-weight:700;color:var(--muted)">
        ${q > 10 ? `🚀 استعملنا قفزة ذكية <span class="num c-dvs">10× = ${10 * b}</span> ثم <span class="num c-quo">${q - 10}</span> قفزات صغيرة!` : `قفزنا <span class="num c-quo">${q}</span> مرات بالضبط!`}
      </div>`;
      const hopCount = q <= 10 ? q : 1 + (q - 10);
      for (let i = 0; i < Math.min(hopCount, 10); i++) {
        later(
          () => {
            if (!REDUCED) sfx.hop(i);
          },
          i * 170,
          token,
        );
      }
      later(
        () => $("nextBtn").classList.add("pulse-next"),
        Math.max(700, hopCount * 170 + 200),
        token,
      );
    } else if (s.kind === "compare") {
      const maxW = Math.max(nextMul, a);
      const pctGood = (used / maxW) * 100;
      const pctBad = (nextMul / maxW) * 100;
      const pctWall = (a / maxW) * 100;
      stage.innerHTML = `
      <div style="text-align:center;margin-bottom:10px">
        <span class="look-arrow">👇 الخط الأزرق المنقّط = الحد الأقصى (${a})</span>
      </div>
      <div class="compare-wrap">
        <div class="compare-row good spotlight">
          <div class="compare-meta">
            <span class="compare-eq"><span class="c-dvs">${b}</span> × <span class="c-quo">${q}</span> = <span class="c-quo">${used}</span></span>
            <span class="status-pill ok">✓ يناسب!</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill green" style="width:${pctGood}%">${used}</div>
            <div class="wall-line" style="left:${pctWall}%"><span class="wall-flag">${a}</span></div>
          </div>
        </div>
        <div class="compare-row bad">
          <div class="compare-meta">
            <span class="compare-eq"><span class="c-dvs">${b}</span> × <span class="c-over">${q + 1}</span> = <span class="c-over">${nextMul}</span></span>
            <span class="status-pill no">✕ تجاوز بـ +${nextMul - a}</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill red${REDUCED ? "" : " shake-it"}" style="width:${pctBad}%">${nextMul}</div>
            <div class="wall-line" style="left:${pctWall}%"><span class="wall-flag">${a}</span></div>
          </div>
        </div>
      </div>`;
      later(
        () => {
          if (!REDUCED) sfx.bonk();
        },
        680,
        token,
      );
      later(() => $("nextBtn").classList.add("pulse-next"), 1150, token);
    } else if (s.kind === "remainder") {
      const usedPct = a > 0 ? Math.max(8, (used / a) * 100) : 0;
      const remPct = a > 0 && r > 0 ? Math.max(12, (r / a) * 100) : 0;
      stage.innerHTML = `
      <div class="split-stage">
        <div class="sub-card">
          <div class="ld-title" style="margin-bottom:8px">نطرح ما استعملناه</div>
          <div class="sub-eq">
            <span class="c-div">${a}</span>
            <span style="color:#8e7953">−</span>
            <span class="c-quo">${used}</span>
            <span style="color:#8e7953">=</span>
            <span class="${r > 0 ? "c-rem" : "c-quo"} spotlight" style="padding:2px 11px;border-radius:12px;background:${r > 0 ? "var(--rem-soft)" : "var(--quotient-soft)"}">${r}</span>
          </div>
          <div class="split-bar">
            <div class="split-used" style="width:${r > 0 ? Math.min(usedPct, 100 - remPct) : 100}%">${used}</div>
            ${r > 0 ? `<div class="split-rem" style="width:${remPct}%">${r}</div>` : ""}
          </div>
          <div style="margin-top:10px;font-size:12px;font-weight:700;color:${r > 0 ? "#8f5406" : "#156d47"}">
            ${r > 0 ? `الباقي <span class="num">${r}</span> أصغر من <span class="num">${b}</span> ✓` : `لم يبقَ أي شيء خارج السلال!`}
          </div>
        </div>
        ${buildLongDivisionHTML(a, b, true)}
      </div>`;
      later(
        () => {
          if (!REDUCED) sfx.pop();
        },
        450,
        token,
      );
      later(() => $("nextBtn").classList.add("pulse-next"), 1150, token);
    } else if (s.kind === "verify") {
      const showRows = Math.min(q, 10);
      const arrayRows = Array.from(
        { length: showRows },
        (_, i) => `
      <div class="array-row">
        <span class="array-idx">${i + 1}</span>
        ${Array.from({ length: Math.min(b, 10) }, () => `<i class="token green sm"></i>`).join("")}
      </div>`,
      ).join("");

      stage.innerHTML = `
      <div class="verify-eq spotlight" style="border-radius:20px;background:#fff;border:2.5px solid var(--gold)">
        <div class="verify-tile c-dvs" style="background:var(--divisor-soft);border-color:#d2bdf3;animation-delay:0s">${b}<small>حجم المجموعة</small></div>
        <span class="verify-op">×</span>
        <div class="verify-tile c-quo" style="background:var(--quotient-soft);border-color:#98dcba;animation-delay:.16s">${q}<small>المجموعات</small></div>
        ${
          r > 0
            ? `
          <span class="verify-op">+</span>
          <div class="verify-tile c-rem" style="background:var(--rem-soft);border-color:#f2cb73;animation-delay:.32s">${r}<small>الباقي</small></div>
        `
            : ""
        }
        <span class="verify-op">=</span>
        <div class="verify-tile c-div" style="background:var(--dividend-soft);border-color:#aad3f5;animation-delay:.48s">${a}<small>الأصل</small></div>
      </div>
      <div style="text-align:center;margin-top:8px">
        <div class="array-grid">
          ${arrayRows}
          ${q > showRows ? `<div style="font-size:11px;font-weight:700;color:var(--quotient);text-align:center">+ ${q - showRows} صفوف أخرى</div>` : ""}
        </div>
        ${r > 0 ? `<div style="margin-top:8px"><div class="leftover-tray" style="margin:0;padding:6px 12px">${Array.from({ length: r }, () => `<i class="token gold sm"></i>`).join("")}<span class="num">+ ${r}</span></div></div>` : ""}
      </div>`;

      if (!REDUCED) sfx.fanfare();
      launchConfetti(48);
      if (!doneLessons.includes(curEx.id)) {
        markExampleComplete(curEx.id);
        renderTabs();
      }
    }
  }

  $("stepDots").addEventListener("click", (e) => {
    const d = e.target.closest("button[data-step]");
    if (!d) return;
    sfx.pop();
    curStep = Number(d.dataset.step);
    renderStep();
  });
  $("prevBtn").addEventListener("click", () => {
    if (curStep > 0) {
      sfx.pop();
      curStep--;
      renderStep();
    }
  });
  $("replayBtn").addEventListener("click", () => {
    sfx.pop();
    renderStep();
  });
  $("nextBtn").addEventListener("click", () => {
    const total = buildSteps(curEx.a, curEx.b).length;
    sfx.pop();
    if (curStep >= total - 1) curStep = 0;
    else curStep++;
    renderStep();
  });
  $("startBtn").addEventListener("click", () => {
    sfx.pop();
    $("lesson").scrollIntoView({ behavior: "smooth" });
  });

  /* ===================== Hands-on Pack Game ===================== */
  const GAME_PRESETS = [
    [14, 3],
    [19, 4],
    [23, 5],
    [29, 6],
  ];
  let gA = 19,
    gB = 4,
    gRemaining = 19,
    gPacked = 0,
    gBusy = false,
    gAwarded = false;

  function currentThemeObj() {
    return THEMES.find((t) => t.id === gameThemeId) || THEMES[0];
  }

  function renderGameToolbar() {
    $("gamePresets").innerHTML = GAME_PRESETS.map(
      ([a, b]) =>
        `<button type="button" class="preset-chip" data-ga="${a}" data-gb="${b}" style="${a === gA && b === gB ? "background:var(--brand);color:#fff;border-color:var(--brand)" : ""}">${a} ÷ ${b}</button>`,
    ).join("");
    $("gameThemes").innerHTML = THEMES.map(
      (t) =>
        `<button type="button" class="theme-chip${t.id === gameThemeId ? " active" : ""}" data-tid="${t.id}" aria-label="تغيير الشكل">${t.icon}</button>`,
    ).join("");
  }

  function initGame(a = gA, b = gB) {
    gA = a;
    gB = b;
    gRemaining = a;
    gPacked = 0;
    gBusy = false;
    gAwarded = false;
    renderGameToolbar();
    renderGameState();
  }

  function renderGameState() {
    const q = Math.floor(gA / gB),
      r = gA % gB;
    const done = gRemaining < gB;
    const tSvg = currentThemeObj().svg();

    $("gameEq").innerHTML = `
    <span class="eq-part p-div" style="cursor:default;min-width:52px;font-size:28px">${gA}<small>الكل</small></span>
    <span class="eq-op" style="font-size:24px">÷</span>
    <span class="eq-part p-dvs" style="cursor:default;min-width:52px;font-size:28px">${gB}<small>في السلة</small></span>
    <span class="eq-op" style="font-size:24px">=</span>
    <span class="eq-part p-quo" style="cursor:default;min-width:52px;font-size:28px">${done ? q : "?"}<small>سلال</small></span>
    ${done && r > 0 ? `<span class="eq-part p-rem" style="cursor:default;font-size:20px">باقي ${r}<small>المتبقي</small></span>` : ""}
  `;

    $("gamePileCount").textContent = gRemaining;
    $("gameBasketCount").textContent = gPacked;

    const pile = $("gamePile");
    pile.classList.toggle("rem-mode", done && gRemaining > 0);
    pile.innerHTML =
      gRemaining > 0
        ? Array.from(
            { length: gRemaining },
            (_, i) => `<div class="game-item" id="gi-${i}">${tSvg}</div>`,
          ).join("")
        : `<div style="padding:18px;font-weight:700;color:var(--quotient);font-size:13px">فارغة تماماً! ✨</div>`;

    const baskets = $("gameBaskets");
    baskets.innerHTML =
      gPacked > 0
        ? Array.from(
            { length: gPacked },
            (_, bi) =>
              `<div class="g-basket"><span class="num-tag">#${bi + 1}</span>${Array.from({ length: gB }, () => tSvg).join("")}</div>`,
          ).join("")
        : `<div style="padding:18px;font-weight:600;color:var(--muted);font-size:12.5px">اضغط الزر بالأسفل لملء أول سلة!</div>`;

    const btn = $("gamePackBtn");
    if (done) {
      btn.disabled = true;
      btn.textContent =
        r > 0 ? `لا تكفي لسلة! (الباقي ${r})` : "اكتملت كل السلال! ✓";
      const res = $("gameResult");
      res.hidden = false;
      res.className = "game-result";
      res.innerHTML = `
      <div style="font-size:18px;font-weight:700;color:#155e3d">أحسنت يا بطل! ⭐</div>
      <div class="num" style="font-size:26px;font-weight:700;margin:6px 0">
        <span class="c-div">${gA}</span> ÷ <span class="c-dvs">${gB}</span> = <span class="c-quo">${q}</span>
        ${r > 0 ? `<span class="c-rem" style="font-size:19px"> (والباقي ${r})</span>` : ""}
      </div>
      <div class="num" style="font-size:15px;font-weight:700;color:#3c574a">
        <span class="c-dvs">${gB}</span> × <span class="c-quo">${q}</span>${r > 0 ? ` + <span class="c-rem">${r}</span>` : ""} = <span class="c-div">${gA}</span>
      </div>`;
      if (!gAwarded) {
        gAwarded = true;
        addStars(1);
        if (!REDUCED) sfx.fanfare();
        launchConfetti(38);
      }
    } else {
      btn.disabled = false;
      btn.textContent = `ضع ${gB} في سلة واحدة ←`;
      $("gameResult").hidden = true;
    }
  }

  function animateFlyPack() {
    if (gBusy || gRemaining < gB) return;
    gBusy = true;
    const pileItems = Array.from(
      $("gamePile").querySelectorAll(".game-item"),
    ).slice(-gB);
    const targetRect = $("gameBaskets").getBoundingClientRect();
    const layer = $("flyingLayer");
    const tSvg = currentThemeObj().svg();

    if (REDUCED || !pileItems.length) {
      gRemaining -= gB;
      gPacked++;
      gBusy = false;
      renderGameState();
      return;
    }

    sfx.hop(gPacked);
    const tx = targetRect.left + targetRect.width / 2;
    const ty = targetRect.top + Math.min(70, targetRect.height / 2);

    const anims = pileItems.map((el, idx) => {
      const r = el.getBoundingClientRect();
      const clone = document.createElement("div");
      clone.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;pointer-events:none;z-index:960;`;
      clone.innerHTML = tSvg;
      layer.appendChild(clone);
      el.style.opacity = "0";
      const dx = tx - (r.left + r.width / 2) + (idx - gB / 2) * 8;
      const dy = ty - (r.top + r.height / 2);
      const anim = clone.animate(
        [
          { transform: "translate(0,0) scale(1)", opacity: 1 },
          {
            transform: `translate(${dx * 0.5}px, ${dy * 0.4 - 46}px) scale(1.2)`,
            opacity: 1,
            offset: 0.5,
          },
          { transform: `translate(${dx}px, ${dy}px) scale(.75)`, opacity: 0.9 },
        ],
        {
          duration: 420,
          delay: idx * 45,
          easing: "cubic-bezier(.25,.9,.35,1)",
          fill: "forwards",
        },
      );
      return anim.finished.catch(() => {}).finally(() => clone.remove());
    });

    Promise.all(anims).finally(() => {
      gRemaining -= gB;
      gPacked++;
      gBusy = false;
      renderGameState();
    });
  }

  $("gamePackBtn").addEventListener("click", animateFlyPack);
  $("gameResetBtn").addEventListener("click", () => {
    sfx.pop();
    initGame(gA, gB);
  });
  $("gameNewBtn").addEventListener("click", () => {
    sfx.pop();
    const b = 2 + Math.floor(Math.random() * 6);
    const q = 2 + Math.floor(Math.random() * 5);
    const r = Math.floor(Math.random() * b);
    initGame(b * q + r, b);
  });
  $("gamePresets").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-ga]");
    if (!btn) return;
    sfx.pop();
    initGame(Number(btn.dataset.ga), Number(btn.dataset.gb));
  });
  $("gameThemes").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-tid]");
    if (!btn) return;
    sfx.pop();
    gameThemeId = btn.dataset.tid;
    renderGameToolbar();
    renderGameState();
  });

  /* ===================== Number Lab / Visual Calculator ===================== */
  const LAB_PRESETS = [
    [12, 4],
    [25, 5],
    [37, 6],
    [50, 7],
    [100, 9],
  ];
  let labView = "groups";

  $("labPresets").innerHTML = LAB_PRESETS.map(
    ([a, b]) =>
      `<button type="button" class="preset-chip" data-la="${a}" data-lb="${b}">${a} ÷ ${b}</button>`,
  ).join("");

  function renderLab() {
    let rawA = $("labA").value;
    let rawB = $("labB").value;
    let a =
      rawA === ""
        ? 0
        : Math.max(0, Math.min(999, Math.floor(Number(rawA) || 0)));
    let b = rawB === "" ? 1 : Math.floor(Number(rawB));
    const warn = $("labWarn");

    if (b <= 0 || Number.isNaN(b)) {
      warn.style.display = "block";
      warn.textContent = "لا يمكن القسمة على 0! اختر عدداً من 1 إلى 99.";
      $("labEq").innerHTML =
        `<span class="c-div">${a}</span> ÷ <span class="c-over">0</span> = <span class="c-over">?</span>`;
      $("labProof").textContent = "لأننا لا نستطيع صنع مجموعات فارغة!";
      $("labVisual").innerHTML = "";
      return;
    }
    warn.style.display = "none";
    b = Math.min(99, b);
    const q = Math.floor(a / b),
      r = a % b;

    $("labEq").innerHTML = `
    <span class="c-div">${a}</span>
    <span style="color:#8e7953">÷</span>
    <span class="c-dvs">${b}</span>
    <span style="color:#8e7953">=</span>
    <span class="c-quo">${q}</span>
    ${
      r > 0
        ? `<span class="status-pill" style="background:var(--rem-soft);color:#9f5a08;font-size:15px">الباقي <span class="num">${r}</span></span>`
        : `<span class="status-pill ok" style="font-size:14px">تامة ✓</span>`
    }
  `;
    $("labProof").innerHTML =
      `<span class="num"><b class="c-dvs">${b}</b> × <b class="c-quo">${q}</b>${r > 0 ? ` + <b class="c-rem">${r}</b>` : ""} = <b class="c-div">${a}</b></span>`;

    const vis = $("labVisual");
    if (labView === "groups") {
      if (a === 0) {
        vis.innerHTML = `<div style="padding:14px;font-weight:700;color:var(--muted)">0 أشياء ← 0 مجموعات!</div>`;
      } else if (b > 24) {
        vis.innerHTML = `<div style="padding:14px;font-weight:700;color:#3d5649">كل مجموعة فيها <span class="num c-dvs">${b}</span> عنصراً — نحصل على <span class="num c-quo">${q}</span> مجموعة${r > 0 ? ` ويتبقى <span class="num c-rem">${r}</span>` : ""}. (جرّب «خط الأعداد» أو «القسمة المطوّلة»!)</div>`;
      } else {
        vis.innerHTML = buildGroupsHTML(a, b, 18);
      }
    } else if (labView === "line") {
      vis.innerHTML = buildNumberLineSVG(a, b, false);
    } else {
      vis.innerHTML = `<div style="max-width:690px;margin:auto">${buildLongDivisionHTML(a, b, false)}</div>`;
    }
  }

  $("labA").addEventListener("input", renderLab);
  $("labB").addEventListener("input", renderLab);
  $("labAMinus").addEventListener("click", () => {
    sfx.pop();
    $("labA").value = Math.max(0, (Number($("labA").value) || 0) - 1);
    renderLab();
  });
  $("labAPlus").addEventListener("click", () => {
    sfx.pop();
    $("labA").value = Math.min(999, (Number($("labA").value) || 0) + 1);
    renderLab();
  });
  $("labBMinus").addEventListener("click", () => {
    sfx.pop();
    $("labB").value = Math.max(1, (Number($("labB").value) || 1) - 1);
    renderLab();
  });
  $("labBPlus").addEventListener("click", () => {
    sfx.pop();
    $("labB").value = Math.min(99, (Number($("labB").value) || 1) + 1);
    renderLab();
  });
  $("labPresets").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-la]");
    if (!btn) return;
    sfx.pop();
    $("labA").value = btn.dataset.la;
    $("labB").value = btn.dataset.lb;
    renderLab();
  });
  $("labViewTabs").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-view]");
    if (!btn) return;
    sfx.pop();
    labView = btn.dataset.view;
    document
      .querySelectorAll("#labViewTabs .vtab")
      .forEach((b) => b.classList.toggle("active", b === btn));
    renderLab();
  });

  /* ===================== Interactive Multi-Mode Quiz ===================== */
  let quizDeck = [],
    qIdx = 0,
    qStreak = 0,
    qScore = 0,
    qResults = [],
    qAnswered = false,
    padVal = "";

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function makeChoices(answer, extras = []) {
    const set = new Set([answer, ...extras]);
    const offsets = [1, -1, 2, -2, 3];
    for (const off of offsets) {
      if (set.size >= 4) break;
      const cand = answer + off;
      if (cand >= 0) set.add(cand);
    }
    return shuffle(Array.from(set).slice(0, 4));
  }

  function generateQuizDeck() {
    const exactPool = [
      [18, 3],
      [24, 4],
      [36, 6],
      [42, 7],
      [54, 6],
      [64, 8],
      [48, 8],
      [35, 5],
    ];
    const remPool = [
      [17, 5],
      [23, 4],
      [29, 6],
      [38, 7],
      [50, 8],
      [73, 8],
      [41, 6],
      [34, 5],
    ];
    const e1 = exactPool[Math.floor(Math.random() * exactPool.length)];
    const e2 = exactPool.filter((x) => x !== e1)[
      Math.floor(Math.random() * (exactPool.length - 1))
    ];
    const r1 = remPool[Math.floor(Math.random() * remPool.length)];
    const r2 = remPool.filter((x) => x !== r1)[
      Math.floor(Math.random() * (remPool.length - 1))
    ];
    const r3 = [73, 8];

    return [
      {
        type: "choice",
        prompt: "كم مجموعة كاملة نستطيع صنعها؟",
        a: e1[0],
        b: e1[1],
        q: e1[0] / e1[1],
        r: 0,
        eqHTML: `<span class="c-div">${e1[0]}</span> ÷ <span class="c-dvs">${e1[1]}</span> = <span class="q-blank">?</span>`,
        answer: e1[0] / e1[1],
        options: makeChoices(e1[0] / e1[1]),
        explain: `${e1[1]} × ${e1[0] / e1[1]} = ${e1[0]} بالضبط!`,
      },
      {
        type: "choice",
        prompt: "ما هو الباقي (القطع المتبقية خارج السلال)؟",
        a: r1[0],
        b: r1[1],
        q: Math.floor(r1[0] / r1[1]),
        r: r1[0] % r1[1],
        eqHTML: `<span class="c-div">${r1[0]}</span> ÷ <span class="c-dvs">${r1[1]}</span> = <span class="c-quo">${Math.floor(r1[0] / r1[1])}</span> <span style="font-size:20px;color:var(--rem)">والباقي</span> <span class="q-blank">?</span>`,
        answer: r1[0] % r1[1],
        options: makeChoices(r1[0] % r1[1], [0, r1[1]]),
        explain: `${r1[1]} × ${Math.floor(r1[0] / r1[1])} = ${Math.floor(r1[0] / r1[1]) * r1[1]}، ثم ${r1[0]} − ${Math.floor(r1[0] / r1[1]) * r1[1]} = ${r1[0] % r1[1]}.`,
      },
      {
        type: "choice",
        prompt: `أي مضاعف للعدد ${r2[1]} لا يتجاوز ${r2[0]} وهو الأقرب له؟`,
        a: r2[0],
        b: r2[1],
        q: Math.floor(r2[0] / r2[1]),
        r: r2[0] % r2[1],
        eqHTML: `<span class="c-dvs">${r2[1]}</span> × ? ≤ <span class="c-div">${r2[0]}</span>`,
        answer: Math.floor(r2[0] / r2[1]) * r2[1],
        options: shuffle([
          (Math.floor(r2[0] / r2[1]) - 1) * r2[1],
          Math.floor(r2[0] / r2[1]) * r2[1],
          (Math.floor(r2[0] / r2[1]) + 1) * r2[1],
          (Math.floor(r2[0] / r2[1]) + 2) * r2[1],
        ]),
        explain: `${Math.floor(r2[0] / r2[1]) * r2[1]} أصغر من ${r2[0]}، أما ${(Math.floor(r2[0] / r2[1]) + 1) * r2[1]} فأكبر من ${r2[0]}!`,
      },
      {
        type: "choice",
        prompt: "أكمل عملية التحقق بالضرب:",
        a: e2[0],
        b: e2[1],
        q: e2[0] / e2[1],
        r: 0,
        eqHTML: `<span class="c-dvs">${e2[1]}</span> × <span class="q-blank">?</span> = <span class="c-div">${e2[0]}</span>`,
        answer: e2[0] / e2[1],
        options: makeChoices(e2[0] / e2[1]),
        explain: `لأن ${e2[0]} ÷ ${e2[1]} = ${e2[0] / e2[1]}، فإن ${e2[1]} × ${e2[0] / e2[1]} = ${e2[0]}.`,
      },
      {
        type: "pad",
        prompt: "اكتب عدد المجموعات الكاملة (بدون الباقي):",
        a: r3[0],
        b: r3[1],
        q: 9,
        r: 1,
        eqHTML: `<span class="c-div">73</span> ÷ <span class="c-dvs">8</span> = <span class="q-blank" id="padEqBlank">?</span>`,
        answer: 9,
        explain: "8 × 9 = 72، و73 − 72 = 1. أما 8 × 10 = 80 فهي أكبر من 73!",
      },
    ];
  }

  function startQuiz() {
    quizDeck = generateQuizDeck();
    qIdx = 0;
    qStreak = 0;
    qScore = 0;
    qResults = [];
    qAnswered = false;
    padVal = "";
    renderQuiz();
  }

  function renderQuiz() {
    $("quizStreak").innerHTML =
      `🔥 السلسلة: <span class="num">${qStreak}</span>`;
    $("quizDots").innerHTML = quizDeck
      .map((_, i) => {
        const cls =
          i === qIdx && qResults[i] === undefined
            ? "cur"
            : qResults[i] === true
              ? "ok"
              : qResults[i] === false
                ? "no"
                : "";
        return `<span class="q-dot ${cls}"></span>`;
      })
      .join("");

    const body = $("quizBody");
    if (qIdx >= quizDeck.length) {
      const msg =
        qScore === quizDeck.length
          ? "أسطوري! علامة كاملة! 🏆"
          : qScore >= 3
            ? "عمل رائع جداً! 🌟"
            : "بداية ممتازة، جرّب مرة أخرى! 💪";
      body.innerHTML = `
      <div class="quiz-q-card">
        <div style="font-size:48px">${qScore === quizDeck.length ? "🏆" : "🎉"}</div>
        <h3 style="margin:6px 0;font-size:22px;color:var(--brand)">${msg}</h3>
        <div class="num" style="font-size:34px;font-weight:700;color:var(--quotient);margin:8px 0">${qScore} / ${quizDeck.length}</div>
        <p style="margin:0 0 14px;font-size:13.5px;color:var(--muted)">جمعت نجوماً رائعة في هذا التحدّي!</p>
        <button class="mm-btn mm-btn-primary" id="quizRestart" type="button">🔄 تحدٍّ جديد بأسئلة مختلفة</button>
      </div>`;
      $("quizRestart").addEventListener("click", () => {
        sfx.pop();
        startQuiz();
      });
      if (qScore >= 4) launchConfetti(60);
      return;
    }

    const q = quizDeck[qIdx];
    qAnswered = false;
    padVal = "";

    const inputUI =
      q.type === "choice"
        ? `<div class="quiz-options">${q.options.map((opt) => `<button type="button" class="opt-btn" data-val="${opt}">${opt}</button>`).join("")}</div>`
        : `<div class="pad-wrap">
        <div class="pad-screen" id="padScreen">؟</div>
        <div class="pad-grid">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" class="pad-key" data-k="${n}">${n}</button>`).join("")}
          <button type="button" class="pad-key del" data-k="del">⌫</button>
          <button type="button" class="pad-key" data-k="0">0</button>
          <button type="button" class="pad-key enter" data-k="ok">تحقّق</button>
        </div>
      </div>`;

    body.innerHTML = `
    <div class="quiz-q-card">
      <div class="quiz-prompt">${q.prompt}</div>
      <div class="quiz-big-eq">${q.eqHTML}</div>
      ${inputUI}
      <div id="quizFb"></div>
    </div>`;

    if (q.type === "choice") {
      body.querySelectorAll(".opt-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (qAnswered) return;
          submitQuizAnswer(Number(btn.dataset.val), btn);
        });
      });
    } else {
      body.querySelectorAll(".pad-key").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (qAnswered) return;
          const k = btn.dataset.k;
          sfx.pop();
          if (k === "del") padVal = padVal.slice(0, -1);
          else if (k === "ok") {
            if (padVal === "") return;
            submitQuizAnswer(Number(padVal), null);
            return;
          } else if (padVal.length < 2) padVal += k;
          $("padScreen").textContent = padVal === "" ? "؟" : padVal;
          const bl = $("padEqBlank");
          if (bl) bl.textContent = padVal === "" ? "?" : padVal;
        });
      });
    }
  }

  function submitQuizAnswer(val, clickedBtn) {
    const q = quizDeck[qIdx];
    qAnswered = true;
    const ok = val === q.answer;
    qResults[qIdx] = ok;
    if (ok) {
      qScore++;
      qStreak++;
      addStars(1);
      if (!REDUCED) sfx.chime();
      launchConfetti(26);
    } else {
      qStreak = 0;
      if (!REDUCED) sfx.bonk();
    }

    $("quizStreak").innerHTML =
      `🔥 السلسلة: <span class="num">${qStreak}</span>`;
    document.querySelectorAll("#quizBody .opt-btn").forEach((b) => {
      b.disabled = true;
      if (Number(b.dataset.val) === q.answer) b.classList.add("correct");
      else if (b === clickedBtn && !ok) b.classList.add("wrong");
    });

    const miniDots =
      q.a <= 42 && q.b <= 8
        ? `<div class="quiz-mini-vis">${Array.from({ length: Math.min(q.q, 8) }, () => `<span class="basket filled compact" style="min-width:auto;padding:4px 5px;display:flex;gap:2px">${Array.from({ length: q.b }, () => `<i class="token green xs"></i>`).join("")}</span>`).join("")}${q.r > 0 ? `<span class="leftover-tray" style="margin:0;padding:4px 7px;gap:2px">${Array.from({ length: q.r }, () => `<i class="token gold xs"></i>`).join("")}</span>` : ""}</div>`
        : "";

    $("quizFb").innerHTML = `
    <div class="quiz-fb ${ok ? "ok" : "no"}">
      <div><b>${ok ? "رائع يا بطل! إجابة صحيحة ⭐" : `قريب جداً! الجواب الصحيح هو <span class="num">${q.answer}</span>`}</b></div>
      <div class="num" style="margin-top:4px">${q.explain}</div>
      ${miniDots}
      <div style="margin-top:10px">
        <button class="mm-btn mm-btn-primary mm-btn-sm" id="quizNextBtn" type="button">${qIdx === quizDeck.length - 1 ? "شاهد نتيجتك 🏆" : "السؤال التالي ←"}</button>
      </div>
    </div>`;
    $("quizNextBtn").addEventListener("click", () => {
      sfx.pop();
      qIdx++;
      renderQuiz();
    });
    $("quizDots").innerHTML = quizDeck
      .map((_, i) => {
        const cls =
          qResults[i] === true
            ? "ok"
            : qResults[i] === false
              ? "no"
              : i === qIdx
                ? "cur"
                : "";
        return `<span class="q-dot ${cls}"></span>`;
      })
      .join("");
  }

  /* ===================== Bottom Navigation Scroll Highlight ===================== */
  const navItems = Array.from(document.querySelectorAll(".mm-bnav-item"));
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            navItems.forEach((a) =>
              a.classList.toggle("active", a.dataset.sec === en.target.id),
            );
          }
        });
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.01 },
    );
    ["lesson", "game", "lab", "quiz"].forEach((id) => {
      const el = $(id);
      if (el) io.observe(el);
    });
  }

  /* ===================== Boot ===================== */
  renderTabs();
  renderEqStage();
  renderStep();
  initGame(19, 4);
  renderLab();
  startQuiz();
})();
```

---

### Final Housekeeping & Verification Checklist

1. **Remove unused legacy file:** Delete `public/artifact/long-division/assets/reference.css` (superseded by `mersel-ui.css` + `artifact-core.css`).
2. **Verify TypeScript + Vite build:**
   ```bash
   npx tsc --noEmit && npm run build
   ```
3. **Check all 3 routes in Chrome/Safari DevTools at `320px`, `360px`, `390px`, `768px`, `1280px`:**
   - `/` (General Math Hub: compact header, pastel hero + phone mockup, daily progress ring, 4 equal math worlds, filter chips, live search, bottom tab bar)
   - `/lessons/division/` (Breadcrumb back to `/`, step-by-step division theater, pack game, number lab, quiz buttons properly styled with `.mm-btn`, synced stars)
   - `/artifact/long-division/` (Responsive 2-col → 5-col playground form, clean `"لمتابعة القسمة."` wording, `44px` step dots, isolated scroll tray for wide `BigInt` work)
4. **Verify PWA & offline behavior:**
   - Application → Manifest: confirms **1 single manifest** with `start_url: "/"`, `scope: "/"`, `display: "standalone"`, and no combined `"any maskable"` warning.
   - Application → Service Workers: confirms `mersel-math-v5` registers and activates across `/`, `/lessons/division/`, and `/artifact/long-division/`.
   - Toggle **Offline** and reload all 3 routes — all load from cache cleanly without showing the browser error page.
   - Confirm earned stars inside `/lessons/division/` automatically appear on the landing page's topbar star pill and daily progress card.
5. **Confirm step-by-step behavior:** Every animation inside the division lesson and `<division-artifact>` waits strictly for the user to click **التالي / Next** (or **إعادة / Replay**) before advancing.

---

### All Modified / Created Files Recap

- **Modified:** `index.html`, `public/manifest.json`, `public/sw.js`, `public/design-system/mersel-ui.css`, `public/artifact/core/artifact-core.css`, `public/artifact/core/artifact-core.js`, `public/artifact/long-division/assets/long-division.css`, `public/artifact/long-division/assets/long-division.js`, `public/artifact/long-division/index.html`, `public/lessons/division/index.html`, `public/lessons/division/assets/lesson.css`, `public/lessons/division/assets/lesson.js`, `src/main.tsx`, `src/styles.css`
- **Created:** `public/assets/brand-mark.svg`, `public/pwa/mersel-pwa.js`, `src/types/platform.ts`, `src/data/curriculum.ts`, `src/hooks/usePwaInstall.ts`, `src/hooks/usePlatformProgress.ts`, `src/components/Icons.tsx`, `src/components/AppShell.tsx`, `src/components/InstallModal.tsx`, `src/components/PlatformHero.tsx`, `src/components/ProgressPanel.tsx`, `src/components/ModuleExplorer.tsx`, `src/App.tsx`
- **Unchanged:** `public/artifact/long-division/assets/division-math.js`, `tsconfig.json`, `vite.config.ts`
