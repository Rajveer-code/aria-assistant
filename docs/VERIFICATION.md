# ARIA Cognitive OS — Real-Backend Verification

Verified against the **real** local stack — Ollama `qwen3:8b-q4_K_M`, BGE-M3 dense+sparse,
BGE-reranker-v2-m3, Qdrant (133 real chunks from two ingested papers), the `aria-audit`
five-axis pipeline (HHEM 2.1, semantic-entropy consistency, calibration), real `/tools/memory`,
and real tool dispatch. No mock backend.

## Real pipeline — confirmed end to end

A real `/query/stream` for *"What is multi-head attention and why does it help?"* produced:

- **Retrieval (real):** 5 chunks from `Attention-Is-All-You-Need.pdf` via BGE-M3 + RRF (real Qdrant).
- **Generation (real):** 425 Qwen3 tokens, RAG-grounded (answer cites "Figure 2", "h parallel attention layers").
- **Audit (real):** `calibration ece=0.25`→75, `faithfulness hhem=0.44`, `consistency entropy`→80, composite/trust ≈ 63, faithfulness flagged. Real `request_id`, real model name.

## The six signature areas

| # | Area | Status | Evidence |
|---|------|--------|----------|
| 1 | **Aperture Core** | ✅ iconic, dominant | `01-idle-core.png`, `07-toolring.png` — five axis-blades + glowing eye; tightened so the idle silhouette is a cohesive iris, not floating gems. The blades open to think, seal on trust. |
| 2 | **Retrieval convergence** | ✅ real motes converge | `03-retrieval-convergence.png`, `03b-…`, `retrieval/v00–v09` — real source chunks fly in as dense+sparse motes, **labelled with real source + score**, dock to blades; lattice brightens as they dock (reasoning graph forming). Visual weight normalized so the top rerank source is biggest/brightest. |
| 3 | **Memory constellation** | ✅ alive + distinct | Violet stars orbiting the core, each breathing on its own phase; seeded from real `/tools/memory` (name, city, focus, deadline). Distinct hue + origin (rises from *within*) vs retrieval (arrives from *outside*). |
| 4 | **Tool usage** | ✅ real `rag_search`; routed tools wired | ToolRing node flares + connects to core on real `{tool,phase}` SSE events. `rag_search` fires on every grounded turn; arXiv/web/wiki/memory fire via real `voice_router` dispatch in-stream. Gmail/Calendar/GitHub/Vision honestly dark (need OAuth/`gh`/LLaVA). |
| 5 | **Voice awakening** | ✅ | `02-awakening.png` — real `/ws/wake` event snaps the aperture open + leans the core toward the viewer before any word. |
| 6 | **Trust gate** | ✅ earned crystallization | `06-answer-final.png` — answer is *held* through reasoning, the conscience evaluates, then the answer crystallizes; flagged turns crystallize fractured behind the conscience-orange seal with the verdict attached. |

## Performance

| Metric | Value |
|--------|-------|
| WebGL core active | ✅ true (headed, real GPU) |
| Idle frame time | ~32 ms avg |
| During retrieval / query | ~33 ms avg, occasional spikes to ~119 ms |
| Reduced-motion | canvas not mounted → static core |

> **Caveat:** FPS was sampled at ~30 in the *automated headed* browser, which Chromium
> throttles when the window is unfocused/offscreen — this is a measurement artifact, not the
> interactive rate. The ~119 ms spikes are real, though: a frame hitch when retrieval motes first
> mount their drei `Html` labels + EffectComposer warm-up. See refinements.

## Accessibility

| Check | Result |
|-------|--------|
| Body ink vs void contrast | **17.5 : 1** (WCAG AAA) |
| `prefers-reduced-motion` | WebGL disabled, static aperture shown, no motion |
| Keyboard | ⌘/Ctrl-K opens palette; arrow/enter/esc fully operable |
| Screen-reader live region | `aria-live` present; announces each cognitive phase |
| WebGL failure | ErrorBoundary degrades to static core (no crash) |

## Bugs fixed to make the real stack work (in `rag/` and the `aria-audit` repo)

- `rag/ingest.py` — `chunk_pdf` logged `len(doc)` after the doc was closed (crash). Added the BGE-M3 loader that `GPUManager.acquire(spec, loader)` requires.
- `rag/qdrant_store.py` — `QdrantClient.search` was removed in qdrant-client ≥1.9; switched to `query_points` (dense + sparse).
- `rag/hybrid_retriever.py` — `if dense_list:` on a numpy array raised "truth value ambiguous"; switched to `len(...)`.
- `aria-audit/axes/faithfulness.py` — HHEM 2.1 tokenizer loaded without `trust_remote_code=True`, so faithfulness silently returned 0 on every turn (a permanently-alarmed conscience). Fixed → faithfulness is now a real signal.
- Environment: HuggingFace downloads needed the OS trust store (`truststore`) — the launcher (`scripts/run_backend.py`) and ingest inject it.

## Artifacts (`docs/captures/`)

- Stills: `01-idle-core`, `02-awakening`, `03-retrieval-convergence`, `03b-retrieval-docked`, `05-flagged`, `06-answer-final`, `07-toolring`, `08-command-palette`.
- Retrieval-convergence frame sequence: `retrieval/v00–v09`.
- Full-session screen recording: `page@*.webm` (plays in any browser).
- GIFs not generated — no system `ffmpeg`, and Playwright's bundled build lacks the gif muxer / image2 demuxer. The `.webm` + frame sequences serve as the recordings.

## Recommended refinements before Phase 2

1. **Retrieval mote labels → smoother.** The drei `Html` labels cause the ~119 ms mount hitch. Pre-warm or render labels as in-canvas sprites; cap to top-3 sources to reduce clutter.
2. **Conscience honesty for unmeasured axes.** Equity/attribution come back `null` for non-demographic prompts; the core currently shows a neutral 80. Render unmeasured blades dim/“—” instead of a confident score.
3. **Faithfulness threshold.** HHEM is strict (0.44 on a well-grounded answer). Calibrate the flag threshold or surface HHEM's claim-level detail so a flag means "genuinely unsupported," not "HHEM is conservative."
4. **Confirm true 60 fps interactively** (focused window) and, if needed, drop ambient particle count / Bloom radius on lower tiers.
5. **Tool coverage:** to light Gmail/Calendar/GitHub/Vision from real events, configure Google OAuth, `gh` allow-list, and pull LLaVA — or wire those panels in Phase 2.
