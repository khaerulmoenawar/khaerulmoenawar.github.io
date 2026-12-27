# Khaerul Moenawar — Portfolio

Minimalist monochrome editorial portfolio for **Muhammad Khoerul Umam Ramdani (Khaerul Moenawar)**, cleanly rebuilt on Next.js App Router, TypeScript, Tailwind CSS, GSAP + ScrollTrigger, Lenis, and Framer Motion, modeled 1:1 on `baseline.agency`.

## Project Structure
- Editable portfolio & CV data: [`src/data/portfolio.ts`](src/data/portfolio.ts)
- Direct CV PDF: [`public/cv.pdf`](public/cv.pdf)
- Visual assets: [`public/images/`](public/images/)
- Adaptive monochrome KM favicon: [`public/favicon.svg`](public/favicon.svg)
- GitHub Pages deployment workflow: [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml)

## Scripts
```bash
npm install
npm run dev      # Local development server
npm run lint     # ESLint check
npm run build    # Static export build into ./out (GitHub Pages & Vercel ready)
```
