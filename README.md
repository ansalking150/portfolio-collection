# Anas Ahmed — Digital Portfolio Hub

Live on GitHub Pages: **https://ansalking150.github.io/portfolio-collection/**

A Next.js, TypeScript, Tailwind CSS, Three.js / React Three Fiber, GSAP, and Motion portfolio ecosystem for **Anas Ahmed Hasan** (Frontend Developer — React & Next.js, Alexandria, Egypt).

## Experiences

- **Portfolio Hub (`/`)** — Central interactive directory uniting all 4 portfolio editions (`Liquid Glass`, `Dual Mood`, `Drift`, and `Origin`) with expanding perspective panels, live iframe hover previews on desktop, keyboard navigation (`←` `→` `Enter`), and full-screen launch transitions.
- **Liquid Glass (`/liquid-glass`)** — Main portfolio built around the *Organic Architecture meets Liquid Glass* art direction:
  - Isolated Three.js / R3F WebGL scene (`src/components/liquid/scene/`) with custom GLSL ribbon displacement, screen-space cursor refraction, procedural HDR reflections, sculpted dunes, a cursor-trailing glass droplet lens, and a 5-section Catmull-Rom scroll camera.
  - Lenis + GSAP ScrollTrigger choreography, magnetic controls, hover perspective & lighting sync, Inspect-3D mode, and a liquid-glass Case Study drawer.
  - Instant static poster paint (`/poster.jpg`) with automatic GPU tiering (`high` / `medium` / `low` / `none`), software-WebGL/Save-Data fallback, and full `prefers-reduced-motion` support.
- **Standalone Case Studies (`/liquid-glass/work/[slug]`)** — Statically generated pages for all 6 real projects: `tareeq`, `px-store`, `globaltex`, `hegazy-tex`, `code-systems`, and `academy-os`.

## Scripts

```bash
npm run dev        # Start development server
npm run typecheck  # Run TypeScript check
npm run build      # Create optimized production build
npm run start      # Serve production build
```

You can test rendering tiers explicitly on `/liquid-glass` using `?tier=high`, `?tier=medium`, `?tier=low`, or `?tier=none`.
