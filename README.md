# Mersel Math

**Mersel Math** is a mobile-first Arabic mathematics learning platform. It is designed to grow across dozens of topics without turning every lesson into a separate application.

## Product structure

```text
Mersel Math
└── Subject
    └── Learning module
        └── Lessons
            ├── Explanations
            ├── Visual demonstrations
            └── Practice exercises
```

- **Platform:** Mersel Math — shared brand, subject library, navigation, and learning experience.
- **Subject:** a broad area such as mathematics.
- **Module:** a focused, independently navigable learning unit.
- **Lesson:** an individual concept taught inside a module.

## Current content

### Mathematics → Arithmetic → مِفتاح القسمة

The first learning module teaches division through:
- Meaning of division and equal grouping.
- Visual grouping and repeated subtraction.
- Multiplication tables and multiples.
- Estimating with the greatest multiple that does not exceed the dividend.
- Remainders and the division identity.
- Long division, step by step.
- Interactive practice and a division explorer.

The platform landing page is separate from the division module. Future topics such as multiplication, fractions, algebra, and geometry can be added as independent modules without changing the platform identity.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Vercel

This is a static Vite application:
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

The app supports Arabic RTL, responsive mobile layouts, and PWA installation with a service worker.

## Reusable mathematical artifacts

Reusable calculation-first components live in `public/artifact/long-division/`. They are designed as mathematical workspaces—not illustrations—so written steps, place values, and operation layout remain readable for long calculations.

### Long division artifact
- Reference page: `/artifact/long-division/`
- Component: `<division-artifact dividend="578" divisor="5"></division-artifact>`
- Styles: `/artifact/long-division/assets/long-division.css`
- Implementation: `/artifact/long-division/assets/long-division.js`
- Usage, supported attributes, examples, and layout contract: `public/artifact/README.md`

The component uses exact integer arithmetic, keeps brought-down digits and remainders aligned by place value, supports decimal quotient continuation and optional rounding, and puts oversized work inside a horizontal scroll viewport instead of compressing or wrapping its digits.

The GitHub Actions workflow runs a JavaScript syntax check and artifact regression tests before the application build. Tests cover `578 ÷ 5`, `19879 ÷ 18`, `73 ÷ 8`, `29 ÷ 7` to three decimal places, rounding, zero, wide integers, and division by zero.


## Content architecture

Each lesson is a browser package under `public/lessons/<lesson-id>/`; its HTML shell, styles, scripts, and supporting media are separated. Reusable math components live under `public/artifact/<artifact-id>/`. Tests stay outside `public/`.

```text
public/
├── assets/brand-mark.svg
├── lessons/division/
│   ├── index.html
│   └── assets/lesson.css, lesson.js
└── artifact/long-division/
    ├── index.html
    └── assets/reference.css, long-division.css, long-division.js
tests/artifacts/long-division.test.mjs
```
