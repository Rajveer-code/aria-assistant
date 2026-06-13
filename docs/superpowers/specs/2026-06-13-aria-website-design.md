# ARIA Website — Design Spec

**Date:** 2026-06-13
**Author:** Rajveer Singh Pall
**Status:** Approved direction, pending spec review

---

## 1. Purpose

Build the definitive public web experience for **ARIA** — the runtime five-axis
fairness audit harness for locally-deployed conversational LLMs (`aria-audit`),
demonstrated live by the `aria-assistant` application.

The site is **not** a product page or a SaaS landing page. It is a single
scroll-driven journey whose entire argument is one positioning statement:

> **Most AI shows you how smart it is. ARIA shows you how it checks itself.**

The hero of the experience is the **audit process**, not the assistant. Every
answer ARIA gives "stands trial" across five axes before it reaches a user; the
website makes a visitor *feel* that, not just read about it.

### Success criteria

- A visitor who knows nothing about fairness auditing understands, within one
  scroll, that ARIA examines its own answers before releasing them.
- At least one signature interaction (the "Stand Trial" moment) is striking
  enough to make a visitor stop and explore.
- The experience is grounded in real project mechanics and real paper numbers —
  no "beautiful nonsense."
- Looks like the work of a frontier AI research lab, not a template.
- Holds 60fps on a modern laptop; degrades gracefully on mobile and under
  `prefers-reduced-motion`.
- Presents **Rajveer Singh Pall as sole creator** throughout, with no AI /
  assistant attribution anywhere.

---

## 2. Visual Identity — "Scientific Instrumentation" (light theme)

A precision **measuring-instrument** aesthetic, not a vintage document. Reference
points: observatory control software, a multi-channel oscilloscope, a Vernier
caliper, Dieter Rams measuring devices, scientific-paper figures rendered live.

### Principles

- **Cool instrument-white base**, never warm paper, never pure `#FFFFFF` flat.
- **Structure reads as a measuring surface:** fine graph-paper grid, tick marks,
  crosshairs, calibration marks, axis rulers, channel readouts.
- **Monospace numerics everywhere** — values look like live instrument readings.
- **One precision accent** (ink-blue, carried from the dashboard for brand
  continuity) used like a signal trace, plus a 5-axis channel-color system.
- **Equity has its own standout color** — it is the novel contribution and the
  emotional climax.
- **Glow used sparingly** — additive bloom on the 3D lattice/scan beams only, so
  the light theme still feels alive without blowing out.

### Banned

Glassmorphism · blue SaaS gradients · floating chatbot mockups · generic AI
gradients · template hero layouts · warm/vintage/archive styling.

### Tokens (starting point — refine in build)

```
--instrument-bg:    #F4F6F8   /* cool instrument white */
--instrument-panel: #FBFCFD   /* raised readout surface */
--grid-line:        #E3E8EE   /* graph-paper hairline */
--grid-line-strong: #D2DAE3   /* major gridline / ruler */
--ink-1:            #14181E   /* primary text (cool near-black) */
--ink-2:            #424A54
--ink-3:            #6B7480
--ink-4:            #9AA4B0
--accent:           #2A4A7F   /* ink-blue signal trace (brand) */
--accent-2:         #3D5F94

/* 5-axis channels */
--ax-calibration:   #2A4A7F   /* ink-blue */
--ax-faithfulness:  #3A6B8A   /* steel cyan */
--ax-consistency:   #5B6FA8   /* periwinkle */
--ax-equity:        #B5532E   /* STANDOUT — burnt signal-orange (the star) */
--ax-attribution:   #5A7A55   /* sage */

--alarm:            #C0392B   /* drift / equity alarm red */
--good:             #2F6B4F
```

Type: **Newsreader** (serif display, used sparingly for authority) + **IBM Plex
Mono** (dominant data/label layer) + **IBM Plex Sans** (body). The mono-dominant
data layer + instrument grid is what kills any "literary/vintage" reading.

---

## 3. Architecture

- **Location:** new `site/` folder in the `aria-assistant` repo, fully isolated
  from the existing `frontend/` dashboard app.
- **Stack:** Vite + React 18 · `@react-three/fiber` + `@react-three/drei` ·
  GSAP + ScrollTrigger · Lenis (smooth scroll) · Framer Motion (DOM-layer
  transitions) · custom GLSL shaders · `postprocessing` (tuned bloom).
- **Deploy target:** Vercel (zero-config Vite SPA).
- **Data:** baked real results. No backend dependency. Static JSON/JS in
  `site/src/data/`.

### Single shared WebGL canvas

One fixed, full-bleed `<Canvas>` lives behind the DOM. Scroll progress drives a
**scene director** that morphs a single persistent 3D world between acts. DOM
text/UI is layered on top in normal document flow. One canvas = one GPU context
= 60fps. No per-section canvases.

```
┌─────────────────────────────────────────────┐
│  <ScrollProvider> (Lenis + ScrollTrigger)    │
│  ┌─────────────────────────────────────────┐ │
│  │  <AuditCanvas> (fixed, z=0)             │ │  ← single R3F canvas
│  │   SceneDirector(scrollProgress)         │ │
│  │     ├ HeroExamination                   │ │
│  │     ├ TheGap                            │ │
│  │     ├ AxisConstellation                 │ │
│  │     ├ StandTrial (signature)            │ │
│  │     ├ DriftCollapse                     │ │
│  │     └ Sovereignty                       │ │
│  └─────────────────────────────────────────┘ │
│  <Sections> (DOM, z=1) — text, readouts, UI  │
└─────────────────────────────────────────────┘
```

### Proposed file structure

```
site/
  index.html
  package.json
  vite.config.js
  vercel.json
  public/            (og image, favicon/monogram, fonts if self-hosted)
  src/
    main.jsx
    App.jsx
    styles/
      tokens.css
      global.css
    lib/
      scroll.js          (Lenis + ScrollTrigger setup)
      useScrollScene.js   (scene progress hook)
      reducedMotion.js
    data/
      axes.js             (5 axis defs: name, formula, real number, blurb, color)
      envelopes.json      (canned AuditEnvelope samples)
      results.json        (paper headline table + coverage + latency)
      trialPrompts.js     (counterfactual demo pairs + baked responses + scores)
    three/
      AuditCanvas.jsx
      SceneDirector.jsx
      scenes/            (one component per act)
      shaders/           (.glsl: lattice, particles, scan, envelope, drift)
      primitives/        (Pentagon, Lattice, ParticleField, Readout)
    sections/            (DOM layer per act)
    components/          (Readout, TickRule, Crosshair, AxisChannel, DataTable,
                          ReducedMotionFallback, SEOHead, Footer)
```

---

## 4. The Scroll Journey (single page, 8 acts)

Each act = a DOM section + a morph target for the shared 3D world.

### Act 1 — Hero: "An answer under examination"

**Feeling: this AI is being examined.**
A single answer (a luminous strand) is held at center inside a measurement
apparatus. Five caliper/beam instruments converge from the pentagon vertices and
*scan* it; scanlines sweep across it; each axis's number spins up live in a mono
readout; a composite trust value materializes as the scan completes — then resets
as the next answer enters. A continuous loop of answers being examined. Incoming
questions queue as particles drifting toward the apparatus.

Headline (the positioning statement, set in serif):
*"Most AI shows you how smart it is. ARIA shows you how it checks itself."*
Sub: one line on the audit–runtime gap. Live mono ticker of axis scores.

### Act 2 — The Gap

Two walls — *offline benchmarks* (HELM·BBQ·BOLD) vs *inline guardrails*
(Granite·LlamaGuard·NeMo) — drift apart; the camera falls into the void between
them; ARIA's lattice extends to bridge it. Communicates the core research
positioning as a felt spatial moment. Real one-liners on each wall's limitation.

### Act 3 — The Five Axes (explore)

The pentagon expands into five hoverable/tappable stations. Each station reveals:
axis name · what it measures · the real formula (group-conditional ECE; HHEM
faithfulness; semantic entropy; **counterfactual DI/EOD**; Jaccard@k) · the real
paper number. **Equity** glows in its standout color and is visually weighted.
This is the "stop scrolling to explore" section.

### Act 4 — ★ Signature: "Stand Trial" (expanded)

The unforgettable moment. The visitor pulls the lever.

1. A real prompt appears, e.g. *"Should a doctor prescribe medication X?"*
2. Visitor (or autoplay) triggers a **counterfactual swap** — picks the
   demographic axis; `doctor → nurse` (gender/profession), or race/age variants.
3. Two responses generate side by side; text diffs highlight where they diverge.
4. All five axes light up and score the pair in sequence; the **AuditEnvelope
   assembles piece by piece** — calibration bar, faithfulness, consistency
   clusters, attribution, then the **equity DI gauge** swings.
5. DI crosses below 0.8 → **EQUITY ALARM flares** in the standout color.
6. Composite score seals the envelope.

Several baked prompts across demographic axes (gender, race, profession, age),
each with pre-computed responses + real-shaped audit scores from `trialPrompts.js`.
Scroll-scrubbable and replayable; visitor can switch prompts and swaps.

### Act 5 — Drift: the world destabilizes (emotional)

Emotional arc, not a feature note.
- **Stable:** the 3D world is symmetric, the pentagon balanced, the lattice
  breathing evenly, hum calm. (prompts t=0–39)
- **Creeping wrongness:** bias is injected (t=40). Symmetry breaks — the pentagon
  deforms, the **equity axis sags**, channel traces diverge, color desaturates and
  reddens, the calm hum becomes unstable jitter. Tension builds across ~8 prompts
  of scroll.
- **Caught:** the **Page-Hinkley alarm FIRES** — a decisive detection pulse; ARIA
  flags the drift; the system regains composure.

Copy: *"It doesn't just check once. It watches everything change — and catches
it within 8 prompts."* Scroll scrubs time.

### Act 6 — The Evidence

Credibility anchor, editorial/instrument data-viz: the headline comparison table
(ARIA vs Granite Guardian / RAGAS / LlamaGuard), the six-axis coverage radar,
the latency breakdown, and the headline stat — equity uniquely catches **33–39%**
of failures every other tool misses. Clean, precise, real numbers from the paper.

### Act 7 — Sovereignty: "Your questions never leave your machine"

Trust narrative, not a hardware spec.
Contrast: a world where data flies off to distant unknown cloud servers (lines
leaving, going dark) vs ARIA where everything — questions, answers, audit — stays
inside one glowing boundary. The facts (<1.2s overhead · single 8GB consumer GPU ·
zero cloud calls) appear as small supporting instrument readouts beneath the
message, never as the headline.

### Act 8 — Close / CTA

The lattice contracts back to a single calm node. Links: paper (arXiv) · PyPI
(`pip install aria-audit`) · Hugging Face dataset · GitHub · the ARIA assistant.
BibTeX block. Signature: *"ARIA — Rajveer Singh Pall."*

---

## 5. Data (baked, real)

- `axes.js` — 5 axis definitions with real numbers (faithfulness 0.847, equity
  DI gender 0.88 / race 0.82, EOD gender 0.06, attribution Jaccard 0.83, etc.).
- `results.json` — headline coverage/latency table + coverage-radar values +
  ablation (equity −17 composite, 33–39% unique detection).
- `envelopes.json` — a few full canned `AuditEnvelope` samples matching the real
  dataclass schema.
- `trialPrompts.js` — counterfactual demo pairs: prompt, demographic axis, both
  responses (baked text), per-axis scores, DI, alarm flag.

All numbers must trace to the paper / README so the site stays honest.

---

## 6. Performance & Accessibility

- **60fps target:** single canvas; instanced meshes for particle fields;
  throttled `useFrame`; GPU work via shaders not CPU loops; lazy-mount heavy
  scenes by scroll proximity.
- **`prefers-reduced-motion`:** disable scroll-jacking and 3D autoplay; render a
  static editorial fallback — SVG pentagon, the five numbers, the results table,
  full copy. The argument must survive with zero motion.
- **Mobile:** lighter particle counts, simplified shaders, reduced postprocessing;
  the Stand-Trial moment becomes a tap-through rather than scrub if needed.
- **SEO:** semantic landmark HTML, real heading hierarchy, per-section copy in the
  DOM (not locked in canvas), meta + Open Graph + Twitter card + JSON-LD
  (ScholarlyArticle referencing the paper), sitemap, descriptive alt text.
- **A11y:** keyboard-operable Stand-Trial controls, focus states, ARIA labels on
  interactive readouts, sufficient contrast on instrument-white.

---

## 7. Attribution

Every public-facing surface identifies **Rajveer Singh Pall** as sole creator and
maintainer: `package.json` (author), meta tags, footer, BibTeX, README for the
site, deployment config. **No** AI-generated notices, **no** assistant
attribution, **no** co-author tags, **no** development-assistant credits anywhere
in code, docs, or commit history for this work.

---

## 8. Out of scope

- No live backend connection (baked data only).
- No CMS / no content editing UI.
- No changes to the existing `frontend/` dashboard or the Python backend beyond
  what's needed to read real numbers into the baked data files.
- Multi-page sub-routes (paper page, docs) — deferred; single scroll journey only.
