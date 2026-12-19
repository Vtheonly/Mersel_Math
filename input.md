## 1. Codebase Inspection: Where the Inconsistencies Originate

After inspecting all 16 files in `Mersel_Math` alongside your screenshots, here are the **five root causes** behind the visual and architectural fragmentation:

1. **Three Separate Visual Systems Instead of One Design System**
   - **Landing / Hub (`src/styles.css` + `src/main.tsx`):** Uses `#f7f5ef`, sharp `1px` borders (`#e8e5dc`), flat rectangular buttons without bottom elevation, muted olive colors (`#244b3e`, `#d8a75d`), and only `IBM Plex Sans Arabic`.
   - **Division Lesson (`public/lessons/division/assets/lesson.css`):** Uses `#f9f6ee` with a subtle dot-grid background, `2px` borders, `20px–24px` rounded cards with tactile `0 5px 0` shadows, `Fredoka` + `IBM Plex Sans Arabic` + `Roboto Mono`, and semantic mathematical color-coding (Blue = Dividend, Purple = Divisor, Green = Quotient, Amber = Remainder).
   - **Long-Division Artifact (`public/artifact/long-division/assets/long-division.css` + `reference.css`):** Uses `#f4f3ed`, sharp `17px` cards, tiny `9px–10px` labels and buttons (`.da-guide-controls button` is `10px`), and redefines its own separate `--da-*` CSS variables instead of sharing tokens with the rest of the platform.

2. **Broken & Inconsistent Division Symbols (Shown in Your Screenshots)**
   - `src/main.tsx` uses `⟌` (`U+27CC`, Long Division bracket) inside `.module-symbol`. In RTL fonts (`IBM Plex Sans Arabic`), `⟌` mirrors/curves into a shape that looks like the digit **`7`** (visible in both screenshots).
   - `public/lessons/division/index.html` and `public/artifact/long-division/` mix raw Unicode `÷` with `Arial`, custom canvas drawing in `lesson.js`, and missing SVG files (`/assets/brand-mark.svg` and `/icon.svg` are referenced in HTML/manifest but absent from `public/`).

3. **Numeral & Content Fragmentation**
   - `src/main.tsx` converts numbers to Eastern Arabic digits (`٥٤ ÷ ٦ = ٩`) via `arabic(n)` and duplicates a second, out-of-sync division mini-app inside React, whereas `/lessons/division/` and `/artifact/long-division/` standardize on Western digits (`0–9`).

4. **Static Division Grid in `<division-artifact>`**
   - In `public/artifact/long-division/assets/long-division.js`, `render()` draws the **entire finished long-division grid** immediately, including all subtraction steps and the complete quotient. Clicking **"الخطوة التالية"** only changes the text inside `.da-guide`—it never reveals the steps progressively, never highlights the active digits inside `.da-work-grid`, never highlights the active quotient digit or multiple, and skips decimal extension steps.

5. **Monolithic Artifact Coupling**
   - `DivisionArtifact` mixes mathematical calculation, step-controller logic, HTML templates, and styles inside a single custom element, making it impossible to reuse the step engine, controls, spotlight cues, or layout shell for future lessons (multiplication, fractions, algebra, geometry).

---

## 2. Consolidated Architecture Overview

To turn **Mersel Math** into one cohesive, extensible platform without breaking any existing features (`npm run build`, `.github/workflows/build.yml`, PWA offline support, lesson game, lab, quiz, or step theater):

- **`/public/design-system/mersel-ui.css`** — Single source of truth for colors, semantic math role tokens (`--mm-div`, `--mm-dvs`, `--mm-quo`, `--mm-rem`, `--mm-over`), typography (`IBM Plex Sans Arabic`, `Fredoka`, `Roboto Mono`), dot-grid canvas, unified `.mm-topbar`, tactile buttons (`.mm-btn`), `.mm-card`, `.mm-pill`, and responsive breakpoints—imported by the Vite Hub, Lessons, and Artifacts.
- **`/public/assets/brand-mark.svg` & `/public/icon.svg`** — Unified crisp SVG division emblem (used as main logo, favicon, PWA icon, and symbol identity). All `⟌` and raw-font hacks are replaced by dedicated geometric SVGs (`÷` mark + clean long-division house SVG).
- **`/public/artifact/core/` (`artifact-core.css` + `artifact-core.js`)** — Lesson-agnostic **`MerselArtifactBase`** Web Component class handling:
  - Unified header, semantic color legend, manual step controls (`السابق`, `إعادة الحركة`, `التالي`), clickable step progress bar, `"👀 انظر هنا"` spotlight banner, and strict **user-controlled** animations (nothing advances automatically).
  - Clean separation of `computeModel()`, `buildSteps()`, `renderStage()`, and `renderFooter()`, so any future math topic can create a new artifact in ~30 lines.
- **`/public/artifact/long-division/`** — Separated into pure math (`division-math.js`, tested by `tests/artifacts/long-division.test.mjs`) and visual renderer (`long-division.js` extending `MerselArtifactBase`). Every click of **التالي** progressively reveals and spotlights the active digits in the written grid, quotient digit, multiplication/subtraction pair, brought-down digit, decimal steps, and multiples table.
- **Unified Hub (`src/main.tsx`, `src/styles.css`, `index.html`) & Lesson (`/lessons/division/`)** — Consistent Western numerals (`0–9`), balanced approachable tone (clean educational voice rather than overly childish wording), and shared UI components.

---

## 3. Complete Updated & New Files

### A. Unified Brand Icons

#### File: `public/assets/brand-mark.svg` _(and save an identical copy at `public/icon.svg`)_

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Mersel Math">
  <defs>
    <linearGradient id="mm-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2a825f"/>
      <stop offset="100%" stop-color="#194b38"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#mm-bg)"/>
  <rect x="2" y="2" width="60" height="60" rx="16" fill="none" stroke="#133a2b" stroke-width="2.5"/>
  <!-- Top dot -->
  <circle cx="32" cy="18.5" r="5.5" fill="#f4b93b"/>
  <!-- Crisp horizontal division bar -->
  <rect x="13" y="28.2" width="38" height="7.6" rx="3.8" fill="#ffffff"/>
  <!-- Bottom dot -->
  <circle cx="32" cy="45.5" r="5.5" fill="#f4b93b"/>
</svg>
```

---

### B. Unified Design System

#### File: `public/design-system/mersel-ui.css`

```css
/* ==========================================================================
   Mersel Math — Unified Design System (Primary Visual Reference: Lesson UI)
   ========================================================================== */
:root {
  /* Surface & Neutrals */
  --mm-bg: #f9f6ee;
  --mm-surface: #ffffff;
  --mm-surface-soft: #f3efe4;
  --mm-surface-muted: #faf8f2;
  --mm-border: #e3dcc9;
  --mm-border-strong: #cfc6ae;
  --mm-ink: #1b3228;
  --mm-ink-soft: #41574c;
  --mm-muted: #65766c;

  /* Brand */
  --mm-brand: #1f5a45;
  --mm-brand-bright: #2a9166;
  --mm-brand-dark: #143d2e;
  --mm-brand-soft: #e4f4ec;
  --mm-brand-border: #b4dec7;

  /* Semantic Mathematical Role Colors */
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
  --mm-shadow-card: 0 5px 0 #e6dec9, 0 12px 26px rgba(27, 50, 40, 0.06);
  --mm-shadow-sm: 0 3px 0 #e4dcc6;

  /* Typography */
  --mm-font-ar:
    "IBM Plex Sans Arabic", system-ui, -apple-system, "Segoe UI", Tahoma,
    sans-serif;
  --mm-font-num: "Fredoka", "IBM Plex Sans Arabic", system-ui, sans-serif;
  --mm-font-mono: "Roboto Mono", var(--mm-font-num), ui-monospace, monospace;
}

* {
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}
html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  min-width: 320px;
  font-family: var(--mm-font-ar);
  color: var(--mm-ink);
  background:
    radial-gradient(#dfd7c2 1.2px, transparent 1.2px) 0 0 / 22px 22px,
    var(--mm-bg);
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
}

button,
input {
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
input:focus-visible {
  outline: 3px solid var(--mm-gold);
  outline-offset: 3px;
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

/* Unified Division SVG Symbols */
.mm-div-svg,
.mm-bracket-svg {
  display: inline-block;
  vertical-align: middle;
  flex-shrink: 0;
}

/* Unified Header / Topbar */
.mm-topbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(249, 246, 238, 0.92);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 2px solid var(--mm-border);
}

.mm-topbar-in {
  max-width: 1060px;
  margin: auto;
  padding: 10px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.mm-brand {
  display: flex;
  align-items: center;
  gap: 11px;
  text-decoration: none;
  color: var(--mm-ink);
  min-width: 0;
}

.mm-brand-mark {
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  border-radius: 13px;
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
  font-size: 17px;
  line-height: 1.15;
}
.mm-brand small {
  display: block;
  font-size: 11.5px;
  color: var(--mm-muted);
  font-weight: 600;
  margin-top: 2px;
}

.mm-top-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

/* Unified Pills & Tactile Buttons */
.mm-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 40px;
  padding: 6px 13px;
  border-radius: 999px;
  background: var(--mm-surface);
  border: 2px solid var(--mm-border);
  box-shadow: 0 3px 0 var(--mm-border);
  font-size: 13px;
  font-weight: 700;
  color: var(--mm-ink);
  text-decoration: none;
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
}
.mm-pill-icon {
  width: 40px;
  padding: 0;
}

.mm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 46px;
  padding: 9px 18px;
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
.mm-btn-sm {
  min-height: 38px;
  padding: 6px 13px;
  font-size: 13px;
  border-radius: 12px;
}

/* Unified Cards & Badges */
.mm-card {
  background: var(--mm-surface);
  border: 2px solid var(--mm-border);
  border-radius: var(--mm-radius-xl);
  padding: 20px;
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

/* Unified Footer */
.mm-footer {
  text-align: center;
  padding: 24px 16px 96px;
  color: var(--mm-muted);
  font-size: 12px;
  font-weight: 600;
  border-top: 2px solid var(--mm-border);
  margin-top: 38px;
}
.mm-footer b {
  font-family: var(--mm-font-num);
  color: var(--mm-brand);
}

/* Shared Spotlight & Step Animation */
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

@media (max-width: 520px) {
  .mm-topbar-in {
    padding: 8px 12px;
  }
  .mm-brand small {
    display: none;
  }
  .mm-pill {
    min-height: 38px;
    padding: 5px 10px;
    font-size: 12px;
  }
  .mm-card {
    padding: 15px;
    border-radius: 18px;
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

### C. Reusable Educational Artifact Core System (`public/artifact/core/`)

This decouples step progression, controls, spotlight banners, legends, and layout from any single subject. Future modules (`<multiplication-artifact>`, `<fraction-artifact>`, `<equation-artifact>`) simply extend `window.MerselArtifactBase`.

#### File: `public/artifact/core/artifact-core.css`

```css
/* ==========================================================================
   Mersel Math — Reusable Educational Artifact Shell & Step Engine
   ========================================================================== */
.ma-card {
  width: 100%;
  min-width: 0;
  background: var(--mm-surface, #fff);
  border: 2px solid var(--mm-border, #e3dcc9);
  border-radius: var(--mm-radius-xl, 24px);
  padding: 18px;
  color: var(--mm-ink, #1b3228);
  box-shadow: var(
    --mm-shadow-card,
    0 5px 0 #e6dec9,
    0 12px 26px rgba(27, 50, 40, 0.06)
  );
  font-family: var(--mm-font-ar, sans-serif);
}

.ma-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding-bottom: 13px;
  border-bottom: 2px solid var(--mm-surface-soft, #f3efe4);
}

.ma-title-group {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.ma-icon-badge {
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  border-radius: 13px;
  background: var(--mm-brand-soft, #e4f4ec);
  border: 1.5px solid var(--mm-brand-border, #b4dec7);
  color: var(--mm-brand, #1f5a45);
  display: grid;
  place-items: center;
}

.ma-kicker {
  display: block;
  font-size: 11px;
  font-weight: 700;
  color: var(--mm-muted, #65766c);
}

.ma-header h3 {
  margin: 2px 0 0;
  font-size: clamp(16px, 3vw, 19px);
  font-weight: 800;
  color: var(--mm-ink, #1b3228);
}

.ma-header-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.ma-expression {
  font-family: var(--mm-font-num, sans-serif);
  font-size: clamp(19px, 3.6vw, 24px);
  font-weight: 700;
  direction: ltr;
  unicode-bidi: isolate;
  color: var(--mm-ink, #1b3228);
  background: var(--mm-surface-soft, #f3efe4);
  border: 1.5px solid var(--mm-border, #e3dcc9);
  border-radius: 13px;
  padding: 6px 14px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.ma-mode-btn {
  min-height: 36px;
  padding: 5px 11px;
  border-radius: 11px;
  border: 1.5px solid var(--mm-border, #e3dcc9);
  background: var(--mm-surface, #fff);
  color: var(--mm-ink-soft, #41574c);
  font-size: 12px;
  font-weight: 700;
  box-shadow: 0 2px 0 var(--mm-border, #e3dcc9);
}
.ma-mode-btn:hover {
  background: var(--mm-brand-soft, #e4f4ec);
  border-color: var(--mm-brand-border, #b4dec7);
}

.ma-legend-wrap {
  padding: 12px 0;
}

/* Step-by-Step Pedagogical Guide */
.ma-guide {
  background: linear-gradient(155deg, #f6fbf8 0%, #fffdf8 100%);
  border: 2px solid var(--mm-brand-border, #b4dec7);
  border-radius: var(--mm-radius-lg, 20px);
  padding: 14px 16px;
  margin-bottom: 14px;
}

.ma-guide-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.ma-step-dots {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.ma-step-dot {
  min-width: 30px;
  height: 30px;
  padding: 0 7px;
  border-radius: 9px;
  background: var(--mm-surface, #fff);
  border: 1.5px solid var(--mm-border, #e3dcc9);
  font-family: var(--mm-font-num, sans-serif);
  font-size: 13px;
  font-weight: 700;
  color: var(--mm-muted, #65766c);
  display: grid;
  place-items: center;
  transition: all 0.15s ease;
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
  transform: scale(1.06);
}

.ma-progress-label {
  font-family: var(--mm-font-num, sans-serif);
  font-size: 13px;
  font-weight: 700;
  color: var(--mm-brand, #1f5a45);
  background: var(--mm-brand-soft, #e4f4ec);
  padding: 4px 10px;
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
  gap: 10px;
  flex-wrap: wrap;
  padding: 10px 13px;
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
  font-size: 12.5px;
  font-weight: 600;
  color: #5c4012;
  line-height: 1.65;
}
.ma-look-focus {
  margin-inline-start: auto;
  font-family: var(--mm-font-mono, monospace);
  font-size: 18px;
  font-weight: 800;
  color: var(--mm-div, #216ca8);
  background: #fff;
  border: 1.5px solid var(--mm-div-border, #add4f5);
  border-radius: 9px;
  padding: 2px 10px;
  direction: ltr;
}

.ma-step-title {
  margin: 4px 0 4px;
  font-size: 15.5px;
  font-weight: 800;
  color: var(--mm-brand, #1f5a45);
}
.ma-step-desc {
  margin: 0;
  font-size: 13px;
  line-height: 1.85;
  color: var(--mm-ink-soft, #41574c);
}

.ma-guide-math {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
  margin: 11px 0 9px;
}
.ma-math-chip {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  background: #fff;
  border: 1.5px solid var(--mm-border, #e3dcc9);
  border-radius: 11px;
  padding: 7px 12px;
}
.ma-math-chip small {
  font-size: 10.5px;
  font-weight: 700;
  color: var(--mm-muted, #65766c);
}
.ma-math-chip strong {
  font-family: var(--mm-font-mono, monospace);
  font-size: clamp(14px, 3vw, 17px);
  color: var(--mm-ink, #1b3228);
  direction: ltr;
}

.ma-step-takeaway {
  margin: 0;
  padding: 8px 11px;
  border-radius: 10px;
  background: var(--mm-rem-soft, #fff4dc);
  border-inline-start: 3.5px solid var(--mm-rem, #c9730c);
  font-size: 12px;
  font-weight: 600;
  color: #6b460c;
  line-height: 1.75;
}

.ma-controls {
  display: grid;
  grid-template-columns: 1fr auto 1.35fr;
  gap: 8px;
  margin-top: 12px;
  align-items: center;
}

.ma-step-enter {
  animation: maStepIn 0.32s ease-out both;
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

.ma-stage-viewport {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  border: 2px solid var(--mm-border, #e3dcc9);
  border-radius: var(--mm-radius-lg, 20px);
  background: var(--mm-surface-muted, #faf8f2);
  padding: 16px 12px;
}

.ma-error {
  padding: 14px;
  border-radius: var(--mm-radius-md, 14px);
  background: var(--mm-over-soft, #fdebe8);
  border: 2px solid var(--mm-over-border, #efb2a9);
  color: #8f2d22;
  font-size: 13px;
  font-weight: 700;
}

@media (max-width: 520px) {
  .ma-card {
    padding: 13px;
  }
  .ma-guide {
    padding: 12px;
  }
  .ma-controls {
    grid-template-columns: 1fr auto 1.15fr;
    gap: 6px;
  }
}
```

#### File: `public/artifact/core/artifact-core.js`

```javascript
(() => {
  "use strict";

  // Unified SVG Symbols shared across all artifacts & pages (never relies on font fallback for ÷ or ⟌)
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

  /**
   * Reusable Educational Artifact Base Class
   * Subclasses implement:
   *  - computeModel()
   *  - buildSteps(model) -> [{ title, lookText, focusValue, description, chips, takeaway, stageState }]
   *  - renderHeaderMeta(model)
   *  - renderLegend(model)
   *  - renderStage(model, step, stepIndex, showFull)
   *  - renderExtras(model, stepIndex, showFull)
   */
  class MerselArtifactBase extends HTMLElement {
    constructor() {
      super();
      this.activeStep = 0;
      this.showComplete = false;
      this._stepCount = 1;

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

    attributeChangedCallback() {
      if (this.isConnected) this.render();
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
                  return `<button type="button" class="ma-step-dot ${cls}" data-ma-step="${idx}" aria-label="الخطوة ${idx + 1}">${idx + 1}</button>`;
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
              <div>
                <span class="ma-kicker">${kicker}</span>
                <h3>${title}</h3>
              </div>
            </div>
            <div class="ma-header-right">
              ${this.renderHeaderMeta(model)}
              ${!hideGuide ? `<button type="button" class="ma-mode-btn" data-ma-action="toggle-mode">${this.showComplete ? "🎯 الوضع التفاعلي خطوة بخطوة" : "📄 عرض الحل كاملاً"}</button>` : ""}
            </div>
          </header>

          <div class="ma-legend-wrap">${this.renderLegend(model)}</div>

          ${guideHTML}

          <div class="ma-stage-viewport" tabindex="0">
            ${this.renderStage(model, step, this.activeStep, this.showComplete || hideGuide)}
          </div>

          ${this.renderExtras(model, this.activeStep, this.showComplete || hideGuide)}
        </section>`;

      this._triggerReplay = false;
    }
  }

  window.MerselSymbols = MerselSymbols;
  window.MerselArtifactBase = MerselArtifactBase;
})();
```

---

### D. Pure Long-Division Math Engine + Tests

#### File: `public/artifact/long-division/assets/division-math.js`

```javascript
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    root.MerselDivisionMath = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";

  const DIGITS = /^\d+$/;

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function solve(
    dividendInput,
    divisorInput,
    precisionInput = 0,
    roundingInput = "down",
  ) {
    const rawA = String(dividendInput ?? "").trim();
    const rawB = String(divisorInput ?? "").trim();

    if (!DIGITS.test(rawA) || !DIGITS.test(rawB)) {
      return { error: "اكتب المقسوم والمقسوم عليه بأرقام صحيحة غير سالبة." };
    }

    const aClean = rawA.replace(/^0+(?=\d)/, "") || "0";
    const bClean = rawB.replace(/^0+(?=\d)/, "") || "0";
    const dividend = BigInt(aClean);
    const divisor = BigInt(bClean);

    if (divisor === 0n) {
      return {
        error: "لا يمكن القسمة على صفر. اختر مقسوماً عليه أكبر من صفر.",
      };
    }

    const precision = clamp(
      Number.parseInt(String(precisionInput || 0), 10) || 0,
      0,
      12,
    );
    const rounding = ["down", "nearest", "up"].includes(roundingInput)
      ? roundingInput
      : "down";

    const digits = dividend.toString();
    let remainder = 0n;
    let started = false;
    let skipped = "";
    const intSteps = [];
    let quotientDigits = "";

    for (let index = 0; index < digits.length; index++) {
      const digit = BigInt(digits[index]);
      const before = remainder;
      const current = before * 10n + digit;

      if (!started && current < divisor) {
        remainder = current;
        skipped += digits[index];
        continue;
      }

      started = true;
      const quotientDigit = current / divisor;
      const product = quotientDigit * divisor;
      remainder = current - product;

      const currentText = current.toString().padStart(index + 1, "0");
      const start = index - currentText.length + 1;

      intSteps.push({
        stepNumber: intSteps.length + 1,
        index,
        broughtDigit: index > 0 ? digits[index] : null,
        fromSkipped: intSteps.length === 0 ? skipped : "",
        currentNum: current,
        currentText,
        start,
        quotientDigit: quotientDigit.toString(),
        productNum: product,
        productText: product.toString().padStart(currentText.length, "0"),
        remainderNum: remainder,
        remainderText: remainder.toString().padStart(currentText.length, "0"),
        nextDigit: index + 1 < digits.length ? digits[index + 1] : null,
      });
      quotientDigits += quotientDigit.toString();
    }

    const integerQuotient = quotientDigits.replace(/^0+(?=\d)/, "") || "0";
    const integerRemainder = remainder;

    const decimalSteps = [];
    const decimalDigits = [];
    let remainderAtPrecision = integerRemainder;

    for (let place = 0; place < precision; place++) {
      const before = remainder;
      const current = before * 10n;
      const quotientDigit = current / divisor;
      const product = quotientDigit * divisor;
      remainder = current - product;
      decimalDigits.push(quotientDigit.toString());
      decimalSteps.push({
        place: place + 1,
        before: before.toString(),
        current: current.toString(),
        product: product.toString(),
        quotientDigit: quotientDigit.toString(),
        remainder: remainder.toString(),
      });
      if (place === precision - 1) remainderAtPrecision = remainder;
    }

    const fraction = decimalDigits.join("");
    const quotientPlain = precision
      ? `${integerQuotient}.${fraction}`
      : integerQuotient;
    const scaled = 10n ** BigInt(precision);
    const scaledQuotient =
      BigInt(integerQuotient) * scaled + (fraction ? BigInt(fraction) : 0n);

    let displayedScaled = scaledQuotient;
    let roundingNote = "";
    if (precision && rounding === "nearest" && remainderAtPrecision > 0n) {
      if ((remainderAtPrecision * 10n) / divisor >= 5n) displayedScaled += 1n;
      roundingNote = `ننظر إلى المنزلة التالية لتحديد التقريب لأقرب ${precision} منازل عشرية.`;
    } else if (precision && rounding === "up" && remainderAtPrecision > 0n) {
      displayedScaled += 1n;
      roundingNote = `قرّبنا للأعلى عند ${precision} منازل عشرية.`;
    } else if (precision && rounding === "down") {
      roundingNote = `اكتفينا بأول ${precision} منازل دون رفع آخر رقم.`;
    }

    const quotientDisplay = precision
      ? `${(displayedScaled / scaled).toString()}.${(displayedScaled % scaled).toString().padStart(precision, "0")}`
      : integerQuotient;

    const verificationEquation = precision
      ? `${(dividend * scaled).toString()} = (${divisor.toString()} × ${scaledQuotient.toString()}) + ${remainderAtPrecision.toString()}`
      : `${dividend.toString()} = (${divisor.toString()} × ${integerQuotient}) + ${integerRemainder.toString()}`;

    const multiples = Array.from({ length: 10 }, (_, i) => ({
      factor: i + 1,
      value: (divisor * BigInt(i + 1)).toString(),
    }));

    return {
      aText: aClean,
      bText: bClean,
      dividend,
      divisor,
      digits,
      columns: digits.length,
      skipped,
      intSteps,
      integerQuotient,
      integerRemainder,
      precision,
      rounding,
      decimalSteps,
      fraction,
      quotientPlain,
      quotientDisplay,
      remainderAtPrecision,
      roundingNote,
      verificationEquation,
      multiples,
      defaultTitle: "القسمة المطوّلة",
    };
  }

  return { solve };
});
```

#### File: `tests/artifacts/long-division.test.mjs`

```javascript
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const DivisionMath = require("../../public/artifact/long-division/assets/division-math.js");

// 1. Standard integer division with remainder
{
  const res = DivisionMath.solve("578", "5");
  assert.equal(res.integerQuotient, "115");
  assert.equal(res.integerRemainder, 3n);
  assert.equal(res.intSteps.length, 3);
  assert.equal(res.intSteps[2].currentNum, 28n);
}

// 2. Large dividend with 0 in quotient
{
  const res = DivisionMath.solve("19879", "18");
  assert.equal(res.integerQuotient, "1104");
  assert.equal(res.integerRemainder, 7n);
  assert.equal(res.intSteps.map((s) => s.quotientDigit).join(""), "1104");
}

// 3. Decimal expansion + rounding nearest
{
  const res = DivisionMath.solve("29", "7", 3, "nearest");
  assert.equal(res.quotientPlain, "4.142");
  assert.equal(res.quotientDisplay, "4.143");
  assert.equal(res.decimalSteps.length, 3);
}

// 4. Dividend smaller than divisor
{
  const res = DivisionMath.solve("3", "8");
  assert.equal(res.integerQuotient, "0");
  assert.equal(res.integerRemainder, 3n);
  assert.equal(res.intSteps.length, 0);
}

// 5. Division by zero blocked
{
  const res = DivisionMath.solve("12", "0");
  assert.ok(res.error);
}

console.log("All long-division math tests passed.");
```

---

### E. Upgraded Step-by-Step Long-Division Artifact

Now clicking **التالي** dynamically reveals the steps inside the actual written division grid, highlights the working digits, animates the active quotient digit, highlights the brought-down digit, illuminates the active multiple in the multiples grid, and steps through decimal places when `precision > 0`!

#### File: `public/artifact/long-division/assets/long-division.css`

```css
/* ==========================================================================
   Long Division Artifact — Grid Layout & Step Spotlights
   Inherits colors, typography & shell from mersel-ui.css + artifact-core.css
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
  grid-template-columns: max-content 3px minmax(136px, max-content);
  align-items: stretch;
  justify-content: center;
  gap: 16px;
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
  color: var(--mm-muted, #65766c);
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
  grid-template-columns: 1.35rem repeat(var(--cols), 1.8rem);
  align-items: center;
  min-height: 2.35rem;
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
  font-size: 24px;
  line-height: 1.35;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  border-radius: 6px;
}

.da-original .da-digit {
  color: var(--mm-div, #216ca8);
  font-size: 26px;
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
  font-size: 21px;
  font-weight: 800;
}

.da-subtract .da-digit {
  color: var(--mm-ink-soft, #41574c);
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
  font-size: 11.5px;
  font-weight: 600;
  color: #6b4e16;
  background: var(--mm-rem-soft, #fff4dc);
  border-inline-start: 3px solid var(--mm-rem, #c9730c);
  padding: 7px 11px;
  margin: 6px 0;
  border-radius: 8px;
}

.da-wall {
  width: 3px;
  background: var(--mm-ink, #1b3228);
  border-radius: 4px;
  min-height: 100%;
}

.da-answer-house {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  min-width: 136px;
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
  color: var(--mm-muted, #65766c);
  font-weight: 700;
}

.da-divisor,
.da-quotient {
  font-family: var(--mm-font-mono, monospace);
  font-size: clamp(24px, 3.8vw, 33px);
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
  background: var(--mm-ink, #1b3228);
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
  gap: 8px 14px;
  flex-wrap: wrap;
  text-align: center;
}
.da-result-label,
.da-identity-label {
  font-size: 11.5px;
  color: var(--mm-muted, #65766c);
  font-weight: 700;
  width: 100%;
}
.da-result-equation {
  font-family: var(--mm-font-mono, monospace);
  font-size: clamp(19px, 3.8vw, 25px);
  font-weight: 800;
  direction: ltr;
  color: var(--mm-brand, #1f5a45);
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
  font-size: 11.5px;
  color: var(--mm-ink-soft, #41574c);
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
  font-size: clamp(15px, 3.2vw, 20px);
  direction: ltr;
  color: var(--mm-ink, #1b3228);
}
.da-identity small {
  font-size: 11.5px;
  color: var(--mm-muted, #65766c);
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
  color: var(--mm-muted, #65766c);
  margin: 0 0 10px;
}

.da-decimal-steps {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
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
  color: var(--mm-ink-soft, #41574c);
}
.da-decimal-row.is-active {
  border-color: var(--mm-gold, #f4b93b);
  background: #fffbef;
  box-shadow: 0 0 0 2px rgba(244, 185, 59, 0.4);
}
.da-decimal-row strong {
  font-family: var(--mm-font-mono, monospace);
  direction: ltr;
  font-size: 15px;
  color: var(--mm-brand, #1f5a45);
  text-align: center;
}
.da-decimal-rem {
  color: var(--mm-rem, #c9730c);
  font-weight: 800;
}

.da-multiples-row {
  display: grid;
  grid-template-columns: repeat(5, minmax(74px, 1fr));
  gap: 7px;
}
.da-multiple {
  display: flex;
  flex-direction: column;
  align-items: center;
  border: 1.5px solid var(--mm-border, #e3dcc9);
  background: var(--mm-surface, #fff);
  padding: 7px 6px;
  border-radius: 10px;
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
  color: var(--mm-muted, #65766c);
}
.da-multiple b {
  font-family: var(--mm-font-mono, monospace);
  direction: ltr;
  font-size: 15px;
  color: var(--mm-ink, #1b3228);
}

@media (max-width: 520px) {
  .da-operation {
    gap: 10px;
    grid-template-columns: max-content 3px minmax(108px, max-content);
  }
  .da-answer-house {
    min-width: 108px;
  }
  .da-row {
    grid-template-columns: 1.05rem repeat(var(--cols), 1.45rem);
    min-height: 2rem;
  }
  .da-digit {
    font-size: 20px;
  }
  .da-original .da-digit {
    font-size: 22px;
  }
  .da-multiples-row {
    grid-template-columns: repeat(2, minmax(70px, 1fr));
  }
}
```

#### File: `public/artifact/long-division/assets/long-division.js`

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

      // Step 0: Setup & First Glance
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

      // Steps 1..K: Integer steps
      m.intSteps.forEach((st, idx) => {
        const isLastInt = idx === m.intSteps.length - 1;
        const tooSmall = st.quotientDigit === "0";
        const nextAction =
          st.nextDigit !== null
            ? `بقي لدينا <b class="mm-num">${st.remainderNum.toString()}</b>، وفي الخطوة التالية ننزل الرقم <b class="c-div mm-num">${st.nextDigit}</b> ليصبح العدد الجديد ready.`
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
              : nextAction.replace("ready", ""),
        });
      });

      // Handle dividend < divisor (0 integer steps)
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

      // Decimal steps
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

      // Final summary & verification step (if multi-step)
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

    renderStage(m, step, stepIdx, showFull) {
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

      // Highlight digits in the top dividend row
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
          // Partial remainder revealed at current step before next digit drops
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

      // Build progressive quotient display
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

    renderExtras(m, stepIdx, showFull) {
      const steps = this.buildSteps(m);
      const curStep = steps[stepIdx] || {};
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

#### File: `public/artifact/long-division/index.html`

```html
<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>القسمة المطوّلة — المرجع التفاعلي | Mersel Math</title>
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
        margin: auto;
        padding: 20px 16px 80px;
      }
      .ref-hero {
        display: flex;
        align-items: center;
        gap: 16px;
        flex-wrap: wrap;
        background: linear-gradient(145deg, #e4f4eb 0%, #fdf4dd 100%);
        border: 2px solid #d5e2d5;
        border-radius: 26px;
        padding: 22px;
        box-shadow: var(--mm-shadow-card);
        margin-bottom: 24px;
      }
      .ref-symbol {
        width: 66px;
        height: 66px;
        flex: 0 0 66px;
        border-radius: 20px;
        background: var(--mm-brand);
        color: #fff;
        display: grid;
        place-items: center;
        box-shadow: 0 4px 0 var(--mm-brand-dark);
      }
      .ref-hero h1 {
        margin: 4px 0;
        font-size: clamp(21px, 4vw, 29px);
        color: var(--mm-brand);
      }
      .ref-hero p {
        margin: 0;
        font-size: 13.5px;
        line-height: 1.85;
        color: var(--mm-ink-soft);
      }
      .ref-example {
        margin: 22px 0 30px;
      }
      .ref-example-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 8px;
      }
      .ref-example-head h2 {
        margin: 0;
        font-size: 18px;
        color: var(--mm-ink);
      }
      .ref-example-head p {
        margin: 0;
        font-size: 13px;
        color: var(--mm-muted);
        font-weight: 600;
      }
      .ref-playground {
        margin-bottom: 26px;
      }
      .pg-controls {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        align-items: end;
      }
      .pg-field {
        display: grid;
        gap: 5px;
        font-size: 12.5px;
        font-weight: 700;
        color: var(--mm-ink-soft);
      }
      .pg-field input,
      .pg-field select {
        height: 42px;
        padding: 0 12px;
        border-radius: 12px;
        border: 2px solid var(--mm-border);
        background: #fff;
        font-family: var(--mm-font-num);
        font-size: 17px;
        font-weight: 700;
        direction: ltr;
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
          <div>
            <b>Mersel Math</b>
            <small>المرجع التفاعلي للقسمة المطوّلة</small>
          </div>
        </a>
        <div class="mm-top-actions">
          <a class="mm-pill mm-pill-soft" href="/lessons/division/">
            <span>درس القسمة</span>
          </a>
          <a class="mm-pill" href="/">كل الوحدات</a>
        </div>
      </div>
    </header>

    <main class="ref-main">
      <section class="ref-hero">
        <div class="ref-symbol" aria-hidden="true">
          <svg width="38" height="38" viewBox="0 0 24 24">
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
        <div>
          <span class="mm-badge">نموذج رياضي قابل لإعادة الاستخدام</span>
          <h1>القسمة المطوّلة — المرجع التفاعلي</h1>
          <p>
            تتبّع كل خطوة في القسمة المطوّلة يدوياً: تحديد الجزء المقسوم، اختيار
            المضاعف، الطرح، تنزيل الرقم التالي، والأرقام العشرية.
          </p>
        </div>
      </section>

      <!-- Interactive Live Customizer -->
      <section class="mm-card ref-playground">
        <h2 style="margin:0 0 10px;font-size:17px">
          جرّب أي عملية قسمة مطوّلة
        </h2>
        <div class="pg-controls">
          <label class="pg-field"
            >المقسوم
            <input id="pgA" type="number" value="578" min="0" max="999999"
          /></label>
          <label class="pg-field"
            >المقسوم عليه
            <input id="pgB" type="number" value="5" min="1" max="999"
          /></label>
          <label class="pg-field"
            >منازل عشرية
            <input id="pgP" type="number" value="0" min="0" max="6"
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
            class="mm-btn mm-btn-primary mm-btn-sm"
          >
            تحديث النموذج
          </button>
        </div>
        <div style="margin-top:14px">
          <division-artifact
            id="pgArtifact"
            dividend="578"
            divisor="5"
            precision="0"
            show-multiples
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
          title="القسمة العشرية والتقريب"
        ></division-artifact>
      </section>
    </main>

    <footer class="mm-footer">
      <b>Mersel Math</b> · نظام النماذج الرياضية التفاعلية القابلة لإعادة
      الاستخدام
    </footer>

    <script>
      document.getElementById("pgApply").addEventListener("click", () => {
        const art = document.getElementById("pgArtifact");
        art.activeStep = 0;
        art.setAttribute(
          "dividend",
          document.getElementById("pgA").value || "0",
        );
        art.setAttribute(
          "divisor",
          document.getElementById("pgB").value || "1",
        );
        art.setAttribute(
          "precision",
          document.getElementById("pgP").value || "0",
        );
        art.setAttribute(
          "rounding",
          document.getElementById("pgR").value || "down",
        );
      });
    </script>
  </body>
</html>
```

_(Notice `public/artifact/long-division/assets/reference.css` is now obsolete and can be deleted because `mersel-ui.css` + `artifact-core.css` provide the shared design system.)_

---

### F. Unified Landing / Platform Hub (`index.html`, `src/styles.css`, `src/main.tsx`)

Now the landing hub speaks the **exact same visual language** as the lesson and artifacts (dot-grid warm background, tactile cards & buttons, unified SVG division emblems, Western digits `0–9`, embedded live `<division-artifact>` preview, and clean routing into `/lessons/division/` and `/artifact/long-division/`).

#### File: `index.html`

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
    <meta
      name="description"
      content="Mersel Math — منصة تعليمية تفاعلية لفهم الرياضيات عبر الخطوات المرئية والنماذج التفاعلية."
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
    <title>Mersel Math — تعلّم الرياضيات بالفهم</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

#### File: `src/styles.css`

```css
/* Hub page layout consuming the unified Mersel UI tokens from /design-system/mersel-ui.css */
.hub-shell {
  min-height: 100vh;
}

.hub-main {
  max-width: 1040px;
  margin: 0 auto;
  padding: 24px 18px 80px;
}

.hub-hero {
  background: linear-gradient(145deg, #e4f4eb 0%, #fdf4dd 100%);
  border: 2px solid #d4e2d4;
  border-radius: 28px;
  padding: 32px 28px;
  box-shadow: var(--mm-shadow-card);
  display: grid;
  grid-template-columns: 1.25fr 0.95fr;
  gap: 22px;
  align-items: center;
}

.hub-hero h1 {
  margin: 10px 0;
  font-size: clamp(28px, 4.5vw, 42px);
  line-height: 1.28;
  color: var(--mm-brand);
}
.hub-hero h1 em {
  font-style: normal;
  color: var(--mm-rem);
}
.hub-hero p {
  margin: 0 0 18px;
  font-size: 14.5px;
  line-height: 1.9;
  color: var(--mm-ink-soft);
  max-width: 520px;
}

.hub-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.hub-preview-card {
  background: var(--mm-surface);
  border: 2px solid var(--mm-border);
  border-radius: 24px;
  padding: 20px 16px;
  box-shadow: 0 6px 0 #d5e0d4;
  text-align: center;
}

.hub-eq-tiles {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  direction: ltr;
  font-family: var(--mm-font-num);
  font-size: clamp(32px, 5vw, 44px);
  font-weight: 700;
}

.hub-tile {
  min-width: 56px;
  padding: 9px 12px;
  border-radius: 16px;
  border: 2px solid transparent;
}
.hub-tile.div {
  background: var(--mm-div-soft);
  color: var(--mm-div);
  border-color: var(--mm-div-border);
}
.hub-tile.dvs {
  background: var(--mm-dvs-soft);
  color: var(--mm-dvs);
  border-color: var(--mm-dvs-border);
}
.hub-tile.quo {
  background: var(--mm-quo-soft);
  color: var(--mm-quo);
  border-color: var(--mm-quo-border);
}

.hub-dot-groups {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 14px;
}
.hub-dot-box {
  display: grid;
  grid-template-columns: repeat(3, 8px);
  gap: 3.5px;
  padding: 6px;
  border-radius: 10px;
  background: var(--mm-quo-soft);
  border: 1.5px solid var(--mm-quo-border);
}
.hub-dot-box i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--mm-quo);
  display: block;
}

.hub-section-head {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 12px;
  margin: 32px 0 14px;
  flex-wrap: wrap;
}
.hub-section-head h2 {
  margin: 5px 0 0;
  font-size: clamp(20px, 3.5vw, 25px);
}

.module-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.module-card {
  text-align: right;
  background: var(--mm-surface);
  border: 2px solid var(--mm-border);
  border-radius: var(--mm-radius-xl);
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  text-decoration: none;
  color: var(--mm-ink);
  box-shadow: var(--mm-shadow-card);
  transition:
    transform 0.15s ease,
    border-color 0.15s ease;
}

.module-card.available:hover {
  transform: translateY(-3px);
  border-color: var(--mm-brand-border);
}

.module-icon-box {
  width: 50px;
  height: 50px;
  border-radius: 15px;
  display: grid;
  place-items: center;
  background: var(--mm-brand-soft);
  color: var(--mm-brand);
  border: 1.5px solid var(--mm-brand-border);
}

.module-card h3 {
  margin: 4px 0 0;
  font-size: 17px;
  color: var(--mm-ink);
}
.module-card p {
  margin: 0 0 10px;
  font-size: 13px;
  line-height: 1.8;
  color: var(--mm-muted);
}

.module-cta {
  margin-top: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  color: var(--mm-brand);
}

.module-card.upcoming {
  background: var(--mm-surface-muted);
  box-shadow: var(--mm-shadow-sm);
  opacity: 0.78;
}
.module-card.upcoming .module-icon-box {
  background: var(--mm-surface-soft);
  color: var(--mm-muted);
  border-color: var(--mm-border);
  font-family: var(--mm-font-num);
  font-size: 24px;
  font-weight: 700;
}

@media (max-width: 780px) {
  .hub-hero {
    grid-template-columns: 1fr;
    padding: 22px 18px;
    text-align: center;
  }
  .hub-hero p {
    margin-inline: auto;
  }
  .hub-hero-actions {
    justify-content: center;
  }
  .module-grid {
    grid-template-columns: 1fr;
  }
}
```

#### File: `src/main.tsx`

```tsx
import * as React from "react";
import { createRoot } from "react-dom/client";
import { ChevronLeft, Sparkles } from "lucide-react";
import "./styles.css";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () =>
    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .then((reg) => reg.update())
      .catch(() => undefined),
  );
}

function DivisionMarkIcon({ size = 26 }: { size?: number }) {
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

function LongDivisionHouseIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M9 5V17.5C9 18.9 7.8 20 6.5 20M9 5H20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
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

function App() {
  const upcomingModules = [
    {
      symbol: "×",
      label: "الحساب · Arithmetic",
      title: "مفتاح الضرب",
      desc: "فهم الضرب عبر المصفوفات والمجموعات المتساوية والأنماط.",
    },
    {
      symbol: "½",
      label: "الأعداد · Numbers",
      title: "عالم الكسور",
      desc: "تمثيل الأجزاء والكسور المتكافئة والمقارنة البصرية.",
    },
    {
      symbol: "x",
      label: "الجبر · Algebra",
      title: "مدخل إلى الجبر",
      desc: "فهم المتغيرات والمعادلات بطريقة مرئية وتفاعلية.",
    },
    {
      symbol: "△",
      label: "الهندسة · Geometry",
      title: "اكتشف الهندسة",
      desc: "استكشاف الأشكال والزوايا والمحيط والمساحة خطوة بخطوة.",
    },
  ];

  return (
    <div className="hub-shell" dir="rtl">
      <header className="mm-topbar">
        <div className="mm-topbar-in">
          <a className="mm-brand" href="/">
            <span className="mm-brand-mark">
              <img src="/assets/brand-mark.svg" alt="Mersel Math" />
            </span>
            <span>
              <b>Mersel Math</b>
              <small>منصّة تعلّم الرياضيات بالفهم</small>
            </span>
          </a>

          <div className="mm-top-actions">
            <a className="mm-pill mm-pill-soft" href="/artifact/long-division/">
              <LongDivisionHouseIcon size={18} />
              <span>مرجع القسمة المطوّلة</span>
            </a>
            <a className="mm-pill mm-pill-brand" href="/lessons/division/">
              <DivisionMarkIcon size={16} />
              <span>ابدأ القسمة</span>
            </a>
          </div>
        </div>
      </header>

      <main className="hub-main">
        <section className="hub-hero">
          <div>
            <span className="mm-badge">
              <Sparkles size={14} /> تعلّم مرئي خطوة بخطوة
            </span>
            <h1>
              كل فكرة رياضية،
              <br />
              <em>تُفهم بالرؤية والتجربة.</em>
            </h1>
            <p>
              منصة عربية توحّد الدروس التفاعلية، والتمارين العملية، والنماذج
              الرياضية القابلة للتحكم خطوة بخطوة — بالأرقام العادية{" "}
              <span className="mm-num">0–9</span> وبوضوح تام.
            </p>
            <div className="hub-hero-actions">
              <a className="mm-btn mm-btn-primary" href="/lessons/division/">
                افتح درس القسمة <ChevronLeft size={18} />
              </a>
              <a
                className="mm-btn mm-btn-secondary"
                href="/artifact/long-division/"
              >
                المرجع المكتوب خطوة بخطوة
              </a>
            </div>
            <div className="mm-legend" style={{ marginTop: 14 }}>
              <span className="mm-legend-pill div">
                <i />
                المقسوم
              </span>
              <span className="mm-legend-pill dvs">
                <i />
                حجم المجموعة
              </span>
              <span className="mm-legend-pill quo">
                <i />
                الحاصل
              </span>
              <span className="mm-legend-pill rem">
                <i />
                الباقي
              </span>
            </div>
          </div>

          <div className="hub-preview-card">
            <div className="hub-eq-tiles">
              <span className="hub-tile div">15</span>
              <span style={{ color: "#8e7953" }}>÷</span>
              <span className="hub-tile dvs">3</span>
              <span style={{ color: "#8e7953" }}>=</span>
              <span className="hub-tile quo">5</span>
            </div>
            <div className="hub-dot-groups" aria-hidden="true">
              {Array.from({ length: 5 }, (_, i) => (
                <div className="hub-dot-box" key={i}>
                  <i />
                  <i />
                  <i />
                </div>
              ))}
            </div>
            <div
              style={{
                marginTop: 12,
                fontSize: 12,
                fontWeight: 700,
                color: "var(--mm-muted)",
              }}
            >
              5 مجموعات متساوية · كل مجموعة تحتوي على 3 عناصر
            </div>
          </div>
        </section>

        <div className="hub-section-head">
          <div>
            <span className="mm-badge">مكتبة التعلّم</span>
            <h2>الوحدات والنماذج المتاحة</h2>
          </div>
          <span
            style={{ fontSize: 13, fontWeight: 600, color: "var(--mm-muted)" }}
          >
            تصميم موحّد عبر كل الدروس والمراجع
          </span>
        </div>

        <section className="module-grid">
          <a className="module-card available" href="/lessons/division/">
            <span className="mm-badge">الحساب · Arithmetic</span>
            <div className="module-icon-box">
              <DivisionMarkIcon size={28} />
            </div>
            <h3>مفتاح القسمة — الدرس التفاعلي</h3>
            <p>
              تعلّم معنى القسمة عبر التجميع، وخط الأعداد، والتقدير، واللعبة
              التفاعلية، ومختبر الأرقام، وتحدّي النجوم.
            </p>
            <span className="module-cta">
              ابدأ الوحدة الآن <ChevronLeft size={16} />
            </span>
          </a>

          <a className="module-card available" href="/artifact/long-division/">
            <span className="mm-badge">نموذج مرجعي · Artifact</span>
            <div className="module-icon-box">
              <LongDivisionHouseIcon size={28} />
            </div>
            <h3>القسمة المطوّلة — المرجع التفاعلي</h3>
            <p>
              نموذج مستقل يشرح خوارزمية القسمة المطوّلة خطوة بخطوة مع إبراز
              الأرقام النشطة، والمضاعفات، والمنازل العشرية، والتحقق الإقليدي.
            </p>
            <span className="module-cta">
              افتح المرجع التفاعلي <ChevronLeft size={16} />
            </span>
          </a>

          {upcomingModules.map((m) => (
            <div className="module-card upcoming" key={m.title}>
              <span className="mm-badge">{m.label}</span>
              <div className="module-icon-box">{m.symbol}</div>
              <h3>{m.title}</h3>
              <p>{m.desc}</p>
              <span className="mm-badge" style={{ marginTop: "auto" }}>
                قريباً
              </span>
            </div>
          ))}
        </section>
      </main>

      <footer className="mm-footer">
        <b>Mersel Math</b> · منصّة تعليمية عربية متكاملة لتعلّم الرياضيات بالفهم
      </footer>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

---

### G. Consolidated Division Lesson (`/lessons/division/`)

Update `public/lessons/division/index.html` and `lesson.css` to import `/design-system/mersel-ui.css` + `/artifact/core/artifact-core.css` + `/artifact/core/artifact-core.js` + `/artifact/long-division/assets/division-math.js`, use the unified `.mm-topbar`, and replace the broken `⟌`/font symbol hack on `"المرجع"` with the clean inline SVG house icon.

#### File: `public/lessons/division/index.html`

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
      content="مفتاح القسمة — درس تفاعلي لتعلّم القسمة بالأرقام العادية والخطوات المرئية."
    />
    <title>مفتاح القسمة | Mersel Math</title>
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
          <div>
            <b>Mersel Math</b>
            <small>مفتاح القسمة · الدرس التفاعلي</small>
          </div>
        </a>
        <div class="mm-top-actions">
          <div
            class="mm-pill mm-pill-star"
            id="starPill"
            aria-label="عدد النجوم"
          >
            <span class="star-ico">⭐</span>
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
            <span>المرجع</span>
          </a>
          <button
            class="mm-pill mm-pill-brand"
            id="installBtn"
            type="button"
            aria-label="تثبيت التطبيق"
          >
            <span>📲</span><span class="inst-label">ثبّت</span>
          </button>
        </div>
      </div>
    </header>

    <div class="offline-chip" id="offlineBadge">✓ تعمل الآن بدون إنترنت</div>

    <main>
      <!-- Hero -->
      <section class="hero" aria-label="مقدمة الدرس">
        <div>
          <span class="mm-badge">✨ تعلّم القسمة بالفهم والتمثيل المرئي</span>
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
          <div
            class="mm-legend"
            style="margin-top:12px"
            aria-label="دليل ألوان الأعداد"
          >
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
              ↻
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
      <b>Mersel Math</b> · وحدة مفتاح القسمة ·
      <span class="num">0 1 2 3 4 5 6 7 8 9</span>
    </footer>

    <nav class="bottom-nav" aria-label="التنقل السريع">
      <a href="#lesson" class="bnav-item active" data-sec="lesson"
        ><span class="ico">🎬</span><span>الدرس</span></a
      >
      <a href="#game" class="bnav-item" data-sec="game"
        ><span class="ico">🧺</span><span>التطبيق</span></a
      >
      <a href="#lab" class="bnav-item" data-sec="lab"
        ><span class="ico">🧪</span><span>المختبر</span></a
      >
      <a href="#quiz" class="bnav-item" data-sec="quiz"
        ><span class="ico">⭐</span><span>التمرين</span></a
      >
    </nav>

    <div
      class="modal-backdrop"
      id="installModal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="installTitle"
    >
      <div class="modal-sheet">
        <div style="font-size:40px">📲</div>
        <h3 id="installTitle">تثبيت Mersel Math</h3>
        <p>
          يمكنك إضافة المنصة إلى الشاشة الرئيسية للوصول السريع والعمل بدون
          إنترنت.
        </p>
        <div class="modal-steps">
          <strong>على iOS (Safari):</strong> اضغط زر المشاركة ⬆ ثم
          <strong>«إضافة إلى الشاشة الرئيسية»</strong>.<br />
          <strong>على Android (Chrome):</strong> افتح القائمة ⋮ ثم اختر
          <strong>«تثبيت التطبيق»</strong>.
        </div>
        <button
          class="mm-btn mm-btn-primary"
          id="closeInstallModal"
          type="button"
          style="width:100%"
        >
          حسناً
        </button>
      </div>
    </div>
  </body>
</html>
```

#### File: `public/lessons/division/assets/lesson.css` _(trimmed of duplicate tokens/header/buttons now served by `mersel-ui.css`!)_

```css
/* Lesson-specific theater, game, lab & quiz styles (tokens & chrome inherited from mersel-ui.css) */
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
  animation: popIn 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.offline-chip {
  display: none;
  margin: 8px auto 0;
  max-width: fit-content;
  background: var(--mm-quo-soft);
  color: #185f40;
  border: 1.5px solid var(--mm-quo-border);
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
}
.offline-chip.show {
  display: block;
}

main {
  max-width: 980px;
  margin: auto;
  padding: 18px 14px 104px;
}
.section {
  margin-top: 28px;
  scroll-margin-top: 78px;
}
.sec-head {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.sec-head h2 {
  margin: 5px 0 0;
  font-size: clamp(20px, 4vw, 26px);
  line-height: 1.3;
}
.sec-head p {
  margin: 0;
  font-size: 12.5px;
  color: var(--muted);
  font-weight: 600;
}

/* Hero */
.hero {
  background: linear-gradient(145deg, #e4f4eb 0%, #fdf4dd 100%);
  border: 2px solid #d5e2d5;
  border-radius: 28px;
  padding: 22px 20px;
  box-shadow: var(--mm-shadow-card);
  display: grid;
  grid-template-columns: 1.3fr 0.9fr;
  gap: 16px;
  align-items: center;
}
.hero h1 {
  margin: 8px 0;
  font-size: clamp(26px, 5vw, 40px);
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
}
.hero-eq-showcase {
  background: #fff;
  border: 2px solid #d6e4d8;
  border-radius: 24px;
  padding: 18px 12px;
  text-align: center;
  box-shadow: 0 6px 0 #d3e1d5;
  direction: ltr;
}
.hero-eq-big {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: var(--font-num);
  font-weight: 700;
  font-size: clamp(34px, 6vw, 48px);
  line-height: 1;
}
.hero-tile {
  display: inline-grid;
  place-items: center;
  min-width: 54px;
  padding: 10px;
  border-radius: 16px;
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
  gap: 6px;
  margin-top: 14px;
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
}
.tabs::-webkit-scrollbar {
  display: none;
}
.tab {
  flex: 0 0 auto;
  min-height: 44px;
  padding: 7px 15px;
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
  border-radius: 20px;
  padding: 16px 10px;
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
  min-width: 58px;
  padding: 8px 13px;
  border-radius: 18px;
  font-family: var(--font-num);
  font-weight: 700;
  font-size: clamp(32px, 8vw, 50px);
  line-height: 1.05;
  background: #fff;
  border: 2px solid var(--line);
  box-shadow: 0 4px 0 var(--line);
  cursor: pointer;
  transition: transform 0.15s;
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
  font-size: clamp(24px, 6vw, 34px);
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
  font-size: clamp(26px, 6vw, 38px);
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
  padding: 9px 14px;
  border-radius: 14px;
  background: #fff;
  border: 2px dashed #e2cfa1;
  font-size: 13px;
  font-weight: 600;
  color: #4e4128;
  min-height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

/* Stepper */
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
  gap: 7px;
  flex-wrap: wrap;
}
.step-dot {
  width: 36px;
  height: 36px;
  border-radius: 11px;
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
  transform: scale(1.08);
}
.step-counter {
  font-family: var(--font-num);
  font-size: 14px;
  font-weight: 700;
  color: var(--brand);
  background: var(--brand-soft);
  padding: 5px 12px;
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
  gap: 12px;
  background: linear-gradient(135deg, #fff9e6, #fff2cc);
  border: 2px solid #f2cf78;
  border-radius: 18px;
  padding: 10px 14px;
  margin-bottom: 14px;
}
.mascot {
  width: 54px;
  height: 54px;
  flex: 0 0 54px;
  display: grid;
  place-items: center;
}
.mascot svg {
  width: 54px;
  height: 54px;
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
  border-radius: 20px;
  padding: 16px 12px;
  min-height: 220px;
  position: relative;
  overflow: hidden;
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
  font-size: 11px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 999px;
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
  font-size: 20px;
}

.pile-box {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 6px;
  padding: 12px;
  border-radius: 18px;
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
  gap: 9px;
  direction: ltr;
  margin-top: 8px;
}
.basket {
  background: #fff;
  border: 2px solid #cfd8cf;
  border-radius: 15px;
  padding: 8px;
  min-width: 86px;
  max-width: 136px;
  box-shadow: 0 3px 0 #d9dfd7;
}
.basket.compact {
  min-width: 70px;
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
  flex-wrap: wrap;
  gap: 8px;
  padding: 9px 15px;
  border-radius: 16px;
  background: var(--rem-soft);
  border: 2px dashed var(--mm-rem-border);
  color: #8e5305;
  font-size: 13px;
  font-weight: 700;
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
  padding: 12px 14px;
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
  gap: 8px;
  margin-bottom: 9px;
}
.compare-eq {
  font-family: var(--font-num);
  font-size: 20px;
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
  font-size: 15px;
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
  overflow: hidden;
}
.nl-svg {
  width: 100%;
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
  grid-template-columns: 1fr;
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
  font-size: clamp(24px, 5vw, 32px);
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
  font-size: 15px;
}
.split-rem {
  background: linear-gradient(90deg, #f5c249, #d67d12);
  color: #4f2e00;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-num);
  font-weight: 700;
  font-size: 15px;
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
  border-radius: 16px;
  padding: 8px 14px;
  min-width: 60px;
  font-family: var(--font-num);
  font-size: clamp(26px, 6vw, 38px);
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
  font-size: 26px;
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

.step-actions {
  display: grid;
  grid-template-columns: 1fr auto 1.35fr;
  gap: 9px;
  margin-top: 14px;
  align-items: center;
}

/* Game, Lab, Quiz & Rules */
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
  width: 40px;
  height: 40px;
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
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 12px;
}
.game-box {
  background: var(--mm-surface-muted);
  border: 2px solid var(--line);
  border-radius: 18px;
  padding: 12px;
  min-height: 150px;
  display: flex;
  flex-direction: column;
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
  grid-template-columns: 1fr 1fr;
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
  font-size: 12.5px;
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
  width: 44px;
  height: 44px;
  border-radius: 13px;
  background: #fff;
  border: 2px solid var(--line);
  box-shadow: 0 3px 0 var(--line);
  font-family: var(--font-num);
  font-size: 22px;
  font-weight: 700;
  color: var(--brand);
}
.num-ctrl input {
  width: 100%;
  max-width: 110px;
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
  gap: 6px;
  margin-top: 11px;
}
.preset-chip {
  min-height: 36px;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--soft);
  border: 1.5px solid var(--line);
  font-family: var(--font-num);
  font-size: 14px;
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
  font-size: clamp(28px, 7vw, 42px);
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
  min-height: 40px;
  padding: 6px 14px;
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
  padding: 14px;
  min-height: 110px;
  text-align: center;
}

.quiz-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}
.q-dots {
  display: flex;
  gap: 6px;
}
.q-dot {
  width: 28px;
  height: 10px;
  border-radius: 999px;
  background: #e8e2d3;
}
.q-dot.cur {
  background: var(--gold);
  width: 36px;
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
  padding: 4px 11px;
  border-radius: 999px;
  background: #fff0df;
  color: #b84f0d;
  border: 1.5px solid #f7c391;
}
.quiz-q-card {
  background: linear-gradient(180deg, #fdfbf6, #f4f0e4);
  border: 2px solid var(--line);
  border-radius: 20px;
  padding: 16px;
  text-align: center;
}
.quiz-prompt {
  font-size: clamp(16px, 3.8vw, 20px);
  font-weight: 700;
  margin: 0 0 10px;
}
.quiz-big-eq {
  font-family: var(--font-num);
  font-size: clamp(32px, 8vw, 46px);
  font-weight: 700;
  direction: ltr;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  flex-wrap: wrap;
}
.q-blank {
  display: inline-grid;
  place-items: center;
  min-width: 60px;
  height: 56px;
  padding: 0 12px;
  border-radius: 16px;
  border: 3px dashed var(--gold);
  background: #fff9e6;
  color: #9b6209;
}
.quiz-options {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-top: 14px;
}
.opt-btn {
  min-height: 58px;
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
  max-width: 280px;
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
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.pad-key {
  min-height: 50px;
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
  padding: 12px 14px;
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
  grid-template-columns: repeat(2, 1fr);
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

.bottom-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 120;
  background: rgba(255, 255, 255, 0.96);
  border-top: 2px solid var(--line);
  padding: 6px 8px calc(7px + env(safe-area-inset-bottom));
  display: none;
  justify-content: space-around;
}
.bnav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 5px;
  border-radius: 13px;
  text-decoration: none;
  color: var(--muted);
  font-size: 11px;
  font-weight: 700;
}
.bnav-item.active {
  background: var(--brand-soft);
  color: var(--brand);
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 300;
  background: rgba(22, 40, 32, 0.48);
  display: none;
  align-items: flex-end;
  justify-content: center;
  padding: 16px;
}
.modal-backdrop.open {
  display: flex;
}
.modal-sheet {
  background: #fff;
  border-radius: 24px;
  padding: 22px 20px;
  width: 100%;
  max-width: 440px;
  border: 2px solid var(--line);
  text-align: center;
}
.modal-steps {
  text-align: right;
  background: var(--soft);
  border-radius: 14px;
  padding: 12px 14px;
  font-size: 13px;
  line-height: 1.9;
  margin: 12px 0;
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

@media (max-width: 760px) {
  .hero {
    grid-template-columns: 1fr;
    text-align: center;
  }
  .hero-cta-row {
    justify-content: center;
  }
  .game-zone,
  .rules-grid {
    grid-template-columns: 1fr;
  }
  .bottom-nav {
    display: flex;
  }
}
@media (max-width: 480px) {
  .lab-inputs {
    grid-template-columns: 1fr;
  }
  .inst-label {
    display: none;
  }
}
```

#### Note on `public/lessons/division/assets/lesson.js`:

Inside `public/lessons/division/assets/lesson.js`, keep all existing functionality intact and make two clean refinements:

1. Update `buildLongDivisionHTML(a, b, animate = false)` to pass `hide-guide` inside the split subtraction comparison (`Step 5`) or keep interactive step mode inside the `"📐 القسمة المطوّلة"` tab of the **Number Lab**:
   ```javascript
   function buildLongDivisionHTML(a, b, animate = false, hideGuide = false) {
     const attr = hideGuide ? " hide-guide mode='complete'" : "";
     const animAttr = animate ? " data-enter='true'" : "";
     return `<division-artifact dividend="${a}" divisor="${b}" show-multiples${attr}${animAttr}></division-artifact>`;
   }
   ```
   (Inside Step 5 `remainder`, pass `buildLongDivisionHTML(a, b, true, true)` so the lesson's own stepper remains the single controller there, while inside the Number Lab's `house` view, pass `buildLongDivisionHTML(a, b, false, false)` so learners get the full step-by-step interactive `<division-artifact>`!)
2. Remove the duplicate runtime canvas icon generator (`createAppIconPng`) and reference `/assets/brand-mark.svg` in the manifest/PWA, plus refine the feedback text in `gameResult` and `submitQuizAnswer` from overly juvenile phrasing (`"يا بطل"`) to warm, encouraging educational copy (`"عمل ممتاز!"`, `"أحسنت! إجابة صحيحة"`).

---

### H. Updated PWA Manifest & Service Worker

#### File: `public/manifest.json`

```json
{
  "name": "Mersel Math — تعلّم الرياضيات",
  "short_name": "Mersel Math",
  "lang": "ar",
  "dir": "rtl",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#f9f6ee",
  "theme_color": "#1f5a45",
  "icons": [
    {
      "src": "/assets/brand-mark.svg",
      "sizes": "any",
      "type": "image/svg+xml",
      "purpose": "any maskable"
    }
  ]
}
```

#### File: `public/sw.js`

```javascript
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
```

---

## 4. How to Add Any Future Artifact (Multiplication, Fractions, Algebra)

Because `MerselArtifactBase` (`public/artifact/core/artifact-core.js`) owns the header, legend container, step dots, progress bar, `"👀 انظر هنا"` spotlight banner, Next/Prev/Replay controls, and complete-view toggle, a future artifact only needs:

1. A pure math module (e.g. `public/artifact/fractions/assets/fractions-math.js`).
2. A small Web Component extending `window.MerselArtifactBase`:
   ```javascript
   class FractionsArtifact extends window.MerselArtifactBase {
     computeModel() {
       /* return pure data model */
     }
     buildSteps(model) {
       /* return step objects with lookText, focusValue, chips, takeaway */
     }
     renderLegend(model) {
       /* return .mm-legend HTML */
     }
     renderStage(model, step, stepIdx, showFull) {
       /* render visual SVG/grid up to stepIdx */
     }
     renderExtras(model, stepIdx, showFull) {
       /* optional verification or summary */
     }
   }
   customElements.define("fractions-artifact", FractionsArtifact);
   ```
3. Include `/design-system/mersel-ui.css`, `/artifact/core/artifact-core.css`, and `/artifact/core/artifact-core.js` — guaranteeing 100% visual consistency across all future lessons.

---

## 5. Verification Commands (`.github/workflows/build.yml`)

After saving the files above and deleting obsolete `public/artifact/long-division/assets/reference.css`, verify everything passes:

```bash
node --check public/artifact/core/artifact-core.js
node --check public/artifact/long-division/assets/division-math.js
node --check public/artifact/long-division/assets/long-division.js
node tests/artifacts/long-division.test.mjs
npm install && npm run build
```
