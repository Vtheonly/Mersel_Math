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
