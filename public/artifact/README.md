# Mathematical Artifacts

This folder contains reusable, calculation-first mathematical artifacts. They are not decorative diagrams or page mockups. Their job is to typeset the actual mathematical procedure, preserve place-value alignment, and expose the reasoning behind every written step.

## Long division

Files:
- `long-division.js` — dependency-free `<division-artifact>` custom element, using BigInt for exact integer arithmetic.
- `long-division.css` — isolated, prefixed styles for the calculation layout.
- `index.html` — standalone reference page with the examples from the division lesson.

### Embed in any lesson

Load the stylesheet and script once:

```html
<link rel="stylesheet" href="/artifact/long-division.css">
<script src="/artifact/long-division.js" defer></script>
```

Then use the reusable element:

```html
<division-artifact dividend="578" divisor="5"></division-artifact>
<division-artifact dividend="19879" divisor="18" show-multiples></division-artifact>
<division-artifact dividend="29" divisor="7" precision="3"></division-artifact>
<division-artifact dividend="29" divisor="7" precision="3" rounding="nearest"></division-artifact>
```

Attributes:
- `dividend`: non-negative integer written with ordinary digits.
- `divisor`: positive integer written with ordinary digits.
- `precision`: number of decimal places to calculate (0–12; default 0).
- `rounding`: `down` (default), `nearest`, or `up`; used only when precision is greater than zero.
- `show-multiples`: include the first ten multiples of the divisor.
- `title`: override the artifact title.

### Layout and overflow contract

- The work rows use fixed digit columns. Subtraction products and partial remainders stay aligned to their place values.
- The divisor is outside the vertical divider; the quotient is below the horizontal bar, matching the written long-division convention used in the lesson references.
- Long operations never squeeze digits into unreadable wrapped text. The operation viewport becomes horizontally scrollable while the page and explanation remain responsive.
- All calculations use `BigInt`; no floating-point arithmetic is used for integer division or remainder.
- Decimal continuation is calculated one digit at a time. The scaled identity remains exact before any optional display rounding.

### Examples used as regression fixtures

| Operation | Expected result |
|---|---|
| `578 ÷ 5` | quotient `115`, remainder `3` |
| `19879 ÷ 18` | quotient `1104`, remainder `7` |
| `73 ÷ 8` | quotient `9`, remainder `1` |
| `29 ÷ 7`, precision 3 | `4.142`, scaled remainder `6` |
