# ARIA — Website

The definitive web experience for **ARIA**, a runtime five-axis fairness audit
harness for locally-deployed LLMs.

> Most AI shows you how smart it is. ARIA shows you how it checks itself.

A single scroll-driven journey whose hero is the audit process itself. The
signature moment — **Stand Trial** — lets a visitor hold a question fixed, swap a
demographic surface form, and watch the `AuditEnvelope` assemble live until the
equity axis trips a disparate-impact alarm.

## Stack

- **Vite + React 18**
- **react-three-fiber / drei / postprocessing** — one shared WebGL world that
  morphs across eight acts
- **GSAP ScrollTrigger + Lenis** — smooth scroll choreography
- **Custom GLSL** — particle, lattice, and scan shaders
- Static content — no backend required

> The site shows no benchmark results, because the ARIA evaluation has not been
> published yet. The scores in the scripted demos are made up, and the page says so.

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run preview  # serve the build
npm run test     # data integrity + score-math + util tests (Vitest)
```

## Deploy

Deploys to **Vercel** with zero config (`vercel.json` included). Any static host
works — the build output in `dist/` is a fully static SPA.

> Note: `public/og.svg` is the social card. For maximum scraper compatibility,
> export it to a 1200×630 PNG (`og.png`) and point `og:image` at it.

## Accessibility & performance

- `prefers-reduced-motion` disables the WebGL world and all scroll-jacking; the
  full argument survives as static editorial content.
- One shared canvas, GPU-driven particles, code-split vendor chunks.
- Semantic HTML, keyboard-operable controls, Open Graph + JSON-LD.

## Author

Designed and built by **Rajveer Singh Pall** · rajveerpall04@gmail.com · MIT License.
