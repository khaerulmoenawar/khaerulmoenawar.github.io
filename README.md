# Khaerul Moenawar — Portfolio

Editorial monochrome portfolio for **Muhammad Khoerul Umam Ramdani (Khaerul Moenawar)**, modeled directly on the architecture, fluid 1728px grid system, typography, and scroll-driven motion language of `baseline.agency`.

## Stack
- **Framework**: Next.js 16 (App Router) + strict TypeScript + Tailwind CSS v4
- **Motion & Scroll**: GSAP + ScrollTrigger synced with Lenis (`gsap.ticker`) + Motion (`motion/react`)
- **Graphics**: Instanced WebGL2 glyph-atlas Scramble Wall (with Canvas 2D fallback) dissolving `#1358e1` glyphs into a bold **KM** monogram + static 1024×1024 procedural film grain buffer
- **Typography**: `Inter`, `Inter Tight`, `Averia Serif Libre`, `Geist`, and `DM Mono` via `next/font/google`

## Content & Assets
- Editable single source of truth: [`src/data/portfolio.ts`](src/data/portfolio.ts)
- Original CV PDF: [`public/assets/cv.pdf`](public/assets/cv.pdf)
- Monochrome KM adaptive favicon: [`public/favicon.svg`](public/favicon.svg)

## Commands
```bash
npm install
npm run dev      # Local development server
npm run lint     # ESLint check
npm run build    # Production build (Vercel-ready)
npm run start    # Serve production build
```
