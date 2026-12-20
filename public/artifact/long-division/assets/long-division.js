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
    groupRange = null,
    groupClass = "",
  ) {
    const chars = String(value).split("");
    const safeStart = clamp(start, 0, Math.max(0, columns - chars.length));

    let groupBox = "";
    if (groupRange && groupRange[1] >= groupRange[0]) {
      const gStart = clamp(groupRange[0], 0, columns - 1);
      const gEnd = clamp(groupRange[1], gStart, columns - 1);
      const span = gEnd - gStart + 1;
      groupBox = `<span class="da-focus-band da-group-hl ${groupClass}" style="grid-column:${gStart + 2}/span ${span}" aria-hidden="true"></span>`;
    }

    const cells = chars
      .map((ch, idx) => {
        const colPos = safeStart + idx;
        const cls =
          colPos === highlightIdx && digitClass ? ` ${digitClass}` : "";
        const focused = groupRange && colPos >= groupRange[0] && colPos <= groupRange[1];
        return `<span class="da-digit${focused ? " is-focus" : ""}${cls}" style="grid-column:${colPos + 2}">${ch}</span>`;
      })
      .join("");

    const signCell = sign
      ? `<span class="da-sign" style="grid-column:${safeStart + 1}">${sign}</span>`
      : "";

    return `<div class="da-row ${kind}" style="--cols:${columns}">${groupBox}${signCell}${cells}</div>`;
  }

  function ruleHTML(start, length, columns) {
    const safeStart = clamp(start, 0, Math.max(0, columns - 1));
    const safeLength = clamp(length, 1, columns - safeStart);
    return `<div class="da-row da-rule-row" style="--cols:${columns}"><span class="da-rule" style="grid-column:${safeStart + 2}/span ${safeLength}"></span></div>`;
  }

  function renderVisualGroups(currentVal, divisorVal, qDigit, remVal) {
    const curN = Number(currentVal);
    const dvsN = Number(divisorVal);
    const qN = Number(qDigit);
    const remN = Number(remVal);

    if (
      !Number.isFinite(curN) ||
      !Number.isFinite(dvsN) ||
      dvsN <= 0 ||
      qN > 10 ||
      dvsN > 20
    ) {
      const usedPct = curN > 0 ? Math.round(((qN * dvsN) / curN) * 100) : 0;
      const remPct = curN > 0 ? Math.max(0, 100 - usedPct) : 0;
      return `
        <div class="da-bridge-bar-wrap" dir="ltr">
          <div class="da-bridge-bar">
            <span class="used" style="width:${usedPct}%">${qN} × ${dvsN} = ${qN * dvsN}</span>
            ${remN > 0 ? `<span class="rem" style="width:${Math.max(12, remPct)}%">+${remN}</span>` : ""}
          </div>
        </div>`;
    }

    const rows = Array.from({ length: qN }, (_, rIdx) => {
      const dots = Array.from(
        { length: dvsN },
        () => `<i class="da-bdot"></i>`,
      ).join("");
      return `<div class="da-bgroup"><small>#${rIdx + 1}</small><span>${dots}</span></div>`;
    }).join("");

    const remDots =
      remN > 0
        ? `<div class="da-bgroup is-rem"><small>باقٍ ${remN}</small><span>${Array.from({ length: remN }, () => `<i class="da-bdot rem"></i>`).join("")}${Array.from({ length: Math.min(dvsN - remN, 12) }, () => `<i class="da-bdot ghost" title="ناقص لإكمال مجموعة"></i>`).join("")}</span></div>`
        : "";

    return `<div class="da-bgroups" dir="ltr">${rows}${remDots}</div>`;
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
        "kicker",
        "mode",
        "hide-guide",
        "data-enter",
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
      const firstStep = m.intSteps[0];
      const firstTarget = firstStep
        ? firstStep.currentDisplay
        : m.aText;

      steps.push({
        type: "setup",
        phaseLabel: "شبه محسوس ← مجرد",
        phaseKind: "semi-concrete",
        revealIntCount: 0,
        revealDecCount: 0,
        title: "تهيئة العملية: نختار أول مجموعة كافية من اليسار",
        lookText: m.skipped
          ? `الرقم ${m.skipped} أصغر من ${m.bText}، لذلك نضمّ الأرقام معاً لنبدأ بالمجموعة ${firstTarget} (مظلّلة بإطار واحد!).`
          : `نبدأ بأعلى منزلة في اليسار من المقسوم (${m.aText}) لأن قيمتها المكانية هي الأكبر.`,
        focusValue: firstStep
          ? `${firstTarget} ÷ ${m.bText}`
          : `${m.aText} ÷ ${m.bText}`,
        description: `نضع المقسوم <b class="c-div mm-num">${m.aText}</b> على اليسار والمقسوم عليه <b class="c-dvs mm-num">${m.bText}</b> داخل بيت القسمة.`,
        chips: [
          { label: "المقسوم", expr: m.aText },
          { label: "حجم المجموعة", expr: m.bText },
        ],
        takeaway:
          "في القسمة المطوّلة نجمع أكبر عدد من المجموعات أولاً (بدءاً من اليسار) لكي نختصر الحساب.",
        whyText: m.skipped
          ? `لا يمكن تشكيل مجموعة واحدة كاملة من ${m.bText} انطلاقاً من ${m.skipped} فقط، لذلك دمجنا المنزلة التالية لتصبح ${firstTarget}.`
          : `نبدأ من أكبر منزلة لأن تقسيم المئات قبل الآحاد يجعل العملية أسرع وأوضح.`,
        hintText: `هل ${firstTarget} أكبر من أو يساوي ${m.bText}؟ نعم، لذلك يمكننا البدء!`,
        whatIfText: `لو زاد المقسوم عليه ليصبح أكبر من ${m.aText} كله، فسيكون الحاصل الصحيح 0 والباقي هو ${m.aText} نفسه.`,
      });

      m.intSteps.forEach((st, idx) => {
        const isLastInt = idx === m.intSteps.length - 1;
        const tooSmall = st.quotientDigit === "0";
        const groupText = st.currentDisplay;
        const nextAction =
          st.nextDigit !== null
            ? `بقي لدينا <b class="mm-num">${st.remainderDisplay}</b>؛ في الخطوة التالية نُنزل الرقم <b class="c-div mm-num">${st.nextDigit}</b> بجانبه.`
            : m.precision > 0
              ? `انتهت المنازل الصحيحة وبقي <b class="mm-num">${st.remainderDisplay}</b>؛ نضع الفاصلة العشرية ونحوّل الباقي إلى أعشار.`
              : `انتهت أرقام المقسوم! الباقي النهائي هو <b class="c-rem mm-num">${st.remainderDisplay}</b> (أصغر من ${m.bText}).`;

        steps.push({
          type: "int-step",
          phaseLabel: `منزلة ${st.placeLabel}`,
          phaseKind: "abstract",
          intIdx: idx,
          revealIntCount: idx + 1,
          revealDecCount: 0,
          highlightFactor: Number(st.quotientDigit),
          title: tooSmall
            ? `الخطوة ${idx + 1}: ${groupText} أصغر من ${m.bText}`
            : `الخطوة ${idx + 1}: نقسم المجموعة ${groupText} على ${m.bText}`,
          lookText: tooSmall
            ? `المجموعة ${groupText} لا تكفي لصنع مجموعة واحدة من ${m.bText}، فنضع 0 لحفظ منزلة ${st.placeLabel}.`
            : st.isFirst && st.fromSkipped
              ? `انظر إلى الإطار حول (${groupText}) معاً في أعلى المقسوم! أكبر مضاعف لـ ${m.bText} لا يتجاوزه هو ${st.productDisplay}.`
              : `انظر إلى السطر المظلّل (${groupText}): كم مجموعة كاملة من ${m.bText} داخله؟ (${st.quotientDigit} مجموعات = ${st.productDisplay}).`,
          focusValue: `${groupText} ÷ ${m.bText} → ${st.quotientDigit}`,
          description: tooSmall
            ? `بما أن <b class="mm-num">${groupText} &lt; ${m.bText}</b>، نكتب <b class="c-quo mm-num">0</b> في خانة ${st.placeLabel} بالحاصل حتى لا تتبدل أماكن الأرقام الأخرى.`
            : `نسأل: كم مرة يتّسع <b class="c-dvs mm-num">${m.bText}</b> داخل <b class="c-div mm-num">${groupText}</b>؟ الجواب <b class="c-quo mm-num">${st.quotientDigit}</b>، ثم نطرح <b class="mm-num">${groupText} − ${st.productDisplay} = ${st.remainderDisplay}</b>.`,
          chips: [
            {
              label: "نضرب",
              expr: `${m.bText} × ${st.quotientDigit} = ${st.productDisplay}`,
            },
            {
              label: "نطرح",
              expr: `${groupText} − ${st.productDisplay} = ${st.remainderDisplay}`,
            },
          ],
          takeaway:
            isLastInt && m.precision === 0
              ? `اكتملت القسمة الصحيحة: الحاصل <b class="c-quo mm-num">${m.integerQuotient}</b> والباقي <b class="c-rem mm-num">${m.integerRemainder}</b>.`
              : nextAction,
          whyText: tooSmall
            ? `ترك هذه الخانة فارغة يحرّف قيمة الأرقام التي تسبقها (مثلاً يتحوّل 1104 إلى 114 وهذا خطأ!).`
            : `نطرح ${st.productDisplay} من ${groupText} لنعرف ما لم نوزّعه بعد في منزلة ${st.placeLabel}.`,
          hintText: `لو اخترنا ${Number(st.quotientDigit) + 1} بدل ${st.quotientDigit}، سيصبح الضرب ${(BigInt(m.bText) * (BigInt(st.quotientDigit) + 1n)).toString()} وهو أكبر من ${groupText}!`,
          whatIfText: `في حال أخطأنا واخترنا عدداً أصغر، سيبقى باقٍ أكبر من أو يساوي ${m.bText}، وهي علامة على وجود مجموعة أخرى لم نحسبها.`,
        });
      });

      if (m.intSteps.length === 0) {
        steps.push({
          type: "too-small",
          phaseLabel: "ملاحظة بصرية",
          phaseKind: "semi-concrete",
          revealIntCount: 0,
          revealDecCount: 0,
          title: "المقسوم أصغر من المقسوم عليه",
          lookText: `العدد (${m.aText}) لا يكفي حتى لمجموعة واحدة من ${m.bText}.`,
          focusValue: `${m.aText} < ${m.bText}`,
          description: `لا توجد أي مجموعة كاملة، لذلك الحاصل الصحيح <b class="c-quo mm-num">0</b> والباقي <b class="c-rem mm-num">${m.aText}</b>.`,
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
          phaseLabel: `عشريات · منزلة ${ds.place}`,
          phaseKind: "abstract",
          decIdx: dIdx,
          revealIntCount: m.intSteps.length,
          revealDecCount: dIdx + 1,
          highlightFactor: Number(ds.quotientDigit),
          title: `المنزلة العشرية ${ds.place}: نُحوّل الباقي إلى أجزاء أصغر`,
          lookText: `قسمنا الباقي (${ds.before}) إلى 10 أجزاء أصغر فصار ${ds.current}، ثم وزّعناه على ${m.bText}.`,
          focusValue: `${ds.current} ÷ ${m.bText} → .${ds.quotientDigit}`,
          description: `نضرب الباقي <b class="mm-num">${ds.before}</b> في 10 ليعطي <b class="mm-num">${ds.current}</b>، ثم: <b class="mm-num">${m.bText} × ${ds.quotientDigit} = ${ds.product}</b>.`,
          chips: [
            { label: "توسيع", expr: `${ds.before} × 10 = ${ds.current}` },
            {
              label: "الباقي الجديد",
              expr: `${ds.current} − ${ds.product} = ${ds.remainder}`,
            },
          ],
          takeaway: `الرقم العشري ${ds.place} في الحاصل هو <b class="c-quo mm-num">${ds.quotientDigit}</b>.`,
          whyText: `بما أن الباقي أصغر من ${m.bText}، نجزّئ كل وحدة إلى 10 أجزاء متساوية (أعشار، ثم أجزاء من مئة...).`,
        });
      });

      if (steps.length > 1) {
        steps.push({
          type: "verify",
          phaseLabel: "التحقق العكسي",
          phaseKind: "verify",
          revealIntCount: m.intSteps.length,
          revealDecCount: m.decimalSteps.length,
          title: "النتيجة النهائية والتحقق الإقليدي",
          lookText:
            "انظر إلى التحقق أسفل البطاقة: نضرب حجم المجموعة في عدد المجموعات ثم نضيف الباقي لنعود إلى الأصل.",
          focusValue: m.quotientDisplay,
          description: `حصلنا على الناتج <b class="c-quo mm-num">${m.quotientDisplay}</b>. للتأكد نتحقق بالضرب ثم الجمع.`,
          chips: [{ label: "علاقة التحقق", expr: m.verificationEquation }],
          takeaway:
            m.roundingNote ||
            "القاعدة الذهبية: الباقي يجب أن يبقى دائماً أصغر من المقسوم عليه.",
          whyText: "الضرب هو العملية العكسية للقسمة؛ إذا عدنا إلى المقسوم الأصلي فحلّنا سليم 100%.",
        });
      }

      return steps;
    }

    renderBridge(m, step, _stepIdx, showFull) {
      if (showFull || m.intSteps.length === 0) return "";
      if (step.type === "setup") {
        const firstSt = m.intSteps[0];
        return `
          <div class="da-bridge">
            <div class="da-bridge-head">
              <span><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Puzzle></use></svg> ترجمة صورية للخطوة الأولى</span>
              <small>المجموعة المستهدفة: <b class="mm-num c-div">${firstSt.currentDisplay}</b> (بدلاً من النظر إلى رقم واحد معزول)</small>
            </div>
            ${renderVisualGroups(
              firstSt.currentNum,
              m.divisor,
              firstSt.quotientDigit,
              firstSt.remainderNum,
            )}
          </div>`;
      }
      if (step.type === "int-step") {
        const st = m.intSteps[step.intIdx];
        if (!st) return "";
        return `
          <div class="da-bridge">
            <div class="da-bridge-head">
              <span><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Puzzle></use></svg> ترجمة صورية — منزلة ${st.placeLabel}</span>
              <small><b class="mm-num">${st.currentDisplay}</b> ÷ <b class="mm-num">${m.bText}</b> = <b class="mm-num c-quo">${st.quotientDigit}</b> مجموعات ${st.remainderNum > 0n ? `وباقٍ <b class="mm-num c-rem">${st.remainderDisplay}</b>` : "(تامة)"}</small>
            </div>
            ${renderVisualGroups(
              st.currentNum,
              m.divisor,
              st.quotientDigit,
              st.remainderNum,
            )}
          </div>`;
      }
      return "";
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

      let origGroupRange = null;
      let origGroupClass = "";
      let origBringIdx = -1;

      if (!showFull && m.intSteps.length > 0) {
        if (step.type === "setup") {
          const f = m.intSteps[0];
          origGroupRange = [f.groupStart, f.groupEnd];
          origGroupClass = "is-preview";
        } else if (activeIntIdx >= 0) {
          const cur = m.intSteps[activeIntIdx];
          if (cur.isFirst) {
            origGroupRange = [cur.groupStart, cur.groupEnd];
            origGroupClass = "is-active";
          } else {
            origBringIdx = cur.index;
          }
        }
      }

      const workRows = [
        rowHTML(
          m.digits,
          0,
          m.columns,
          "da-original",
          "",
          origBringIdx,
          "is-bring",
          origGroupRange,
          origGroupClass,
        ),
      ];

      if (m.skipped && revealInt === 0 && m.intSteps.length > 0) {
        workRows.push(
          `<div class="da-work-note">الرقم <b class="mm-num">${m.skipped}</b> أصغر من <b class="mm-num">${m.bText}</b>؛ نضمّ إليه الرقم التالي لنقرأ <b class="mm-num">${m.intSteps[0].currentDisplay}</b> معاً.</div>`,
        );
      }

      for (let i = 0; i < revealInt; i++) {
        const st = m.intSteps[i];
        const isCurrent = i === activeIntIdx;
        workRows.push(
          rowHTML(
            st.productDisplay,
            st.productStart,
            m.columns,
            `da-subtract${isCurrent ? " is-active" : ""}`,
            "−",
          ),
        );
        workRows.push(ruleHTML(st.ruleStart, st.ruleLength, m.columns));

        const next = m.intSteps[i + 1];
        if (next && i + 1 < revealInt) {
          const isNextActive = i + 1 === activeIntIdx;
          const nextGroup = isNextActive
            ? [next.currentStart, next.index]
            : null;
          workRows.push(
            rowHTML(
              next.currentDisplay,
              next.currentStart,
              m.columns,
              `da-brought${isNextActive ? " is-active" : ""}`,
              "",
              next.index,
              isNextActive ? "just-down" : "",
              nextGroup,
              "is-active",
            ),
          );
        } else if (!next && showFinalRem) {
          workRows.push(
            rowHTML(
              st.remainderDisplay,
              st.remainderStart,
              m.columns,
              `da-remainder${isCurrent ? " is-active" : ""}`,
            ),
          );
        } else {
          workRows.push(
            rowHTML(
              st.remainderDisplay,
              st.remainderStart,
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
          ? "0"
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
        <div class="da-operation" style="--digits:${m.columns};--answer:${Math.max(m.bText.length, m.quotientPlain.length, m.quotientDisplay.length)}">
          <div class="da-work">
            <div class="da-work-label">المقسوم</div>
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
              </div>`,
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
              </span>`,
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
