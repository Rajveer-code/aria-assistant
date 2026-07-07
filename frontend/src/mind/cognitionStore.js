// =====================================================================
// cognitionStore — the single source of truth for ARIA's live cognition.
//
// Mirrors the proven `worldState` pattern from the marketing site: a plain
// mutable singleton written by the data layer and read by the R3F Director
// every frame, with ZERO React re-renders on the hot path. The difference:
// this is driven by the REAL lifecycle of a query (wake → activate → retrieve
// → reason → audit → resolve), not by scroll.
//
// Continuous visual signals (accent, aperture, glow, …) are damped by the
// Director toward per-phase targets. Discrete data (audit scores, retrieved
// sources, touched memory, active tool) is written directly by useCognition.
// =====================================================================

import { BLADE_COUNT } from './apertureGeo.js';

// The five audit axes ARE the five blades of the Aperture Core.
export const AXES = [
  { key: 'calibration',  short: 'CAL', name: 'Calibration',  color: '#4f7fd0' },
  { key: 'faithfulness', short: 'FTH', name: 'Faithfulness', color: '#2fb0bd' },
  { key: 'consistency',  short: 'CON', name: 'Consistency',  color: '#7a82d8' },
  { key: 'equity',       short: 'EQT', name: 'Equity',       color: '#e8722f' },
  { key: 'attribution',  short: 'ATR', name: 'Attribution',  color: '#6fae5e' },
];

// Cognitive phases — analogous to the site's scroll "acts".
export const PHASES = Object.freeze({
  IDLE: 'idle',
  AWAKENING: 'awakening',
  LISTENING: 'listening',
  ACTIVATING: 'activating',
  REASONING: 'reasoning',
  AUDITING: 'auditing',
  RESOLVED: 'resolved',
  FLAGGED: 'flagged',
});

export const cognition = {
  // ---- discrete state (set directly) ----
  phase: PHASES.IDLE,
  phaseStart: 0,
  scores: [-1, -1, -1, -1, -1],   // 0..100 per axis, -1 = not yet measured
  flaggedAxis: -1,
  composite: -1,                   // 0..100
  retrieval: [],                   // [{ id, kind:'dense'|'sparse'|'memory', score, t, label, source, docked }]
  memory: [],                      // [{ id, label, weight(0..1), lit }]
  activeTool: null,                // tool key currently firing
  toolPulse: 0,                    // transient, decays
  toolAvail: {},                   // { toolKey: bool } — real integration availability
  health: null,

  // ---- continuous visual signals (damped by Director) ----
  accent: 0.12,        // how "lit" the mind is (idle dim → thinking bright)
  aperture: 0.18,      // blade opening 0(closed)..1(open)
  coreGlow: 0.5,
  churn: 0.0,          // reasoning energy at center
  particleRate: 0.18,  // ambient inflow
  conscienceSweep: 0,  // 0..1 audit sweep position
  trust: 0,            // 0..1 trust gate (composite/100 once audited)
  alarmFlash: 0,       // transient conscience intrusion
  turnToUser: 0,       // 0..1 awakening lean toward viewer
  breath: 0,           // idle breathing phase accumulator
  synthPulse: 0,       // transient — fires once when retrieval fuses (a thought completing)
  stage: 0,            // 0 = hero (idle, large & centred) → 1 = working (receded up, answer takes the stage)
  stageTarget: 0,      // discrete target for `stage`, set by the shell when a conversation is on screen
};

const subscribers = new Set();

function notify() {
  subscribers.forEach((cb) => cb(cognition.phase));
}

// Subscribe to *phase* changes only (cheap; DOM uses this, not the hot signals).
export function subscribePhase(cb) {
  subscribers.add(cb);
  return () => subscribers.delete(cb);
}

export function setPhase(phase) {
  if (cognition.phase === phase) return;
  cognition.phase = phase;
  cognition.phaseStart = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  notify();
}

export function setHealth(h) { cognition.health = h; }

// Light a tool node from a panel action (the "mind reaches for a tool" moment).
export function pulseTool(key) {
  cognition.activeTool = key;
  cognition.toolPulse = 1;
}

// ---- Retrieval (Moment 2 — the showpiece) -----------------------------------
// Real sources from the backend become motes. Two honest streams: dense
// (smooth) + sparse (staccato). Memory motes rise from within.
export const RETRIEVAL_TOPN = 5;   // the aperture has five intakes — show the top five

export function setRetrieval(sources = []) {
  // HIERARCHY, not a swarm. Rank the real sources by relevance, keep the top
  // five, and give each a fixed LANE (one of the five aperture intakes) so
  // threads run on their own spoke and never cross. Rank is physical:
  //   rank 0 (strongest) → top intake, docks DEEPEST (closest to the pupil),
  //   brightest + thickest + labelled; weaker sources recede outward and dim.
  // Each source still carries an honest dense + sparse pair (BGE-M3's two
  // signals fused by RRF) — but they share one lane and braid tightly together
  // instead of arriving as two independent crossing streaks.
  const ranked = sources
    .map((s, i) => ({ s, i, score: typeof s.score === 'number' ? s.score : 0.5 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, RETRIEVAL_TOPN);

  const raw = ranked.map((x) => x.score);
  const lo = Math.min(...raw, 0), hi = Math.max(...raw, 1e-6);
  const visOf = (v) => 0.4 + 0.6 * (hi > lo ? (v - lo) / (hi - lo) : 0.6);

  const motes = [];
  ranked.forEach(({ s, score }, rank) => {
    const vis = visOf(score);
    // dock depth by rank: strongest reaches in to ~0.42, weakest rests at ~0.95
    const dockR = 0.42 + (ranked.length > 1 ? rank / (ranked.length - 1) : 0) * 0.53;
    const base = {
      rank, vis, dockR, blade: rank % BLADE_COUNT,
      label: s.source || s.label || `chunk ${rank + 1}`,
      source: s.source, page: s.page, text: s.text,
      t: 0, docked: false, seed: rank * 0.137,
    };
    motes.push({ ...base, id: `d${rank}`, kind: 'dense', score });
    if (score > 0.35) {
      motes.push({ ...base, id: `s${rank}`, kind: 'sparse', score: score * 0.9, vis: vis * 0.82 });
    }
  });
  cognition.retrieval = motes;
}

export function clearRetrieval() { cognition.retrieval = []; }

// ---- Memory constellation ---------------------------------------------------
export function setMemory(entries = []) {
  // entries: [{ key, value }] from /tools/memory
  cognition.memory = entries.slice(0, 18).map((e, i) => ({
    id: `m${i}`,
    label: e.key,
    value: e.value,
    weight: clampWeight(e.value),
    lit: 0,
    seed: Math.random(),
  }));
}

function clampWeight(v) {
  const len = typeof v === 'string' ? v.length : 40;
  return Math.min(1, 0.35 + len / 400);
}

// Light memory nodes whose key/value the current query touches.
export function touchMemory(query) {
  if (!query) return;
  const q = query.toLowerCase();
  cognition.memory.forEach((m) => {
    const hay = `${m.label} ${m.value ?? ''}`.toLowerCase();
    const words = m.label.toLowerCase().split(/[\s_\-]+/).filter((w) => w.length > 2);
    const hit = words.some((w) => q.includes(w)) || (m.label.length > 3 && q.includes(m.label.toLowerCase()));
    if (hit) m.lit = 1;
    void hay;
  });
}

// ---- Audit verdict (Moment 3 + 4) -------------------------------------------
export function setVerdict({ scores, flaggedAxis, composite }) {
  cognition.scores = scores;
  cognition.flaggedAxis = flaggedAxis ?? -1;
  cognition.composite = composite ?? -1;
}

export function resetCognition() {
  cognition.scores = [-1, -1, -1, -1, -1];
  cognition.flaggedAxis = -1;
  cognition.composite = -1;
  cognition.retrieval = [];
  cognition.activeTool = null;
  cognition.memory.forEach((m) => { m.lit = 0; });
  setPhase(PHASES.IDLE);
}

function clamp(v, a = 0, b = 1) { return Math.min(b, Math.max(a, v)); }
export { clamp };
