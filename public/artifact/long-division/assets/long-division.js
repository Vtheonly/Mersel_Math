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
