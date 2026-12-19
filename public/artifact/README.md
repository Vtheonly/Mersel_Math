# Mathematical artifacts

Each reusable mathematical component owns a named folder containing its reference page, implementation, styles, and supporting assets.

## Long division

```text
public/artifact/long-division/
├── index.html
└── assets/
    ├── long-division.js
    ├── long-division.css
    └── reference.css
```

The `<division-artifact>` component uses ordinary digits, exact BigInt arithmetic, place-value alignment, decimal continuation, and optional rounding. Long calculations scroll horizontally instead of compressing digits.

Every instance includes a guided stepper: one stage at a time, explicit Next/Previous/Replay controls, a highlighted partial dividend, multiplication and subtraction, and reduced-motion support.

Embed it with:

```html
<link rel="stylesheet" href="/artifact/long-division/assets/long-division.css">
<script src="/artifact/long-division/assets/long-division.js" defer></script>
<division-artifact dividend="578" divisor="5" show-multiples></division-artifact>
```

Tests live outside `public/` in `tests/artifacts/long-division.test.mjs`.
