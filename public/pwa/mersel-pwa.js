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

  /* -------------------- Shared Service Worker & Install UX -------------------- */
  let deferredInstall = null;
  const display = matchMedia("(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)");
  const key = "mersel_math_installed";
  let installed = safeReadJSON(key, false);
  function saveInstalled(value) {
    installed = value;
    safeWriteJSON(key, value);
    syncInstallButtons();
  }

  function isStandalone() {
    return (
      display.matches ||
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

    modal = document.createElement("dialog");
    modal.id = "installModal";
    modal.className = "mm-install-dialog";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "mmInstallTitle");
    modal.innerHTML = `
      <div class="mm-modal-sheet" dir="rtl">
        <div class="mm-modal-handle" aria-hidden="true"></div>
        <div class="mm-modal-icon" aria-hidden="true"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Download></use></svg></div>
        <h3 id="mmInstallTitle">ثبّت Mersel Math كتطبيق</h3>
        <p>افتح المنصّة مباشرة من الشاشة الرئيسية بملء الشاشة، وتعلّم حتى بدون اتصال بالإنترنت.</p>
        <div class="mm-modal-steps">
          <div><strong>فتحت الرابط في ماسنجر أو داخل تطبيق آخر؟</strong> افتح قائمة الخيارات واختر «فتح في المتصفح» أو انسخ الرابط وافتحه في Chrome أو Safari، ثم اضغط «تثبيت» من جديد.</div>
          <div><strong>أندرويد:</strong> من قائمة Chrome اختر «إضافة إلى الشاشة الرئيسية» ثم «تثبيت التطبيق» إن ظهر الخيار.</div>
          <div><strong>آيفون وآيباد:</strong> في Safari اضغط «مشاركة» ثم «إضافة إلى الشاشة الرئيسية» ثم «إضافة».</div>
          <div><strong>الحاسوب:</strong> ابحث عن زر التثبيت في شريط العنوان في Chrome أو Edge. إن لم يظهر، تأكّد من أنّ التطبيق غير مثبّت وجرّب متصفّحًا يدعم التثبيت.</div>
        </div>
        <button type="button" class="mm-btn mm-btn-primary" id="closeInstallModal" style="width:100%">حسناً، فهمت</button>
      </div>`;
    document.body.appendChild(modal);
    return modal;
  }

  async function openInstallPrompt() {
    if (installed || isStandalone()) return;
    const prompt = deferredInstall;
    if (prompt) {
      deferredInstall = null;
      try {
        await prompt.prompt();
        await prompt.userChoice;
        return;
      } catch { /* Offer manual steps if the browser cannot present it. */ }
    }
    const modal = ensureInstallModal();
    if (!installed && !modal.open) modal.showModal();
  }

  function closeInstallModal() {
    document.getElementById("installModal")?.close();
  }

  function syncInstallButtons() {
    const hidden = installed || isStandalone();
    document.querySelectorAll("[data-mm-install], #installBtn")
      .forEach(btn => { btn.hidden = hidden; });
    if (hidden) closeInstallModal();
    window.dispatchEvent(new Event("mersel:installchange"));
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
    if (isStandalone()) saveInstalled(true);
    display.addEventListener?.("change", syncInstallButtons);
    window.addEventListener("pageshow", () => {
      installed = safeReadJSON(key, installed);
      syncInstallButtons();
    });
    window.addEventListener("storage", e => {
      if (e.key === key) saveFromStorage();
    });
    function saveFromStorage() {
      installed = safeReadJSON(key, false);
      syncInstallButtons();
    }
    registerSW();
    syncOfflineBadges();
    syncInstallButtons();

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstall = e;
      saveInstalled(false);
    });
    window.addEventListener("appinstalled", () => {
      deferredInstall = null;
      saveInstalled(true);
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
        e.target.id === "installModal"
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
    isInstalled: () => installed || isStandalone(),
    canPrompt: () => Boolean(deferredInstall),
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
