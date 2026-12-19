import assert from "node:assert/strict";

globalThis.HTMLElement = class {
  constructor() { this.attributes = {}; this.innerHTML = ""; this.isConnected = true; }
  getAttribute(name) { return Object.hasOwn(this.attributes, name) ? this.attributes[name] : null; }
  hasAttribute(name) { return Object.hasOwn(this.attributes, name); }
  addEventListener(type, handler) { this.listeners ??= {}; this.listeners[type] = handler; }
  querySelector() { return null; }
};
const registry = new Map();
globalThis.customElements = {
  get(name) { return registry.get(name); },
  define(name, constructor) { registry.set(name, constructor); }
};

await import("../../public/artifact/long-division/assets/long-division.js");
const DivisionArtifact = registry.get("division-artifact");
assert.ok(DivisionArtifact, "custom element registers");

function render(attributes) {
  const element = new DivisionArtifact();
  element.attributes = attributes;
  element.connectedCallback();
  return element.innerHTML;
}

function rowTexts(html, className) {
  const matcher = new RegExp('<div class="da-row ' + className + '"[^>]*>(.*?)</div>', "gs");
  return [...html.matchAll(matcher)].map(match => match[1].replace(/<[^>]*>/g, "").replace("−", ""));
}

const basic = render({ dividend: "578", divisor: "5", "show-multiples": "" });
assert.match(basic, /578 = \(5 × 115\) \+ 3/);
assert.match(basic, /115/);
assert.match(basic, /شرح القسمة خطوة بخطوة/);
assert.match(basic, /data-guide-action="next"/);
const guided = new DivisionArtifact();
guided.attributes = { dividend: "578", divisor: "5" };
guided.connectedCallback();
const nextButton = { getAttribute: () => "next" };
guided.listeners.click({ target: { closest: () => nextButton } });
assert.match(guided.innerHTML, /الخطوة 2 من/);
assert.deepEqual(rowTexts(basic, "da-remainder"), ["003"]);
assert.match(basic, /5 × 10/);

const multiDigit = render({ dividend: "19879", divisor: "18", "show-multiples": "" });
assert.match(multiDigit, /19879 = \(18 × 1104\) \+ 7/);
assert.deepEqual(rowTexts(multiDigit, "da-subtract"), ["18", "018", "0000", "00072"]);
assert.deepEqual(rowTexts(multiDigit, "da-brought"), ["018", "0007", "00079"]);
assert.deepEqual(rowTexts(multiDigit, "da-remainder"), ["00007"]);

const remainder = render({ dividend: "73", divisor: "8" });
assert.match(remainder, /73 = \(8 × 9\) \+ 1/);

const decimal = render({ dividend: "29", divisor: "7", precision: "3" });
assert.match(decimal, /4\.142/);
assert.match(decimal, /29000 = \(7 × 4142\) \+ 6/);
assert.match(decimal, /نكمل القسمة بعد الفاصلة/);

const rounded = render({ dividend: "29", divisor: "7", precision: "3", rounding: "nearest" });
assert.match(rounded, /4\.143/);
assert.match(rounded, /بعد التقريب/);

const zeroDividend = render({ dividend: "0", divisor: "5", precision: "2" });
assert.match(zeroDividend, /0\.00/);

const wideA = "123456789012345";
const wideB = "1234";
const wide = render({ dividend: wideA, divisor: wideB });
const quotient = (BigInt(wideA) / BigInt(wideB)).toString();
const rest = (BigInt(wideA) % BigInt(wideB)).toString();
assert.ok(wide.includes(wideA + " = (1234 × " + quotient + ") + " + rest));

const zeroDivisor = render({ dividend: "29", divisor: "0" });
assert.match(zeroDivisor, /لا يمكن القسمة على صفر/);

console.log("Division artifact checks passed: integer, remainders, place-value zeros, decimals, rounding, zero, wide integers, and divide-by-zero validation.");
