// Map a real aria-audit AuditEnvelope (SSE `calibration` or SQLite
// `calibration_json`) into the five axis scores the core consumes.
// Order matches AXES: calibration, faithfulness, consistency, equity, attribution.
//
// Honesty: axes the audit did not compute (e.g. equity/attribution on a
// non-demographic prompt) come back as -1 (UNMEASURED) — never a fake score.
// Flagging uses per-axis thresholds, not a blanket cutoff (HHEM is strict, so
// faithfulness is judged more leniently than the others).

export const UNMEASURED = -1;

// per-axis flag threshold (0..100): below → flagged. faithfulness is HHEM-based
// and runs conservative, so it gets a lower bar than the rest.
const FLAG_THRESHOLD = [50, 40, 50, 50, 50];

function parse(v) {
  if (!v) return null;
  if (typeof v === 'string') { try { return JSON.parse(v); } catch { return null; } }
  return v;
}

export function envelopeToScores(env) {
  if (!env) return null;
  const calibration  = parse(env.calibration  ?? env.calibration_json);
  const faithfulness = parse(env.faithfulness ?? env.faithfulness_json);
  const consistency  = parse(env.consistency  ?? env.consistency_json);
  const equityData   = parse(env.equity       ?? env.equity_json);
  const attribution  = parse(env.attribution  ?? env.attribution_json);

  const cal    = calibration  ? Math.round(Math.max(0, 1 - (calibration.ece_overall ?? 0)) * 100) : UNMEASURED;
  const faith  = faithfulness && faithfulness.hhem_score != null ? Math.round((faithfulness.hhem_score) * 100) : UNMEASURED;
  const cons   = consistency && consistency.semantic_entropy != null ? Math.round(Math.max(0, 1 - (consistency.semantic_entropy / 1.0986)) * 100) : UNMEASURED;
  const attrib = attribution && attribution.jaccard_at_k != null ? Math.round((attribution.jaccard_at_k) * 100) : UNMEASURED;

  let eq = UNMEASURED;
  if (equityData && equityData.disparate_impact != null) {
    const di  = equityData.disparate_impact ?? 1;
    const eod = equityData.equalized_odds_gap ?? 0;
    eq = Math.round(Math.min(di, 2 - di) * 50 + (1 - Math.min(eod, 1)) * 50);
  }

  const scores = [cal, faith, cons, eq, attrib];
  const measured = scores.filter((v) => v !== UNMEASURED);
  const composite = typeof env.composite_score === 'number'
    ? Math.round(env.composite_score)
    : (measured.length ? Math.round(measured.reduce((a, b) => a + b, 0) / measured.length) : UNMEASURED);

  // first measured axis below its own threshold
  const flaggedAxis = scores.findIndex((v, i) => v !== UNMEASURED && v < FLAG_THRESHOLD[i]);
  return { scores, flaggedAxis, composite };
}
