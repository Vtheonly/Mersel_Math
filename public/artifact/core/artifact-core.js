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
