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

  function placeLabelAr(powerFromRight) {
    const names = [
      "الآحاد",
      "العشرات",
      "المئات",
      "الآلاف",
      "عشرات الآلاف",
      "مئات الآلاف",
      "الملايين",
    ];
    return names[powerFromRight] || `المنزلة 10^${powerFromRight}`;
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

      const isFirst = !started;
      started = true;
      const quotientDigit = current / divisor;
      const product = quotientDigit * divisor;
      remainder = current - product;

      // Align each partial dividend to its final digit.
      const currentText = current.toString();
      const start = index - currentText.length + 1;

      // Clean unpadded fields (no confusing leading zeros in the UI)
      const currentDisplay = current.toString();
      const productDisplay = product.toString();
      const remainderDisplay = remainder.toString();

      const currentStart = index - currentDisplay.length + 1;
      const productStart = index - productDisplay.length + 1;
      const remainderStart = index - remainderDisplay.length + 1;
      const groupStart = isFirst ? 0 : currentStart;
      const ruleStart = Math.min(currentStart, productStart);
      const ruleLength = index - ruleStart + 1;

      intSteps.push({
        stepNumber: intSteps.length + 1,
        index,
        placeLabel: placeLabelAr(digits.length - 1 - index),
        broughtDigit: index > 0 ? digits[index] : null,
        fromSkipped: isFirst ? skipped : "",
        isFirst,
        currentNum: current,
        currentText,
        currentDisplay,
        currentStart,
        start,
        groupStart,
        groupEnd: index,
        quotientDigit: quotientDigit.toString(),
        productNum: product,
        productText: product.toString(),
        productDisplay,
        productStart,
        remainderNum: remainder,
        remainderText: remainder.toString(),
        remainderDisplay,
        remainderStart,
        ruleStart,
        ruleLength,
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
