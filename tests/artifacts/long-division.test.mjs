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
