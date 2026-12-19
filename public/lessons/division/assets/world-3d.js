(() => {
  "use strict";

  const VIEW_PRESETS = {
    iso: { label: "منظور 3D", rotX: 14, rotY: -22 },
    front: { label: "أمامي 2D", rotX: 0, rotY: 0 },
    top: { label: "علوي", rotX: 52, rotY: 0 },
    side: { label: "جانبي", rotX: 8, rotY: -56 },
  };

  function paintBucketSVG(fillPct) {
    const clamped = Math.max(0, Math.min(100, fillPct));
    const liquidH = (clamped / 100) * 56;
    const liquidY = 88 - liquidH;
    return `
      <svg width="96" height="106" viewBox="0 0 96 106" aria-hidden="true">
        <path d="M18 30 Q48 8 78 30" fill="none" stroke="#5f7167" stroke-width="4" stroke-linecap="round"/>
        <path d="M16 30 L80 30 L74 92 Q48 99 22 92 Z" fill="#f3efe4" stroke="#172d24" stroke-width="3" stroke-linejoin="round"/>
        <clipPath id="mwBucketClip"><path d="M19 32 L77 32 L71 89 Q48 95 25 89 Z"/></clipPath>
        <rect x="14" y="${liquidY}" width="68" height="${liquidH + 10}" fill="#2a9166" clip-path="url(#mwBucketClip)"/>
        <ellipse cx="48" cy="30" rx="32" ry="6" fill="#fff" stroke="#172d24" stroke-width="2.5"/>
        <text x="48" y="65" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="14" font-weight="700" fill="#172d24">${Math.round(clamped)}%</text>
      </svg>`;
  }

  function mountBrickWall(container, initialOpts = {}) {
    const state = {
      totalBricks: 125,
      bricksPerRow: 12,
      completedRows: 10,
      showRemainder: true,
      showMissingGhosts: true,
      highlightRow: -1,
      mode: "build", // "build" | "paint"
      view: "iso",
      rotX: 14,
      rotY: -22,
      zoom: 1,
      allowModeSwitch: true,
      wallW: 6,
      wallH: 4,
      coverage: 8,
      hasWindow: false,
      coats: 1,
      litersUsed: 0,
      bucketPriceDzd: 1200,
      ...initialOpts,
    };

    function render() {
      const a = Math.max(0, Math.floor(Number(state.totalBricks) || 0));
      const b = Math.max(1, Math.min(40, Math.floor(Number(state.bricksPerRow) || 1)));
      const fullRows = Math.floor(a / b);
      const rem = a % b;
      const missing = rem > 0 ? b - rem : 0;
      const shownRows = Math.max(0, Math.min(fullRows, Number(state.completedRows) || 0));
      const usedBricks = shownRows * b;
      const leftBricks = a - usedBricks;
      const useCompact = a > 240 || b > 18;

      if (state.mode === "paint") {
        const w = Math.max(2, Math.min(10, Math.floor(state.wallW)));
        const h = Math.max(2, Math.min(7, Math.floor(state.wallH)));
        const cov = Math.max(2, Math.min(20, Math.floor(state.coverage)));
        const coats = state.coats === 2 ? 2 : 1;
        const winArea = state.hasWindow && w >= 3 && h >= 3 ? 2 : 0;
        const grossArea = w * h;
        const netSingle = Math.max(1, grossArea - winArea);
        const totalArea = netSingle * coats;
        const exactLiters = totalArea / cov;
        const bucketsNeeded = Math.ceil(exactLiters);
        state.litersUsed = Math.max(0, Math.min(bucketsNeeded, state.litersUsed));
        const paintedNow = Math.min(totalArea, state.litersUsed * cov);
        const remArea = Math.max(0, totalArea - paintedNow);
        const fillPct = bucketsNeeded > 0 ? ((bucketsNeeded - state.litersUsed) / bucketsNeeded) * 100 : 0;
        const winIdxSet = winArea === 2 ? new Set([w + 1, w + 2]) : new Set();

        const paintedSingle = Math.min(netSingle, paintedNow);
        let paintedCursor = 0;
        const sqs = Array.from({ length: grossArea }, (_, i) => {
          if (winIdxSet.has(i)) return `<span class="mw-sq window" title="نافذة">🪟</span>`;
          const isPainted = paintedCursor < paintedSingle;
          paintedCursor++;
          return `<span class="mw-sq${isPainted ? " painted" : ""}">1م²</span>`;
        }).join("");

        container.innerHTML = `
          <div class="mw-card" dir="rtl">
            <div class="mw-toolbar">
              <div class="mw-tabs">
                ${state.allowModeSwitch ? `<button type="button" class="mw-tab" data-mw-mode="build">🧱 بناء الجدار</button>` : ""}
                <button type="button" class="mw-tab active" data-mw-mode="paint">🎨 طلاء الجدار (المساحة)</button>
              </div>
              <span class="mm-badge">${w} × ${h} = ${grossArea} م²</span>
            </div>

            <div class="mw-paint-layout">
              <div class="mw-paint-grid" style="grid-template-columns:repeat(${w}, 28px)">${sqs}</div>
              <div class="mw-bucket-box">
                ${paintBucketSVG(fillPct)}
                <small style="font-weight:700;color:var(--mm-muted)">الباقي في الدلاء: ${Math.max(0, bucketsNeeded - state.litersUsed)} / ${bucketsNeeded} ل</small>
                <button type="button" class="mm-btn mm-btn-primary mm-btn-sm" data-mw-paint-step ${remArea === 0 ? "disabled" : ""}>
                  ${remArea === 0 ? "✓ اكتمل الطلاء" : `اسكب 1 لتر (+${cov} م²)`}
                </button>
                <button type="button" class="mm-btn mm-btn-secondary mm-btn-sm" data-mw-paint-reset>إعادة الطلاء</button>
              </div>
            </div>

            <div class="mw-stats">
              <div class="mw-stat"><small>المساحة الصافية</small><b>${totalArea} م²</b></div>
              <div class="mw-stat"><small>المطليّ الآن</small><b class="c-quo">${paintedNow} م²</b></div>
              <div class="mw-stat"><small>المتبقي</small><b class="c-rem">${remArea} م²</b></div>
              <div class="mw-stat"><small>الدلاء اللازمة</small><b class="c-dvs">${bucketsNeeded} لتر</b></div>
              <div class="mw-stat"><small>التكلفة (${state.bucketPriceDzd} دج/ل)</small><b>${bucketsNeeded * state.bucketPriceDzd} دج</b></div>
            </div>

            <div class="mw-sliders">
              <label class="mw-slider-field">عرض الجدار: <span class="mm-num">${w} م</span>
                <input type="range" min="2" max="10" value="${w}" data-mw-range="wallW">
              </label>
              <label class="mw-slider-field">ارتفاع الجدار: <span class="mm-num">${h} م</span>
                <input type="range" min="2" max="7" value="${h}" data-mw-range="wallH">
              </label>
              <label class="mw-slider-field">تغطية اللتر: <span class="mm-num">${cov} م²</span>
                <input type="range" min="2" max="16" value="${cov}" data-mw-range="coverage">
              </label>
              <label class="mw-slider-field" style="flex-direction:row;align-items:center;gap:6px">
                <input type="checkbox" ${state.hasWindow ? "checked" : ""} data-mw-toggle="hasWindow">
                طرح نافذة (2 م²)
              </label>
              <label class="mw-slider-field" style="flex-direction:row;align-items:center;gap:6px">
                <input type="checkbox" ${coats === 2 ? "checked" : ""} data-mw-toggle="coats">
                طبقتان من الطلاء (2×)
              </label>
            </div>

            <div class="mw-orchard-fb ok" style="font-size:12.5px">
              <b>العملية:</b> ${grossArea}${winArea ? ` − ${winArea} (نافذة)` : ""}${coats === 2 ? ` × 2 طبقتين` : ""} = <b>${totalArea} م²</b>
              &nbsp;|&nbsp; <span class="mm-num">${totalArea} ÷ ${cov} = ${exactLiters.toFixed(2).replace(/\.00$/, "")}</span> لتر
              ${bucketsNeeded > exactLiters ? `← نشتري <b>${bucketsNeeded} دلاء كاملة</b> حتى لا ينقصنا الطلاء!` : ""}
            </div>
          </div>`;
        return;
      }

      const rowsHTML = [];
      for (let rIdx = 0; rIdx < shownRows; rIdx++) {
        const isHi = state.highlightRow === rIdx;
        if (useCompact) {
          rowsHTML.push(`
            <div class="mw-brick-row${isHi ? " is-active-row" : ""}">
              <span class="mw-row-tag">#${rIdx + 1}</span>
              <div class="mw-course-bar">${b} طوبة</div>
            </div>`);
        } else {
          const bricks = Array.from(
            { length: b },
            (_, c) =>
              `<span class="mw-brick${(rIdx + c) % 2 ? " alt" : ""}" style="animation-delay:${Math.min(c * 18, 220)}ms"></span>`,
          ).join("");
          rowsHTML.push(`
            <div class="mw-brick-row${isHi ? " is-active-row" : ""}">
              <span class="mw-row-tag">#${rIdx + 1}</span>${bricks}
            </div>`);
        }
      }

      if (state.showRemainder && rem > 0) {
        if (useCompact) {
          rowsHTML.push(`
            <div class="mw-brick-row is-active-row">
              <span class="mw-row-tag">باقٍ</span>
              <div class="mw-course-bar" style="background:linear-gradient(160deg,#fbd160,#d48312);color:#4c2d02;border-color:#965704">
                ${rem} طوبات متبقية ${state.showMissingGhosts ? `(ينقص ${missing})` : ""}
              </div>
            </div>`);
        } else {
          const remBricks = Array.from(
            { length: rem },
            () => `<span class="mw-brick is-rem"></span>`,
          ).join("");
          const ghostBricks = state.showMissingGhosts
            ? Array.from(
                { length: missing },
                () => `<span class="mw-brick is-ghost" title="طوبة ناقصة لإكمال الصف"></span>`,
              ).join("")
            : "";
          rowsHTML.push(`
            <div class="mw-brick-row is-active-row">
              <span class="mw-row-tag">+</span>${remBricks}${ghostBricks}
            </div>`);
        }
      }

      const emptyNote =
        shownRows === 0 && !(state.showRemainder && rem > 0)
          ? `<div style="padding:26px 12px;font-weight:700;color:var(--mm-muted);text-align:center">لم نبْنِ أي صف بعد — اضغط «التالي» لترى الطوب يصعد إلى الجدار!</div>`
          : "";

      container.innerHTML = `
        <div class="mw-card" dir="rtl">
          <div class="mw-toolbar">
            <div class="mw-tabs">
              <button type="button" class="mw-tab active" data-mw-mode="build">🧱 بناء الجدار (3D)</button>
              ${state.allowModeSwitch ? `<button type="button" class="mw-tab" data-mw-mode="paint">🎨 طلاء الجدار</button>` : ""}
            </div>
            <div class="mw-tabs">
              ${Object.entries(VIEW_PRESETS)
                .map(
                  ([key, v]) =>
                    `<button type="button" class="mw-tab${state.view === key ? " active" : ""}" data-mw-view="${key}">${v.label}</button>`,
                )
                .join("")}
            </div>
          </div>

          <div class="mw-viewport">
            <div class="mw-wall-rig" style="transform:scale(${state.zoom}) rotateX(${state.rotX}deg) rotateY(${state.rotY}deg)">
              ${emptyNote}
              <div class="mw-wall-stack">${rowsHTML.join("")}</div>
              <div class="mw-ground" aria-hidden="true"></div>
            </div>
          </div>

          <div class="mw-sliders">
            <label class="mw-slider-field">تدوير الجدار: <span class="mm-num">${state.rotY}°</span>
              <input type="range" min="-60" max="60" value="${state.rotY}" data-mw-range="rotY">
            </label>
            <label class="mw-slider-field">التقريب / التكبير: <span class="mm-num">${Math.round(state.zoom * 100)}%</span>
              <input type="range" min="0.7" max="1.25" step="0.05" value="${state.zoom}" data-mw-range="zoom">
            </label>
          </div>

          <div class="mw-stats">
            <div class="mw-stat"><small>الطوب الكلي</small><b class="c-div">${a}</b></div>
            <div class="mw-stat"><small>المستعمل الآن</small><b class="c-quo">${usedBricks}</b></div>
            <div class="mw-stat"><small>المتبقي</small><b class="c-rem">${leftBricks}</b></div>
            <div class="mw-stat"><small>الصفوف الكاملة</small><b class="c-quo">${shownRows} / ${shownRows ? fullRows : "؟"}</b></div>
            <div class="mw-stat"><small>في كل صف</small><b class="c-dvs">${b}</b></div>
            ${rem > 0 && state.showRemainder ? `<div class="mw-stat"><small>لإكمال الصف</small><b class="c-over">+${missing}</b></div>` : ""}
          </div>
        </div>`;
    }

    function onClick(e) {
      const modeBtn = e.target.closest("[data-mw-mode]");
      if (modeBtn) {
        state.mode = modeBtn.dataset.mwMode;
        render();
        return;
      }
      const viewBtn = e.target.closest("[data-mw-view]");
      if (viewBtn) {
        const key = viewBtn.dataset.mwView;
        if (VIEW_PRESETS[key]) {
          state.view = key;
          state.rotX = VIEW_PRESETS[key].rotX;
          state.rotY = VIEW_PRESETS[key].rotY;
          render();
        }
        return;
      }
      if (e.target.closest("[data-mw-paint-step]")) {
        state.litersUsed += 1;
        render();
        return;
      }
      if (e.target.closest("[data-mw-paint-reset]")) {
        state.litersUsed = 0;
        render();
      }
    }

    function onInput(e) {
      const r = e.target.closest("[data-mw-range]");
      if (r) {
        const key = r.dataset.mwRange;
        state[key] = Number(r.value);
        if (key === "wallW" || key === "wallH" || key === "coverage") {
          state.litersUsed = 0;
        }
        render();
        return;
      }
      const t = e.target.closest("[data-mw-toggle]");
      if (t) {
        const key = t.dataset.mwToggle;
        if (key === "coats") state.coats = t.checked ? 2 : 1;
        else state[key] = t.checked;
        state.litersUsed = 0;
        render();
      }
    }

    container.addEventListener("click", onClick);
    container.addEventListener("input", onInput);
    render();

    return {
      update(patch = {}) {
        Object.assign(state, patch);
        render();
      },
      getState: () => ({ ...state }),
      destroy() {
        container.removeEventListener("click", onClick);
        container.removeEventListener("input", onInput);
      },
    };
  }

  function mountOrchard(container, initialOpts = {}) {
    const total = Math.max(1, Math.floor(initialOpts.total || 47));
    const baskets = Math.max(2, Math.min(12, Math.floor(initialOpts.baskets || 6)));
    const state = {
      total,
      baskets,
      counts: Array(baskets).fill(0),
      feedback: null, // { kind: 'ok'|'warn'|'err', msg, overIdx, underIdx }
    };

    const placed = () => state.counts.reduce((s, n) => s + n, 0);
    const remaining = () => Math.max(0, state.total - placed());

    function checkDistribution() {
      const min = Math.min(...state.counts);
      const max = Math.max(...state.counts);
      const rem = remaining();
      const targetQ = Math.floor(state.total / state.baskets);
      const targetR = state.total % state.baskets;

      if (max !== min) {
        const overIdx = state.counts.indexOf(max);
        const underIdx = state.counts.indexOf(min);
        const diff = max - min;
        state.feedback = {
          kind: "err",
          overIdx,
          underIdx,
          msg: `انظر! السلة #${overIdx + 1} تحتوي على ${diff} ${diff === 1 ? "تفاحة أكثر" : "تفاحات أكثر"} من السلة #${underIdx + 1}. خذ تفاحة من #${overIdx + 1} وضعها في #${underIdx + 1} ليصبح التوزيع متساوياً!`,
        };
      } else if (rem >= state.baskets) {
        state.feedback = {
          kind: "warn",
          overIdx: -1,
          underIdx: -1,
          msg: `رائع! كل السلال متساوية الآن (${min} لكل سلة)، لكن ما زال لدينا ${rem} تفاحات تكفي لإضافة تفاحة واحدة لكل سلة!`,
        };
      } else if (min === targetQ && rem === targetR) {
        state.feedback = {
          kind: "ok",
          overIdx: -1,
          underIdx: -1,
          msg: `أحسنت! توزيع عادل ومتساوٍ: ${state.baskets} سلال × ${targetQ} تفاحات${targetR > 0 ? ` + باقي ${targetR}` : ""} = ${state.total}.`,
        };
      }
      render();
    }

    function render() {
      const rem = remaining();
      const fb = state.feedback;
      const cards = state.counts
        .map((cnt, idx) => {
          const cls =
            fb?.kind === "ok"
              ? "is-balanced"
              : fb?.overIdx === idx
                ? "is-over"
                : fb?.underIdx === idx
                  ? "is-under"
                  : "";
          const dots = Array.from(
            { length: Math.min(cnt, 20) },
            () => `<span aria-hidden="true">🍎</span>`,
          ).join("");
          return `
            <div class="mw-obasket ${cls}" data-ob-add="${idx}" role="button" tabindex="0" aria-label="أضف تفاحة للسلة ${idx + 1} (الحالي ${cnt})">
              <div class="mw-obasket-head"><span>#${idx + 1}</span><span class="c-quo">${cnt}</span></div>
              <div class="mw-obasket-dots">${dots || `<small style="color:var(--mm-muted)">فارغة</small>`}</div>
              <button type="button" class="mw-obasket-minus" data-ob-rem="${idx}" ${cnt === 0 ? "disabled" : ""}>− 1 إعادة</button>
            </div>`;
        })
        .join("");

      container.innerHTML = `
        <div class="mw-card" dir="rtl">
          <div class="mw-toolbar">
            <span class="mm-badge">🌳 البستان: التوزيع بالتساوي (${state.total} ÷ ${state.baskets})</span>
            <span class="mm-badge mm-badge-warm">المتبقي بالصندوق: <b class="mm-num">${rem}</b></span>
          </div>

          <p style="margin:0;font-size:12.5px;color:var(--mm-ink-soft)">اضغط على أي سلة لإضافة تفاحة فيها، أو استخدم زر «جولة متساوية» لإعطاء كل سلة تفاحة واحدة.</p>

          <div class="mw-orchard-baskets">${cards}</div>

          <div class="mw-toolbar" style="justify-content:center">
            <button type="button" class="mm-btn mm-btn-soft-blue mm-btn-sm" data-ob-round ${rem < state.baskets ? "disabled" : ""}>+1 لكل سلة (جولة متساوية)</button>
            <button type="button" class="mm-btn mm-btn-primary mm-btn-sm" data-ob-check>تحقّق من التوزيع</button>
            <button type="button" class="mm-btn mm-btn-secondary mm-btn-sm" data-ob-reset>↺ تفريغ السلال</button>
          </div>

          ${fb ? `<div class="mw-orchard-fb ${fb.kind}" role="status">${fb.msg}</div>` : ""}
        </div>`;
    }

    function onClick(e) {
      const remBtn = e.target.closest("[data-ob-rem]");
      if (remBtn) {
        e.stopPropagation();
        const idx = Number(remBtn.dataset.obRem);
        if (state.counts[idx] > 0) {
          state.counts[idx] -= 1;
          state.feedback = null;
          render();
        }
        return;
      }
      const addCard = e.target.closest("[data-ob-add]");
      if (addCard) {
        const idx = Number(addCard.dataset.obAdd);
        if (remaining() > 0) {
          state.counts[idx] += 1;
          state.feedback = null;
          render();
        }
        return;
      }
      if (e.target.closest("[data-ob-round]")) {
        if (remaining() >= state.baskets) {
          state.counts = state.counts.map((c) => c + 1);
          state.feedback = null;
          render();
        }
        return;
      }
      if (e.target.closest("[data-ob-check]")) {
        checkDistribution();
        return;
      }
      if (e.target.closest("[data-ob-reset]")) {
        state.counts = Array(state.baskets).fill(0);
        state.feedback = null;
        render();
      }
    }

    container.addEventListener("click", onClick);
    render();

    return {
      destroy() {
        container.removeEventListener("click", onClick);
      },
    };
  }

  window.MerselWorld = { mountBrickWall, mountOrchard };
})();
