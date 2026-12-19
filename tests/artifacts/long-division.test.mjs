import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

// Exercise the same classic script and global export used by the PWA.
const context = {};
const script = new URL("../../public/artifact/long-division/assets/division-math.js", import.meta.url);
runInNewContext(readFileSync(script, "utf8"), context);
const DivisionMath = context.MerselDivisionMath;

// 1. Standard integer division with remainder
{
  const res = DivisionMath.solve("578", "5");
  assert.equal(res.integerQuotient, "115");
  assert.equal(res.integerRemainder, 3n);
  assert.equal(res.intSteps.length, 3);
  assert.equal(res.intSteps[2].currentNum, 28n);
  assert.equal(res.intSteps[2].start, 1);
  assert.equal(res.intSteps[2].productText, "25");
  assert.equal(res.intSteps[2].remainderText, "3");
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


// The grid needs both dimensions on the parent, even before revealing the answer.
let Artifact;
context.window = { MerselArtifactBase: class {}, MerselDivisionMath: DivisionMath };
context.customElements = { get() {}, define(name, ctor) { Artifact = ctor; } };
runInNewContext(readFileSync(new URL("./long-division.js", script), "utf8"), context);
const artifact = new Artifact();
for (const [a, b, precision, width] of [["19879","18",0,4], ["73","8",0,1], ["29","7",3,5]]) {
  const model = DivisionMath.solve(a,b,precision);
  const steps = artifact.buildSteps(model);
  for (const [i, step] of steps.entries()) {
    for (const full of [false,true]) {
      const html = artifact.renderStage(model, step, i, full);
      assert.ok(html.includes('class="da-operation" style="--digits:' + a.length + ';--answer:' + width + '"'));
      if (!full && i === 0) assert.match(html, /da-group-hl is-preview[^>]*grid-column:2\/span 2/);
    }
  }
}
