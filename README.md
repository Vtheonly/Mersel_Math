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
