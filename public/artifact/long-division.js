(() => {
  "use strict";

  const DIGITS = /^\d+$/;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function rowHTML(value, start, columns, kind = "", sign = "") {
    const chars = String(value).split("");
    const safeStart = clamp(start, 0, Math.max(0, columns - chars.length));
    const cells = chars.map((char, index) =>
      '<span class="da-digit" style="grid-column:' + (safeStart + index + 2) + '">' + char + '</span>'
    ).join("");
    const signCell = sign
      ? '<span class="da-sign" style="grid-column:' + (safeStart + 1) + '">' + sign + '</span>'
      : "";
    return '<div class="da-row ' + kind + '" style="--cols:' + columns + '">' + signCell + cells + '</div>';
  }

  function ruleHTML(start, length, columns) {
    const safeStart = clamp(start, 0, Math.max(0, columns - 1));
    const safeLength = clamp(length, 1, columns - safeStart);
    return '<div class="da-row da-rule-row" style="--cols:' + columns + '"><span class="da-rule" style="grid-column:' +
      (safeStart + 2) + '/span ' + safeLength + '"></span></div>';
  }

  function calculate(dividendText, divisorText, precision) {
    const dividend = BigInt(dividendText);
    const divisor = BigInt(divisorText);
    const digits = dividend.toString();
    let remainder = 0n;
    let started = false;
    let skipped = "";
    const steps = [];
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
      // Preserve every place-value column that has already been brought down.
      // Example: after 19 - 18, bringing down 8 is written as 018, not 18.
      const currentText = current.toString().padStart(index + 1, "0");

      steps.push({
        index,
        currentText,
        start: index - currentText.length + 1,
        productText: product.toString().padStart(currentText.length, "0"),
        remainder: remainder.toString(),
        quotientDigit: quotientDigit.toString()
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
        remainder: remainder.toString()
      });
      if (place === precision - 1) remainderAtPrecision = remainder;
    }

    const fraction = decimalDigits.join("");
    const scaledQuotient = BigInt(integerQuotient) * (10n ** BigInt(precision)) +
      (fraction ? BigInt(fraction) : 0n);
    return {
      dividend, divisor, digits, steps, skipped,
      integerQuotient, integerRemainder,
      decimalSteps, fraction, remainderAtPrecision,
      scaledQuotient, precision
    };
  }

  class DivisionArtifact extends HTMLElement {
    static get observedAttributes() {
      return ["dividend", "divisor", "precision", "rounding", "show-multiples", "title"];
    }

    connectedCallback() { this.render(); }
    attributeChangedCallback() {
      if (this.isConnected) this.render();
    }

    renderError(message) {
      this.innerHTML = '<div class="da-error" role="alert">' + message + '</div>';
    }

    render() {
      const aText = (this.getAttribute("dividend") || "578").trim();
      const bText = (this.getAttribute("divisor") || "5").trim();

      if (!DIGITS.test(aText) || !DIGITS.test(bText)) {
        this.renderError("اكتب المقسوم والمقسوم عليه بأرقام صحيحة غير سالبة.");
        return;
      }

      const a = BigInt(aText);
      const b = BigInt(bText);
      if (b === 0n) {
        this.renderError("لا يمكن القسمة على صفر. اختر مقسوماً عليه أكبر من صفر.");
        return;
      }

      const precision = clamp(Number.parseInt(this.getAttribute("precision") || "0", 10) || 0, 0, 12);
      const rounding = ["down", "nearest", "up"].includes(this.getAttribute("rounding"))
        ? this.getAttribute("rounding") : "down";
      const title = this.getAttribute("title") || "القسمة المطوّلة";
      const result = calculate(
        aText.replace(/^0+(?=\d)/, ""),
        bText.replace(/^0+(?=\d)/, ""),
        precision
      );
      const q = result.integerQuotient;
      const r = result.integerRemainder;
      const columns = result.digits.length;
      const quotientPlain = precision ? q + "." + result.fraction : q;
      const scaled = 10n ** BigInt(precision);
      const truncated = result.scaledQuotient;
      const roundRemainder = result.remainderAtPrecision;
      let displayedScaled = truncated;
      let roundingNote = "";

      if (precision && rounding === "nearest" && roundRemainder > 0n) {
        const guardDigit = (roundRemainder * 10n) / b;
        if (guardDigit >= 5n) displayedScaled += 1n;
        roundingNote = "ننظر إلى الرقم التالي بعد " + precision + " منازل لتحديد التقريب لأقرب قيمة.";
      } else if (precision && rounding === "up" && roundRemainder > 0n) {
        displayedScaled += 1n;
        roundingNote = "قرّبنا إلى الأعلى عند " + precision + " منازل عشرية.";
      } else if (precision && rounding === "down") {
        roundingNote = "احتفظنا بالأرقام حتى " + precision + " منازل دون رفع آخر منزلة.";
      }

      const quotientDisplay = precision
        ? (displayedScaled / scaled).toString() + "." +
          (displayedScaled % scaled).toString().padStart(precision, "0")
        : q;

      const workRows = [rowHTML(result.digits, 0, columns, "da-original")];

      if (result.skipped) {
        workRows.push('<div class="da-work-note">ننظر إلى ' + result.skipped +
          ' أولاً؛ لأنه أصغر من ' + bText + ' نضم إليه الرقم التالي.</div>');
      }

      result.steps.forEach((step, index) => {
        workRows.push(rowHTML(step.productText, step.start, columns, "da-subtract", "−"));
        workRows.push(ruleHTML(step.start, step.productText.length, columns));

        const next = result.steps[index + 1];
        if (next) {
          workRows.push(rowHTML(next.currentText, next.start, columns, "da-brought"));
        } else {
          const remainderText = r.toString().padStart(step.index + 1, "0");
          workRows.push(rowHTML(
            remainderText,
            0,
            columns,
            "da-remainder"
          ));
        }
      });

      if (result.steps.length === 0) {
        workRows.push('<div class="da-work-note">العدد ' + aText + ' أصغر من ' + bText +
          '؛ لا توجد مجموعة كاملة. الناتج 0 والباقي ' + aText + '.</div>');
      }

      const decimalHTML = precision
        ? this.renderDecimalSteps(result, roundingNote, quotientPlain, quotientDisplay)
        : "";

      const equation = precision
        ? (result.dividend * scaled).toString() + " = (" + result.divisor + " × " +
          truncated.toString() + ") + " + roundRemainder.toString()
        : result.dividend.toString() + " = (" + result.divisor + " × " + q + ") + " + r.toString();

      const multiplesHTML = this.hasAttribute("show-multiples") ? this.renderMultiples(b) : "";
      const resultLabel = precision
        ? '<div class="da-result-sub">الناتج حتى ' + precision + ' منازل عشرية' +
          (rounding === "nearest" ? " · تقريب لأقرب قيمة" : rounding === "up" ? " · تقريب للأعلى" : " · دون تقريب للأعلى") +
          '</div>'
        : '<div class="da-result-sub">الناتج: ' + q + ' · الباقي: ' + r + '</div>';

      this.innerHTML = \`
        <section class="da-card" aria-label="عملية قسمة مطوّلة">
          <header class="da-header">
            <div>
              <span class="da-kicker">Mersel Math · Mathematical Artifact</span>
              <h3>\${title}</h3>
            </div>
            <div class="da-top-expression">\${aText} ÷ \${bText}</div>
          </header>

          <div class="da-legend" aria-label="معاني الأعداد">
            <span class="da-key da-blue">المقسوم <b>\${aText}</b></span>
            <span class="da-key da-purple">المقسوم عليه <b>\${bText}</b></span>
            <span class="da-key da-green">الحاصل <b>\${quotientDisplay}</b></span>
            <span class="da-key da-gold">\${precision ? "الباقي بعد المنازل" : "الباقي"} <b>\${precision ? roundRemainder.toString() : r.toString()}</b></span>
          </div>

          <div class="da-viewport" tabindex="0" aria-label="منطقة العملية الحسابية؛ اسحب أفقياً إذا كان العدد طويلاً">
            <div class="da-operation">
              <div class="da-work">
                <div class="da-work-label">خطوات الطرح · من اليسار إلى اليمين</div>
                <div class="da-work-grid" style="--cols:\${columns}">
                  \${workRows.join("")}
                </div>
              </div>
              <div class="da-wall" aria-hidden="true"></div>
              <div class="da-answer-house">
                <div class="da-answer-part">
                  <span class="da-answer-label">القاسم</span>
                  <strong class="da-divisor">\${bText}</strong>
                </div>
                <div class="da-house-rule"></div>
                <div class="da-answer-part">
                  <span class="da-answer-label">الحاصل</span>
                  <strong class="da-quotient">\${quotientDisplay}</strong>
                </div>
              </div>
            </div>
          </div>

          <div class="da-result">
            <span class="da-result-label">النتيجة</span>
            <strong class="da-result-equation">\${aText} ÷ \${bText} = \${quotientDisplay}</strong>
            \${precision
              ? '<span class="da-remainder-label">الباقي الحسابي بعد هذه المنازل: ' + roundRemainder.toString() + '</span>'
              : '<span class="da-remainder-label">والباقي ' + r.toString() + '</span>'}
            \${resultLabel}
          </div>

          \${decimalHTML}

          <div class="da-identity">
            <span class="da-identity-label">\${precision ? "التحقق بعد توسيع المنازل العشرية" : "التحقق من القسمة الإقليدية"}</span>
            <strong>\${equation}</strong>
            <small>\${precision
              ? "ضربنا المقسوم في 10^" + precision + " حتى تبقى المساواة دقيقة قبل أي تقريب."
              : "المقسوم = (المقسوم عليه × الحاصل) + الباقي."}</small>
          </div>

          \${multiplesHTML}
        </section>\`;
    }

    renderDecimalSteps(result, roundingNote, quotientPlain, quotientDisplay) {
      const rows = result.decimalSteps.map(step => \`
        <div class="da-decimal-row">
          <span class="da-decimal-place">المنزلة \${step.place}</span>
          <strong>\${step.before} × 10 = \${step.current}</strong>
          <span>\${result.divisor} × \${step.quotientDigit} = \${step.product}</span>
          <span class="da-decimal-rem">الباقي: \${step.remainder}</span>
        </div>\`).join("");
      return \`
        <div class="da-decimal-panel">
          <div class="da-panel-title">نكمل القسمة بعد الفاصلة</div>
          <p>عندما ينتهي العدد ونريد منازل عشرية، نضرب الباقي في 10 في كل خطوة، ثم نقسم مرة أخرى.</p>
          <div class="da-decimal-steps">\${rows}</div>
          \${roundingNote ? '<div class="da-rounding-note">' + roundingNote + '<br>قبل التقريب: ' + quotientPlain + '.</div>' : ""}
          \${roundingNote && quotientPlain !== quotientDisplay
            ? '<div class="da-rounded-result">بعد التقريب: <b>' + quotientDisplay + '</b></div>' : ""}
        </div>\`;
    }

    renderMultiples(divisor) {
      const items = [];
      for (let i = 1; i <= 10; i++) {
        items.push('<span class="da-multiple"><small>' + divisor + ' × ' + i + '</small><b>' +
          (divisor * BigInt(i)).toString() + '</b></span>');
      }
      return \`
        <div class="da-multiples">
          <div class="da-panel-title">جدول مضاعفات المقسوم عليه</div>
          <div class="da-multiples-row">\${items.join("")}</div>
        </div>\`;
    }
  }

  if (!customElements.get("division-artifact")) {
    customElements.define("division-artifact", DivisionArtifact);
  }
})();