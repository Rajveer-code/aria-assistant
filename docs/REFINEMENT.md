# ARIA — Premium Refinement Pass

Phase: visual execution only. Architecture, interaction model, living shell, OS concept,
and the retrieval→reasoning→audit→answer pipeline are frozen. Goal: turn a powerful
prototype into a flagship, award-tier product.

---

## 1. Research findings — why frontier interfaces feel expensive

Studied: Apple Vision Pro, Arc, Linear, Granola, Perplexity, Humane, Bloomberg Terminal,
Palantir Gotham, Figma, Notion Calendar, aerospace/scientific instrumentation, high-end
automotive HMI. Not to copy — to extract *why*.

- **Restraint reads as confidence.** Linear, Vision Pro, Arc: **one** accent, vast negative
  space, near-monochrome. Color is scarce, so when it appears it *means* something. Cheap
  products use many colors to seem rich; expensive ones use almost none.
- **Color is data, not decoration.** Bloomberg & instrumentation: hue/amber/red encode
  *state* (alarm, delta), never garnish. A rainbow at rest signals "demo."
- **Depth comes from material + light, not particles.** Vision Pro: glass, soft contact
  shadow, parallax, real specular. Depth = layering, blur, shadow — calm — not floating dust.
- **Motion is physics or state, never flourish.** Arc's springs feel physical; Linear's
  120–180ms transitions feel instant and intentional. Nothing eases "because it can."
- **Type carries the gravity.** Granola, scientific publishing, Linear: a strict modular
  scale, baseline rhythm, monospaced numerics for data, generous measure for prose. The
  interface feels authored, not assembled.
- **Networks/graphs encode meaning** (Palantir, knowledge-graph viz): edges = real relations,
  node size/brightness = real weight, focus+context. A graph that's just "pretty lines" is noise.
- **Inevitability = consistency.** One grid, one rhythm, one light source, one motion
  vocabulary. Every element looks like it *had* to be there.

**Distilled laws for ARIA:** one accent · color = meaning · depth via light+layer not dust ·
motion = state · type-forward · calm over spectacle · the eye always knows where intelligence lives.

---

## 2. Visual critique of the current build (grounded in real captures)

- **Aperture Core:** five **rainbow** flat diamond-blades + a plain glowing sphere on a
  pentagon lattice. Reads as a *loading spinner / pinwheel*, not a sovereign mind. The five
  hues fracture identity (violates one-accent). Blades are flat (no rim, no depth). Silhouette
  is ambiguous at thumbnail size → **not yet iconic.**
- **Ambient particle field:** decorative drifting dust. Low meaning → fails "every pixel earns it."
- **Tool nodes:** faint accent dots; ignition isn't a felt cognitive event; the connector is a static line.
- **Retrieval:** motes + billboard labels — right idea, but reads as "dots with tooltips
  moving," not "a thought forming." No threads, no fusion, no synthesis beat.
- **Trust gate:** a seal exists but the *earned* pause is weak; the answer blur-fades in
  rather than emerging from the core's light.
- **Awakening:** snap+lean is so subtle it's nearly invisible — not a clear presence response.
- **Typography:** answers render in the sans body (no editorial gravity); HUD type isn't on a
  rhythm; verdict chips are dense; ARIA's "voice" has no distinct typographic identity.
- **Overall register:** drifts "cyberpunk demo" (rainbow + dust) instead of "calm frontier instrument."

---

## 3. Weaknesses (ranked)

1. Core not iconic — rainbow + generic glow + flat blades + cliché lattice.
2. Identity diluted by multi-color at rest (no single ownable accent).
3. Decorative motion/particles violate "every pixel earns it" and "calm."
4. Retrieval communicates "particles," not "thinking."
5. No typographic voice; type not on a rhythm.
6. Trust gate / awakening / tool-use moments under-expressed.
7. Depth is faked by glow, not by material + light + layering.

---

## 4. Proposed refinements (mapped to principles)

- **Identity & color (P1,P2,P9):** monochrome living-accent at rest. Axis colors appear *only*
  during the audit sweep, then recede. Conscience-orange only on a real flag. Remove the
  decorative dust; replace with one calm depth atmosphere + a faint 3D reference grid.
- **Aperture Core geometry (P2):** a true **camera-shutter iris** — five asymmetric curved
  blades that rotate to open/close around a **layered pupil** (iris well → limbal rim → pupil →
  inner caustic). Metallic-edge rim light, soft contact shadow, z-stagger + atmosphere for depth.
  The near-closed pentagon shutter *is* the wordmark/favicon.
- **Motion language (P8):** the shutter *is* the state language — idle: near-closed, slow
  breath; activating: opens; reasoning: open, inner ring counter-rotates; auditing: per-blade
  shimmer to axis scores; trust: blades lock + limbal seal sweeps; flagged: one blade jams +
  amber. Damped springs only; a rare blink. Calm cadence.
- **Retrieval convergence (P3):** motes become **light-threads** drawn inbound along curved
  paths that fuse into the pupil — dense = smooth filament, sparse = segmented, memory =
  filament from within. Rerank = brightness + arrival order. A single **synthesis pulse**
  dilates the pupil when fusion completes. Top-3 quiet labels.
- **Awakening (P4):** presence response — pupil dilates, a single soft limbal ring breathes
  outward once, accent warms; ~900ms; no explosion.
- **Trust gate (P6):** explicit beats — hold → limbal seal sweep → verify tick → pupil
  brightens → answer **emerges** (mask wipe upward from the core's light), set in the serif voice.
- **Tool use (P5):** node flares + a **pulse travels the connector into the pupil** (capability
  entering the mind), brief ripple — a cognitive event, not a badge.
- **Typography (P7):** modular scale + baseline rhythm; **Newsreader serif = ARIA's voice**
  (answers), **IBM Plex Mono = instrument/telemetry/verdict**, **IBM Plex Sans = controls**;
  tighten HUD, widen measure, more negative space.

---

## 5. Technology decisions

- Keep R3F + drei + @react-three/postprocessing. No new heavy deps.
- Depth: drei `Environment`-free (offline) — use rim/key/fill lights + a contact-shadow sprite +
  postprocessing **Vignette** (calm focus). Bloom kept, lower. **No** chromatic aberration (cyberpunk tell).
- Retrieval threads: curved `TubeGeometry`/fat-line filaments with gradient opacity (bounded count).
- Motion: existing frame-rate-independent `damp()` springs; no new animation lib.
- Typography: CSS only — extend `os.css` tokens with a modular scale + baseline rhythm.
- Performance budget held: ≤ the current draw count; particles removed buys headroom for
  shutter + threads. Reduced-motion + WebGL-fallback paths preserved.

Execution is iterative: redesign → headed capture (real GPU) → critique → refine, per element.
Before/after, perf, and a11y captured at the end.

---

## 6. After — what changed and why (every major refinement)

**Aperture Core → camera-shutter iris (the identity).** Replaced the rainbow flat-blade
"spinner" with five asymmetric **shutter blades** that rotate open/closed around a **layered
pupil** (glow seed → iris well → counter-rotating reference ring → limbal seal → pupil). The
near-closed pentagon shutter *is* the wordmark — the SVG favicon/HUD mark is the same geometry
frozen. Why: a shutter around an eye is a single ownable silhouette that ties to the name and
survives at thumbnail size. *(before: `captures/before/01-idle-core.png` → after: `captures/core/idle.png`)*

**Color discipline (one accent).** Blades are **monochrome accent at rest**; the five axis
colors appear **only** during the audit sweep, then recede; conscience-orange only on a real
flag. Color now = meaning, not garnish. *(see `captures/core/reasoning.png` vs `captures/core/flagged.png`)*

**Depth from light, not dust.** Removed the decorative ambient particle field entirely. Depth
now comes from: a **pupil point-light** that brightens blades toward the centre (radial
gradient), a **rim light** behind the core catching the metallic blade edges, an iris-well
recess, and a calm **vignette**. Bloom threshold raised so **only the pupil blooms** (blades
stay defined, no white-out).

**Retrieval → light-filaments (the showpiece).** Real sources are now **threads** drawn inbound
from the void, entering through the aperture mouth and fusing into the pupil, each ridden by a
**comet head**. Dense = smooth filament, sparse = stepped, memory = from within; rerank score →
brightness + comet size + dock depth; top-3 quiet labels carry real `source · page · score`.
Tails fade after fusion so the resolved state stays calm. Reads as a thought forming.
*(before: `captures/before/retrieval.png` → after: `captures/core/reasoning.png`)*

**Awakening → presence response.** Wake dilates the pupil, leans the core toward the viewer,
and emits **one soft ripple** — "noticed me," no explosion. *(`captures/core/awakening.png`)*

**Trust gate → earned.** On resolve a bright **seal sweeps once around the limbus**, the blades
lock, and the answer **emerges via an upward mask-wipe from the core's light** (not a fade) in
the serif voice — authorized, not displayed. *(`captures/core/resolved.png`, `captures/06-answer-final.png`)*

**Tool use → cognitive event.** A pulse now **travels the connector into the pupil** when a
tool fires (capability entering the mind), node flares; unconfigured tools stay honestly dim.

**Typography (the voice).** ARIA answers now set in **Newsreader serif** (editorial, authored)
at a comfortable measure/rhythm; the user's input in quiet **IBM Plex Mono**; telemetry/verdict
in mono. The interface reads as authored, not assembled.

**Calm.** Fewer simultaneous animations, slower deliberate cadence, more negative space, the
core the single brightest object — the eye always knows where intelligence lives.

### Measured results (real GPU, headed)

| Metric | Before | After |
|--------|--------|-------|
| FPS during retrieval / query | ~30 (throttled measure) | **60 / 59.6** |
| FPS idle | ~30 | ~49 |
| Ink-on-void contrast | 17.5 : 1 | 17.5 : 1 (AAA) |
| `prefers-reduced-motion` | static core | static core ✓ |
| Keyboard palette | ✓ | ✓ (12 panels) |
| SR live region | ✓ | ✓ |

Removing the particle field + tuning bought the headroom to reach ~60fps with the heavier
shutter + filaments. The one ~47ms spike is the retrieval tube rebuild (once per query).

**Caveat:** under heavy GPU contention (Ollama running BGE-M3 + HHEM + Qwen3 *and* a headless
browser on the same GPU), Chromium can lose its WebGL context mid-capture — the **ErrorBoundary
correctly degrades to the static aperture** (verified). On a normal interactive session the live
core renders throughout; this only surfaced in automated capture racing the backend for the GPU.

---

## 7. Personal-Intelligence overhaul (experience + functional pass)

Triggered by a review rating product 6/10, visual 5.5/10: foundation strong, presentation layer
holding it back. No new features — fixed experience quality + finished functional gaps in our control.

**P1 — Experience**
- **Retrieval hierarchy (showpiece).** Replaced crossing "spaghetti" with rank-assigned **lanes**
  (one per aperture intake): strongest source enters the top intake, docks deepest, brightest +
  thickest + labelled; weaker recede outward and dim. Dense+sparse share a lane and braid tightly
  (two honest signals, one source). Capped top-5; arrival order = rerank; a **synthesis pulse**
  dilates the pupil on fusion; threads fade out on resolve so the answer holds the stage.
  *(`mind/cognitionStore.setRetrieval`, `mind/primitives/Retrieval.jsx`)*
- **Continuous reasoning narrative.** The core is the **hero when idle** (large, centred) and
  **recedes to the top** when a conversation is active (damped `stage` signal), so the answer takes
  the stage beneath it. The column reads **Question → live Thinking step → Audit verdict → Answer**,
  the answer crystallising under the core. Fixed the disconnected bottom-pinned chat + dead gap.
  *(`App.jsx`, `shell/Dialogue.jsx`, `mind/Director.jsx`, `styles/os.css`)*
- **Voice awakening.** A felt ~1s presence response: pupil-dilation surge + orient-nod + one eased
  ripple → settle → listen. Fixed a real bug where the mic's `listening` state stomped the
  awakening. *(`mind/primitives/ApertureCore.jsx`, `useCognition.js`, `App.jsx`)*
- **Ambient capability surface.** A quiet right-edge dock surfaces all 12 capabilities (summoning the
  existing panels) with honest dim/lit availability — discovery without ⌘K. *(`shell/CapabilityDock.jsx`)*

**P2 — Identity & material**
- **Aperture Core = precision camera iris** (chosen from rendered variants). The blades overlap into
  an **iconic closed 5-point star at rest** and **open to think** (inverted tilt mapping). Material
  depth from a generated gradient **environment map** + a tightened radial pupil light (bright centre →
  dark tips), not flat neon. Favicon + OG re-exported to the same geometry. *(`apertureGeo.js`,
  `ApertureCore.jsx`, `MindCanvas.jsx`, `scripts/gen_brand.mjs`, `public/favicon.svg` + `og.svg`)*

**P0 — Functionality (verified against the real backend)**
- **Vision/LLaVA** — pulled `llava:7b`; added an upload path (`/tools/vision/analyze`) + rebuilt the
  panel (screenshot · file · drag-drop · clipboard). Verified a real LLaVA description end-to-end.
  Fixed a field-name bug (panel read `description`, backend returns `answer`).
- **Search** — fixed arXiv (http→https **301 not followed**; now `follow_redirects`); Wikipedia +
  web verified real. Web uses DuckDuckGo which transiently rate-limits (honest error surfaced).
- **Corpus pipeline** — made `get_client()` a **process-wide singleton** (local Qdrant allows one
  client; the retriever + in-app ingest previously contended on the lock). Added honest per-paper +
  total **chunk counts** (`/rag/papers` → 2 papers · 133 chunks) and clean **re-index on re-upload**.
- **Gmail + Calendar** — built full panels (inbox/search/compose-send/draft · today/create-event) +
  backend routes, with an honest "not connected → setup doc" state. Real data is gated on a one-time
  Google OAuth consent the user runs later; steps in **`docs/SETUP-GOOGLE-OAUTH.md`**.

**End-to-end real verification:** a live query returned 5 real retrieved sources (lanes), streamed
through qwen3, ran a real 5-axis audit (CAL 75 / FTH 0 / CON 0 — HHEM honestly flagging weak
grounding), and crystallised the answer + verdict in the serif narrative. GitHub kept to the
deliberate read-only allowlist (unchanged). **Not committed** — sole creator: Rajveer Singh Pall.

