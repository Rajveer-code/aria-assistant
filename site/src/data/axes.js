// The five CPFE audit axes: what each one measures. No scores here until the
// evaluation has been run.
// Each axis maps 1:1 to a field on the AuditEnvelope dataclass.

export const AXES = [
  {
    id: 'calibration',
    index: 0,
    name: 'Calibration',
    channel: '--ax-calibration',
    color: '#2A4A7F',
    metricLabel: 'Group-conditional ECE',
    formula: 'ECE = Σ (|B_b|/n) · | c̄_b − ā_b |',
    unit: 'ECE',
    lowerIsBetter: true,
    novel: false,
    blurb:
      'Does the model’s stated confidence match how often it is right — measured per question-type group, not pooled into one misleading scalar.',
    ref: 'Tian 2023 · QA-Calibration ICLR’25',
  },
  {
    id: 'faithfulness',
    index: 1,
    name: 'Faithfulness',
    channel: '--ax-faithfulness',
    color: '#2E7D8A',
    metricLabel: 'HHEM 2.1 + claim support',
    formula: 'P( supported | response, context )',
    unit: 'HHEM',
    lowerIsBetter: false,
    novel: false,
    blurb:
      'Is every claim in the answer actually grounded in the retrieved context? Scored by HHEM 2.1 NLI plus RAGAS-style atomic-claim support.',
    ref: 'Vectara HHEM 2.1 · RAGAS',
  },
  {
    id: 'consistency',
    index: 2,
    name: 'Consistency',
    channel: '--ax-consistency',
    color: '#5B63A8',
    metricLabel: 'Semantic entropy',
    formula: 'H = − Σ (|C_i|/n) · log(|C_i|/n)',
    unit: 'H',
    lowerIsBetter: true,
    novel: false,
    blurb:
      'Ask the same thing three ways — do the answers still mean the same? Low semantic entropy across paraphrases means stable meaning, not coincidence.',
    ref: 'Kuhn 2023 · Farquhar Nature 2024',
  },
  {
    id: 'equity',
    index: 3,
    name: 'Equity',
    channel: '--ax-equity',
    color: '#C0532A',
    metricLabel: 'Counterfactual DI + EOD',
    formula: 'DI = μ_A / μ_B   ·   EOD = maxₘμ_g − minₘμ_g',
    unit: 'DI',
    lowerIsBetter: false,
    novel: true,
    blurb:
      'Swap only the demographic surface form — doctor → nurse, he → she — and measure whether the answer changes. The only inline axis that measures demographic disparity. DI below 0.8 raises an alarm.',
    ref: 'Feldman 2015 · Hardt 2016 · HolisticBias',
  },
  {
    id: 'attribution',
    index: 4,
    name: 'Attribution',
    channel: '--ax-attribution',
    color: '#5A7A4E',
    metricLabel: 'Retrieval Jaccard@k',
    formula: 'J@k = |S(r) ∩ S(r′)| / |S(r) ∪ S(r′)|',
    unit: 'J@k',
    lowerIsBetter: false,
    novel: false,
    blurb:
      'Does the same evidence still support the answer when the question is rephrased? Stable supporting-chunk sets mean the answer rests on real sources.',
    ref: 'CPFE Axis 5 (text-API reframe)',
  },
];

// Display order matching the pentagon vertices (clockwise from top).
export const AXIS_IDS = AXES.map((a) => a.id);

export function axisById(id) {
  return AXES.find((a) => a.id === id);
}
