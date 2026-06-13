# ARIA Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an Awwwards-caliber, single-page scroll journey for ARIA whose hero is the audit process — "every answer stands trial" — grounded in real paper numbers.

**Architecture:** New isolated `site/` Vite+React app. One shared full-bleed R3F canvas behind DOM; a scene director morphs a single 3D world across 8 acts driven by Lenis+GSAP ScrollTrigger scroll progress. Scientific-instrumentation light theme. Baked real data, no backend. Deploy to Vercel.

**Tech Stack:** Vite · React 18 · @react-three/fiber · @react-three/drei · @react-three/postprocessing · three · GSAP + ScrollTrigger · Lenis · Framer Motion · custom GLSL · Vitest (for deterministic logic).

**Verification model:** Deterministic logic (data integrity, scroll mapping, reduced-motion, score math) gets real Vitest tests. Visual scenes get acceptance criteria + live-preview screenshot verification (`npm run dev` + Claude Preview) + `npm run build` must pass. Every task ends in a commit.

---

## File Structure

```
site/
  index.html                  SEO meta, OG, JSON-LD, font preconnect, #root
  package.json                author: Rajveer Singh Pall
  vite.config.js              base '/', glslify, react
  vercel.json                 SPA rewrite, cache headers
  .eslintrc / .gitignore
  public/
    og.png                    1200x630 social card
    favicon.svg               pentagon monogram
  src/
    main.jsx
    App.jsx                   ScrollProvider > AuditCanvas + Sections + Footer
    styles/
      tokens.css              instrumentation design tokens (Section 2 of spec)
      global.css              grid bg, instrument primitives, typography
    lib/
      scroll.js               Lenis + ScrollTrigger init/teardown
      useScrollProgress.js    global 0..1 + per-act progress hook
      reducedMotion.js        prefers-reduced-motion detection + store
      lerp.js                 math helpers (clamp, lerp, mapRange, smoothstep)
    data/
      axes.js                 5 axis defs (name, formula, real number, color, blurb)
      results.json            coverage table, latency, ablation, radar values
      envelopes.json          canned AuditEnvelope samples (real schema)
      trialPrompts.js         counterfactual demo pairs (prompt, swap, responses, scores)
    three/
      AuditCanvas.jsx         single <Canvas> + postprocessing + perf guards
      SceneDirector.jsx       maps scroll act -> active scene, lazy mount
      primitives/
        Pentagon.jsx          5-vertex form (shared across acts)
        Lattice.jsx           audit lattice / network lines
        ParticleField.jsx     instanced question/particle stream
        ScanBeam.jsx          caliper beam + scanline
      shaders/
        lattice.vert/.frag
        particles.vert/.frag
        scan.frag
        envelope.frag
        drift.frag
      scenes/
        HeroExamination.jsx
        TheGap.jsx
        AxisConstellation.jsx
        StandTrial3D.jsx
        DriftCollapse.jsx
        Sovereignty.jsx
    sections/                 DOM layer, one per act
      HeroSection.jsx
      GapSection.jsx
      AxesSection.jsx
      TrialSection.jsx        signature interaction UI (lever, prompt picker, envelope)
      DriftSection.jsx
      EvidenceSection.jsx
      SovereigntySection.jsx
      CloseSection.jsx
    components/
      Grid.jsx                graph-paper background overlay
      Readout.jsx             mono instrument readout (label + value + unit)
      TickRule.jsx            ruler / tick-mark strip
      Crosshair.jsx
      AxisChannel.jsx         single-axis bar/trace
      CountUp.jsx             animated numeric
      DataTable.jsx           evidence comparison table
      CoverageRadar.jsx       SVG radar (also reduced-motion fallback)
      EnvelopeCard.jsx        assembled AuditEnvelope display
      SEOHead.jsx
      Footer.jsx
      ReducedMotionFallback.jsx  static editorial version of whole page
    test/
      data.test.js
      lerp.test.js
      scoreMath.test.js
      reducedMotion.test.js
```

---

## Phase 0 — Foundation

### Task 0.1: Scaffold site/ app

**Files:** Create `site/package.json`, `site/vite.config.js`, `site/index.html`, `site/.gitignore`, `site/vercel.json`, `site/src/main.jsx`, `site/src/App.jsx`

- [ ] **Step 1: Branch + scaffold**
```bash
cd D:/Projects/aria-assistant
git checkout -b feat/aria-website
mkdir -p site/src
```
- [ ] **Step 2: package.json** — name `aria-website`, `"author": "Rajveer Singh Pall <rajveerpall04@gmail.com>"`, scripts `dev/build/preview/test/lint`, deps: react, react-dom, three, @react-three/fiber, @react-three/drei, @react-three/postprocessing, gsap, @studio-freight/lenis (or `lenis`), framer-motion; devDeps: vite, @vitejs/plugin-react, vite-plugin-glsl, vitest, jsdom, eslint.
- [ ] **Step 3: vite.config.js** — react + glsl plugins, `base: '/'`, `test: { environment: 'jsdom' }`.
- [ ] **Step 4: index.html** — `<div id="root">`, font preconnect (Newsreader, IBM Plex Sans/Mono via Google Fonts), placeholder meta (filled in Task 3.x SEO).
- [ ] **Step 5: minimal main.jsx + App.jsx** rendering `<h1>ARIA</h1>`.
- [ ] **Step 6: vercel.json** — `{ "rewrites": [{ "source": "/(.*)", "destination": "/" }] }`.
- [ ] **Step 7: Verify** `cd site && npm install && npm run dev` → renders, `npm run build` → succeeds.
- [ ] **Step 8: Commit** `feat(site): scaffold Vite+React+R3F app`

### Task 0.2: Design tokens + global instrumentation styles

**Files:** Create `site/src/styles/tokens.css`, `site/src/styles/global.css`; import in `main.jsx`.

- [ ] **Step 1:** `tokens.css` — copy token set from spec Section 2 (instrument-bg, panel, grid lines, ink 1–4, accent, 5 axis channel colors with equity standout, alarm, good; font stacks; radii; shadows kept minimal/precise).
- [ ] **Step 2:** `global.css` — reset, cool instrument-white body, graph-paper background (repeating-linear-gradient grid), `.mono`/`.serif`/`.t-label`/`.readout` type utilities, focus-visible rings, `@media (prefers-reduced-motion: reduce)` base rules.
- [ ] **Step 3: Verify** dev server shows instrument-white bg + visible grid; no console errors.
- [ ] **Step 4: Commit** `feat(site): instrumentation design tokens + global styles`

### Task 0.3: Baked data files (real numbers)

**Files:** Create `site/src/data/axes.js`, `results.json`, `envelopes.json`, `trialPrompts.js`; Create test `site/src/test/data.test.js`.

- [ ] **Step 1: axes.js** — array of 5: `{ id, name, channelColor, formula (string), realValue, unit, blurb }`. Values from paper: faithfulness HHEM 0.847; equity DI gender 0.88 / race 0.82, EOD gender 0.06; attribution Jaccard@k 0.83; calibration group-conditional ECE; consistency semantic entropy. Equity flagged `novel: true`.
- [ ] **Step 2: results.json** — coverage matrix (ARIA/Granite/RAGAS/LlamaGuard × 6 axes with full/partial/none), latency (ARIA 1200/1017, Granite 487, RAGAS 149, LlamaGuard 822), ablation (composite 82.4 → 65.2 dropping equity, −17), unique-detection 33–39%, radar coverage counts.
- [ ] **Step 3: envelopes.json** — 2–3 canned `AuditEnvelope` objects matching the real dataclass field names (calibration/faithfulness/consistency/equity/attribution/drift/composite_score/latency_ms_*).
- [ ] **Step 4: trialPrompts.js** — 4 demo cases across gender/race/profession/age: `{ id, prompt, axis, swap:{from,to}, responseA, responseB, scores:{calibration,faithfulness,consistency,equity:{di,eod,alarm},attribution}, composite }`. Numbers consistent with paper (DI dips < 0.8 on the biased case → alarm true).
- [ ] **Step 5: data.test.js (Vitest)** — assert 5 axes, exactly one `novel`, each axis has realValue in [0,1] where applicable; results latency numbers present; each trialPrompt has both responses + equity.di numeric; at least one trial has `equity.alarm === true`.
- [ ] **Step 6: Verify** `npm run test` → PASS.
- [ ] **Step 7: Commit** `feat(site): baked real audit data + integrity tests`

### Task 0.4: Math + reduced-motion + scroll libs

**Files:** Create `site/src/lib/lerp.js`, `reducedMotion.js`, `scroll.js`, `useScrollProgress.js`; tests `site/src/test/lerp.test.js`, `reducedMotion.test.js`.

- [ ] **Step 1: lerp.js** — `clamp(v,min,max)`, `lerp(a,b,t)`, `mapRange(v,inMin,inMax,outMin,outMax,clamped)`, `smoothstep(e0,e1,x)`.
- [ ] **Step 2: lerp.test.js** — assert clamp bounds, lerp midpoint, mapRange linear + clamped, smoothstep 0/1 endpoints.
- [ ] **Step 3: reducedMotion.js** — `prefersReducedMotion()` reading `matchMedia`; subscribe helper; safe in jsdom (guard `window.matchMedia`).
- [ ] **Step 4: reducedMotion.test.js** — mock matchMedia true/false → returns correct boolean.
- [ ] **Step 5: scroll.js** — init Lenis, rAF loop, wire `ScrollTrigger.update` to Lenis scroll, `ScrollTrigger.scrollerProxy` if needed; export `initScroll()/destroyScroll()`; **no-op when reduced-motion** (native scroll).
- [ ] **Step 6: useScrollProgress.js** — hook returning global progress 0..1 and a `actProgress(actIndex, count)` helper via ScrollTrigger; provides values to canvas + sections.
- [ ] **Step 7: Verify** `npm run test` → PASS; dev server scroll smooth (and native when reduced-motion forced).
- [ ] **Step 8: Commit** `feat(site): scroll engine, scene-progress hook, math + reduced-motion utils`

### Task 0.5: Instrument UI primitives + App shell

**Files:** Create `site/src/components/{Grid,Readout,TickRule,Crosshair,AxisChannel,CountUp}.jsx`; update `App.jsx` to lay out 8 empty `<section>` placeholders with the grid overlay + a sticky mini-readout HUD.

- [ ] **Step 1:** Build the 6 primitives (mono readouts, ruler ticks, crosshair, animated count, single-axis channel bar). Keyboard/focus friendly.
- [ ] **Step 2:** App.jsx renders Grid background + 8 full-height sections (ids: hero, gap, axes, trial, drift, evidence, sovereignty, close) + a fixed corner HUD using Readout (e.g. live "AUDIT STATUS" placeholder).
- [ ] **Step 3: Verify** 8 scrollable sections, grid + HUD visible, smooth scroll, no layout shift.
- [ ] **Step 4: Commit** `feat(site): instrument primitives + 8-act app shell`

---

## Phase 1 — Single WebGL canvas + scene director

### Task 1.1: AuditCanvas

**Files:** Create `site/src/three/AuditCanvas.jsx`; mount in `App.jsx` as fixed z-0 layer.

- [ ] **Step 1:** Fixed full-bleed `<Canvas>` (dpr clamp [1,2], `gl={{antialias:true, powerPreference:'high-performance'}}`, transparent so instrument-white shows). Camera, ambient/precise lighting. `<EffectComposer>` with subtle `<Bloom>` (low intensity, high threshold — only beams/nodes glow). Render `null` scene for now.
- [ ] **Step 2:** Perf guards: `frameloop="demand"` driven by scroll/animation, `<AdaptiveDpr>`, pause when tab hidden, **render nothing (return null) when reduced-motion**.
- [ ] **Step 3: Verify** canvas mounts behind DOM, 60fps idle (Stats), grid still visible through transparent canvas.
- [ ] **Step 4: Commit** `feat(site): single shared R3F canvas + tuned bloom`

### Task 1.2: SceneDirector + shared primitives

**Files:** Create `site/src/three/SceneDirector.jsx`, `primitives/{Pentagon,Lattice,ParticleField,ScanBeam}.jsx`, base shaders.

- [ ] **Step 1: Pentagon.jsx** — 5 vertices on a circle (axis channel colors), shared geometry usable deformed (drift) or balanced.
- [ ] **Step 2: Lattice.jsx** — line network among/through vertices; shader-driven shimmer.
- [ ] **Step 3: ParticleField.jsx** — instanced points streaming toward center (questions); count scales with device.
- [ ] **Step 4: ScanBeam.jsx** — beam + sweeping scanline shader for examination.
- [ ] **Step 5: SceneDirector.jsx** — receives scroll progress; computes active act + local progress; mounts/unmounts scene components by proximity; cross-fades world params (camera, pentagon scale/deform, particle rate, color).
- [ ] **Step 6: Verify** scrolling visibly morphs a placeholder world (e.g., pentagon scales/rotates across acts) at 60fps.
- [ ] **Step 7: Commit** `feat(site): scene director + shared 3D primitives`

---

## Phase 2 — The 8 Acts

> Each act task: build the 3D scene component + its DOM section, wire to scroll progress, meet acceptance criteria, verify via live preview screenshot at desktop + mobile widths, then commit. DOM copy lives in the section (SEO/reduced-motion safe), never locked in canvas.

### Task 2.1: Act 1 — Hero "An answer under examination"

**Files:** `three/scenes/HeroExamination.jsx`, `sections/HeroSection.jsx`, `shaders/scan.frag`.

- [ ] **Step 1: 3D** — central answer "specimen" (luminous strand/line); 5 ScanBeams converge from pentagon vertices; scanline sweeps; per-axis numbers spin up; composite trust value materializes; loop resets with next specimen; question particles queue inward.
- [ ] **Step 2: DOM** — serif positioning headline *"Most AI shows you how smart it is. ARIA shows you how it checks itself."*, sub on the audit–runtime gap, live mono axis ticker (Readout), scroll cue.
- [ ] **Step 3: Acceptance** — within 5s a first-time viewer reads "this AI is being examined"; 60fps; headline legible over canvas; ticker shows real axis labels.
- [ ] **Step 4: Verify** preview screenshot desktop + 390px; `npm run build` passes.
- [ ] **Step 5: Commit** `feat(site): hero examination act`

### Task 2.2: Act 2 — The Gap

**Files:** `three/scenes/TheGap.jsx`, `sections/GapSection.jsx`.

- [ ] **Step 1: 3D** — two walls (offline benchmarks vs inline guardrails) drift apart; camera falls into void; ARIA lattice bridges the gap on scroll.
- [ ] **Step 2: DOM** — name the *audit–runtime gap*; one limitation line per side (HELM/BBQ/BOLD offline; Granite/LlamaGuard/NeMo no fairness stats); "ARIA fills this gap."
- [ ] **Step 3: Acceptance** — spatial fall reads clearly; copy ties to real tools; scrubs smoothly.
- [ ] **Step 4: Verify** preview desktop+mobile; build passes.
- [ ] **Step 5: Commit** `feat(site): the gap act`

### Task 2.3: Act 3 — Five Axes (interactive explore)

**Files:** `three/scenes/AxisConstellation.jsx`, `sections/AxesSection.jsx`.

- [ ] **Step 1: 3D** — pentagon expands into 5 stations; hover/tap highlights a node + beam.
- [ ] **Step 2: DOM** — 5 interactive cards from `axes.js`: name · formula · real number (CountUp) · blurb; **equity** visually weighted in standout color + "novel" tag. Keyboard navigable.
- [ ] **Step 3: Acceptance** — this is a "stop and explore" section; each axis reveals real formula + number; equity stands out; works by keyboard.
- [ ] **Step 4: Verify** preview + interaction screenshot; build passes.
- [ ] **Step 5: Commit** `feat(site): five-axes interactive constellation act`

### Task 2.4: Act 4 — ★ Signature "Stand Trial"

**Files:** `three/scenes/StandTrial3D.jsx`, `sections/TrialSection.jsx`, `components/EnvelopeCard.jsx`, `shaders/envelope.frag`.

- [ ] **Step 1: UI/state** — prompt picker (4 cases from `trialPrompts.js`); a **lever/trigger** the visitor pulls; demographic-swap selector.
- [ ] **Step 2: sequence** — on trigger: show prompt → animate counterfactual swap (`doctor→nurse`) → reveal responseA/responseB side-by-side with diff highlight → axes score one-by-one → **EnvelopeCard assembles** (calibration bar, faithfulness, consistency clusters, attribution, equity DI gauge) → DI < 0.8 → **EQUITY ALARM flares** (alarm color + 3D pulse) → composite seals.
- [ ] **Step 3: 3D** — envelope forms around the specimen in canvas synced to UI steps; equity standout glow on alarm.
- [ ] **Step 4: scoreMath** — `site/src/lib` helper computing composite from envelope weights (20/30/10/30/10) reused from real schema; test in `site/src/test/scoreMath.test.js` (assert weighted composite + alarm when DI<0.8).
- [ ] **Step 5: Acceptance** — replayable; scrub or tap; switching prompt/swap re-runs; alarm is unmistakable; all numbers real-shaped; keyboard-operable controls.
- [ ] **Step 6: Verify** `npm run test` passes; preview captures the alarm state desktop+mobile; build passes.
- [ ] **Step 7: Commit** `feat(site): signature stand-trial audit-envelope moment`

### Task 2.5: Act 5 — Drift collapse (emotional)

**Files:** `three/scenes/DriftCollapse.jsx`, `sections/DriftSection.jsx`, `shaders/drift.frag`.

- [ ] **Step 1: 3D arc** — stable symmetric world → on scroll past "t=40" inject bias: pentagon deforms, equity vertex sags, lattice trembles, traces diverge, palette desaturates/reddens, motion jitters → **Page-Hinkley alarm fires** (decisive pulse) within ~8 prompts of scroll → composure regained.
- [ ] **Step 2: DOM** — Page-Hinkley framing; *"It doesn't just check once. It watches everything change — and catches it within 8 prompts."*; small CUSUM trace readout.
- [ ] **Step 3: Acceptance** — emotional: tension builds then resolves; symmetry break is felt; alarm timing reads as "caught fast"; scrubs with scroll.
- [ ] **Step 4: Verify** preview mid-collapse + post-alarm screenshots; build passes.
- [ ] **Step 5: Commit** `feat(site): drift collapse emotional act`

### Task 2.6: Act 6 — The Evidence

**Files:** `sections/EvidenceSection.jsx`, `components/{DataTable,CoverageRadar}.jsx`. (Mostly DOM/SVG; canvas recedes.)

- [ ] **Step 1:** DataTable from `results.json` — ARIA vs Granite/RAGAS/LlamaGuard coverage (✓/partial/✗) + latency row.
- [ ] **Step 2:** CoverageRadar SVG (6-axis) — ARIA fills all; baselines ≤2. Reuse as reduced-motion fallback radar.
- [ ] **Step 3:** Headline stat callout: equity uniquely catches **33–39%** missed by all others; ablation −17 composite.
- [ ] **Step 4: Acceptance** — precise, credible, instrument-styled; all numbers trace to paper; readable, accessible table semantics.
- [ ] **Step 5: Verify** preview desktop+mobile; build passes.
- [ ] **Step 6: Commit** `feat(site): evidence / results act`

### Task 2.7: Act 7 — Sovereignty (trust narrative)

**Files:** `three/scenes/Sovereignty.jsx`, `sections/SovereigntySection.jsx`.

- [ ] **Step 1: 3D** — contrast: data flying off to distant dark cloud nodes vs ARIA's contained glowing boundary holding everything inside.
- [ ] **Step 2: DOM** — lead *"Your questions never leave your machine."*; supporting small readouts: `<1.2s overhead`, `single 8GB consumer GPU`, `zero cloud calls` (demoted, not headline).
- [ ] **Step 3: Acceptance** — reads as privacy/sovereignty story, not a spec sheet; facts present but secondary.
- [ ] **Step 4: Verify** preview desktop+mobile; build passes.
- [ ] **Step 5: Commit** `feat(site): sovereignty trust act`

### Task 2.8: Act 8 — Close / CTA + Footer

**Files:** `sections/CloseSection.jsx`, `components/Footer.jsx`.

- [ ] **Step 1: 3D** — lattice contracts to a single calm node.
- [ ] **Step 2: DOM** — links: arXiv paper · `pip install aria-audit` · HF dataset · GitHub · ARIA assistant; BibTeX block (copy button); signature *"ARIA — Rajveer Singh Pall"*; footer with sole-author credit, MIT, email.
- [ ] **Step 3: Acceptance** — calm resolution; all links correct; BibTeX matches README; no AI/co-author credit anywhere.
- [ ] **Step 4: Verify** preview; build passes.
- [ ] **Step 5: Commit** `feat(site): close/CTA act + footer`

---

## Phase 3 — Polish, a11y, perf, deploy

### Task 3.1: Reduced-motion fallback

**Files:** `components/ReducedMotionFallback.jsx`; branch in `App.jsx`.

- [ ] **Step 1:** When `prefers-reduced-motion`, render a static editorial version: positioning headline, the 5 axes with formulas+numbers, the Stand-Trial result as a static before/after with the alarm shown, CoverageRadar, evidence table, sovereignty + close. No canvas, no scroll-jack.
- [ ] **Step 2: Test** `reducedMotion.test.js` extended: fallback chosen when matchMedia true.
- [ ] **Step 3: Verify** force reduced-motion → full argument survives, no motion; `npm run test` passes.
- [ ] **Step 4: Commit** `feat(site): static reduced-motion fallback experience`

### Task 3.2: Mobile + responsive tuning

- [ ] **Step 1:** Device tier in AuditCanvas/ParticleField (lower counts, simpler shaders, reduced bloom on small/touch). Stand-Trial becomes tap-through on touch.
- [ ] **Step 2:** Responsive type scale, section padding, HUD repositioning; no horizontal overflow.
- [ ] **Step 3: Verify** preview at 390/768/1440; 60fps mobile (or graceful 30 with fewer particles); build passes.
- [ ] **Step 4: Commit** `perf(site): mobile device tiers + responsive layout`

### Task 3.3: Performance pass

- [ ] **Step 1:** Confirm instancing on all particle/line fields; `frameloop="demand"`; lazy scene mount; dispose geometries/materials on unmount; clamp dpr; pause on hidden tab.
- [ ] **Step 2:** Lighthouse perf run; fix layout shift / oversized assets; compress og.png; subset/preload fonts.
- [ ] **Step 3: Verify** Lighthouse perf ≥ 85 desktop; steady 60fps scrolling on laptop.
- [ ] **Step 4: Commit** `perf(site): rendering + asset optimization`

### Task 3.4: Accessibility pass

- [ ] **Step 1:** Semantic landmarks (`header/main/section/footer`), heading order, alt text, focus-visible rings, keyboard for axes + trial controls, ARIA labels on readouts, contrast check on instrument-white.
- [ ] **Step 2: Verify** keyboard-only walkthrough reaches all interactive content; axe/Lighthouse a11y ≥ 95.
- [ ] **Step 3: Commit** `a11y(site): semantics, keyboard, contrast`

### Task 3.5: SEO + social + favicon/monogram

**Files:** `components/SEOHead.jsx`, `index.html`, `public/og.png`, `public/favicon.svg`.

- [ ] **Step 1:** Title, description, canonical, Open Graph + Twitter card, JSON-LD `ScholarlyArticle` (title, author Rajveer Singh Pall, arXiv). Pentagon monogram favicon. OG card with positioning line.
- [ ] **Step 2: Verify** meta present in built HTML; OG renders in a preview/validator; build passes.
- [ ] **Step 3: Commit** `feat(site): SEO, Open Graph, JSON-LD, pentagon monogram`

### Task 3.6: Site README + deploy config + attribution sweep

**Files:** `site/README.md`, `vercel.json`, `package.json`.

- [ ] **Step 1:** `site/README.md` — what it is, stack, `npm run dev/build`, deploy to Vercel, sole author Rajveer Singh Pall, no AI notices.
- [ ] **Step 2:** Confirm `vercel.json` SPA rewrite + asset cache headers; `vite build` output in `dist/`.
- [ ] **Step 3: Attribution sweep** — grep the whole `site/` for any AI/assistant/co-author/"Generated with" strings; remove. Confirm `package.json` author, footer, BibTeX, SEO JSON-LD all say Rajveer Singh Pall.
- [ ] **Step 4: Verify** `grep -ri -E "claude|anthropic|co-authored|generated with|assistant-cred" site/` returns nothing; `npm run build` passes.
- [ ] **Step 5: Commit** `docs(site): README, Vercel deploy config, attribution sweep`

### Task 3.7: Final integration QA

- [ ] **Step 1:** Full scroll top→bottom desktop + mobile: 8 acts morph one continuous world; signature moment + drift alarm land; reduced-motion fallback intact.
- [ ] **Step 2:** `npm run test` all pass; `npm run build` clean; `npm run preview` smoke.
- [ ] **Step 3: Commit** `chore(site): final integration QA`

---

## Self-Review (completed)

- **Spec coverage:** instrumentation aesthetic (0.2), single canvas + director (1.1–1.2), all 8 acts incl. revised hero/drift/sovereignty (2.1–2.8), signature expanded (2.4), baked real data (0.3), reduced-motion (3.1), mobile (3.2), perf (3.3), a11y (3.4), SEO (3.5), sole-author attribution (0.1/3.6). All spec sections mapped.
- **Placeholder scan:** none — visual tasks use explicit acceptance criteria + preview verification by design; deterministic tasks have real tests.
- **Type consistency:** data field names follow the real `AuditEnvelope` schema (calibration/faithfulness/consistency/equity/attribution/drift/composite_score); scoreMath weights 20/30/10/30/10 match `core.py`; `trialPrompts` equity uses `{di,eod,alarm}` consistently across 0.3 and 2.4.
