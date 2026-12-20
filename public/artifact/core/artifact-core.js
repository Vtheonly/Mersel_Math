(() => {
  "use strict";

  const icon = (name,size) => `<svg width="${size}" height="${size}" aria-hidden="true"><use href="/assets/lucide.svg#${name}"></use></svg>`;
  const MerselSymbols = {
    divisionMark: (size=20) => icon("Divide",size),
    longDivisionHouse: (size=22) => icon("Calculator",size),
  };

  // All lesson renderers use zero-based steps. A sequence can continue into another lesson.
  function moveStep(current, count, action, index) {
    if (action === "next") return (current + 1) % count;
    if (action === "prev") return Math.max(0,current - 1);
    if (action === "step") return Math.max(0,Math.min(count - 1,Number(index) || 0));
    return current;
  }
  window.MerselSteps = {moveStep};

  const RESET_STEP_ATTRS = new Set([
    "dividend",
    "divisor",
    "precision",
    "rounding",
  ]);

  const SPEED_FACTORS = {
    slow: { label: "بطيئة", factor: 1.8 },
    normal: { label: "عادية", factor: 1 },
    fast: { label: "سريعة", factor: 0.55 },
  };

  class MerselArtifactBase extends HTMLElement {
    constructor() {
      super();
      this.activeStep = 0;
      this.showComplete = false;
      this._stepCount = 1;
      this._triggerReplay = false;
      this._pendingRender = false;
      this._paused = false;
      this._speedKey = "normal";
      this._openPanel = null; // null | "why" | "whatif"

      this.addEventListener("click", (e) => {
        const actionBtn = e.target.closest("[data-ma-action]");
        if (actionBtn) {
          const action = actionBtn.dataset.maAction;
          if (action === "next") {
            this.activeStep =
              moveStep(this.activeStep,this._stepCount,"next");
            this.showComplete = false;
            this._paused = false;
            this._openPanel = null;
            this._triggerReplay = true;
          } else if (action === "prev") {
            this.activeStep = moveStep(this.activeStep,this._stepCount,"prev");
            this.showComplete = false;
            this._paused = false;
            this._openPanel = null;
            this._triggerReplay = true;
          } else if (action === "replay") {
            this._paused = false;
            this._triggerReplay = true;
          } else if (action === "restart") {
            this.activeStep = 0;
            this.showComplete = false;
            this._paused = false;
            this._openPanel = null;
            this._triggerReplay = true;
          } else if (action === "toggle-pause") {
            this._paused = !this._paused;
            const card = this.querySelector(".ma-card");
            if (card) card.classList.toggle("is-paused", this._paused);
            actionBtn.innerHTML = this._paused ? "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Play></use></svg> متابعة" : "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Pause></use></svg> إيقاف مؤقت";
            actionBtn.setAttribute("aria-pressed", String(this._paused));
            return;
          } else if (action === "toggle-why") {
            this._openPanel = this._openPanel === "why" ? null : "why";
          } else if (action === "toggle-whatif") {
            this._openPanel = this._openPanel === "whatif" ? null : "whatif";
          } else if (action === "toggle-mode") {
            this.showComplete = !this.showComplete;
            this._paused = false;
            if (!this.showComplete) this._triggerReplay = true;
          }
          this.render();
          return;
        }

        const dotBtn = e.target.closest("[data-ma-step]");
        if (dotBtn) {
          this.activeStep = moveStep(this.activeStep,this._stepCount,"step",dotBtn.dataset.maStep);
          this.showComplete = false;
          this._paused = false;
          this._openPanel = null;
          this._triggerReplay = true;
          this.render();
        }
      });

      this.addEventListener("change", (e) => {
        const speedSelect = e.target.closest("[data-ma-speed]");
        if (!speedSelect) return;
        const key = speedSelect.value;
        if (SPEED_FACTORS[key]) {
          this._speedKey = key;
          const card = this.querySelector(".ma-card");
          if (card) {
            card.style.setProperty(
              "--ma-dur-factor",
              String(SPEED_FACTORS[key].factor),
            );
          }
        }
      });

      this.addEventListener("keydown", (e) => {
        const tag = e.target?.tagName?.toLowerCase();
        if (tag === "input" || tag === "select" || tag === "textarea") return;
        if (this.showComplete || this.hasAttribute("hide-guide")) return;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          this.activeStep =
            moveStep(this.activeStep,this._stepCount,"next");
          this._paused = false;
          this._openPanel = null;
          this._triggerReplay = true;
          this.render();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          this.activeStep = moveStep(this.activeStep,this._stepCount,"prev");
          this._paused = false;
          this._openPanel = null;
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
      if (this.hasAttribute("data-enter")) this._triggerReplay = true;
      this.render();
    }

    attributeChangedCallback(name, oldVal, newVal) {
      if (!this.isConnected || oldVal === newVal) return;
      if (name === "mode") this.showComplete = newVal === "complete";
      if (name === "data-enter" && newVal !== null) this._triggerReplay = true;
      if (oldVal !== null && RESET_STEP_ATTRS.has(name)) {
        this.activeStep = 0;
        this._paused = false;
        this._openPanel = null;
        this._triggerReplay = true;
      }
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
    renderBridge() {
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
      const speedFactor = SPEED_FACTORS[this._speedKey].factor;

      const phaseBadge = step.phaseLabel
        ? `<span class="ma-phase-pill ${step.phaseKind || ""}">${step.phaseLabel}</span>`
        : "";

      const extraPanelHTML =
        this._openPanel === "why" && (step.whyText || step.hintText)
          ? `<div class="ma-callout-panel" role="region" aria-label="لماذا وتلميح">
               <strong><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Lightbulb></use></svg> لماذا نقوم بهذه الخطوة؟</strong>
               ${step.whyText || ""}${step.hintText ? `<br><small>تلميح: ${step.hintText}</small>` : ""}
             </div>`
          : this._openPanel === "whatif" && step.whatIfText
            ? `<div class="ma-callout-panel whatif" role="region" aria-label="ماذا يحدث لو">
                 <strong><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Microscope></use></svg> ماذا يحدث لو غيّرنا المعطيات؟</strong>
                 ${step.whatIfText}
               </div>`
            : "";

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
                  return `<button type="button" class="ma-step-dot ${cls}" data-ma-step="${idx}" aria-label="الخطوة ${idx + 1} من ${this._stepCount}" aria-selected="${idx === this.activeStep}">${idx + 1}</button>`;
                })
                .join("")}
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              ${phaseBadge}
              <span class="ma-progress-label">الخطوة ${this.activeStep + 1} من ${this._stepCount}</span>
            </div>
          </div>

          <div class="ma-progress-bar"><span style="width:${percent}%"></span></div>

          <div class="ma-look-banner">
            <span class="ma-look-pill"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Eye></use></svg> انظر هنا</span>
            <span class="ma-look-text">${step.lookText || ""}</span>
            ${step.focusValue ? `<span class="ma-look-focus">${step.focusValue}</span>` : ""}
          </div>

          <h4 class="ma-step-title">${step.title || ""}</h4>
          <p class="ma-step-desc">${step.description || ""}</p>

          ${
            step.chips && step.chips.length
              ? `<div class="ma-guide-math">
                  ${step.chips
                    .map(
                      (c) => `
                    <div class="ma-math-chip">
                      <small>${c.label}</small>
                      <strong>${c.expr}</strong>
                    </div>`,
                    )
                    .join("")}
                </div>`
              : ""
          }

          ${step.takeaway ? `<p class="ma-step-takeaway">${step.takeaway}</p>` : ""}

          <div class="ma-guide-tools">
            ${
              step.whyText || step.hintText
                ? `<button type="button" class="ma-mini-btn${this._openPanel === "why" ? " active" : ""}" data-ma-action="toggle-why"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Lightbulb></use></svg> لماذا؟ / تلميح</button>`
                : ""
            }
            ${
              step.whatIfText
                ? `<button type="button" class="ma-mini-btn${this._openPanel === "whatif" ? " active" : ""}" data-ma-action="toggle-whatif"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Microscope></use></svg> ماذا يحدث لو؟</button>`
                : ""
            }
            <button type="button" class="ma-mini-btn" data-ma-action="toggle-pause" aria-pressed="${this._paused}">${this._paused ? "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Play></use></svg> متابعة" : "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Pause></use></svg> إيقاف مؤقت"}</button>
            <label class="ma-speed-wrap">
              <span>سرعة الحركة</span>
              <select data-ma-speed aria-label="سرعة الحركة">
                ${Object.entries(SPEED_FACTORS)
                  .map(
                    ([k, v]) =>
                      `<option value="${k}"${k === this._speedKey ? " selected" : ""}>${v.label}</option>`,
                  )
                  .join("")}
              </select>
            </label>
          </div>

          ${extraPanelHTML}

          <div class="ma-controls">
            <button type="button" class="mm-btn mm-btn-secondary mm-btn-sm" data-ma-action="prev" ${this.activeStep === 0 ? "disabled" : ""}>→ السابق</button>
            <button type="button" class="mm-btn mm-btn-soft-blue mm-btn-sm" data-ma-action="replay" title="أعد هذه الخطوة"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#RotateCw></use></svg> أعد هذه الخطوة</button>
            ${
              this.activeStep > 0
                ? `<button type="button" class="mm-btn mm-btn-secondary mm-btn-sm" data-ma-action="restart" title="إعادة من البداية"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#RotateCcw></use></svg> البداية</button>`
                : ""
            }
            <button type="button" class="mm-btn mm-btn-primary mm-btn-sm" data-ma-action="next">${isLast ? "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#RotateCcw></use></svg> إعادة من البداية" : "التالي ←"}</button>
          </div>
        </section>`;

      this.innerHTML = `
        <section class="ma-card${this._paused ? " is-paused" : ""}" dir="rtl" style="--ma-dur-factor:${speedFactor}">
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
              ${!hideGuide ? `<button type="button" class="ma-mode-btn" data-ma-action="toggle-mode">${this.showComplete ? "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Target></use></svg> خطوة بخطوة" : "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#FileText></use></svg> الحل كاملاً"}</button>` : ""}
            </div>
          </header>

          <div class="ma-legend-wrap">${this.renderLegend(model)}</div>

          ${guideHTML}

          ${this.renderBridge(model, step, this.activeStep, showFull)}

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
