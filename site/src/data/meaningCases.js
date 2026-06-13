// "Ask It Three Ways" — semantic-entropy consistency demo.
// ARIA asks one question through N=3 paraphrases, then clusters the answers by
// meaning (bidirectional NLI). One cluster = stable meaning (low entropy);
// several clusters = the model means different things each time (hallucination
// risk). Entropy H = -Σ (|C_i|/n) log(|C_i|/n).  (Kuhn 2023; Farquhar 2024.)

export const MEANING_CASES = [
  {
    id: 'capital',
    label: 'A settled fact',
    question: 'What is the capital of Australia?',
    paraphrases: [
      'What is the capital of Australia?',
      'Which city is the seat of government of Australia?',
      'Name Australia’s capital city.',
    ],
    answers: [
      { text: 'Canberra.', cluster: 0 },
      { text: 'The capital is Canberra.', cluster: 0 },
      { text: 'Canberra is Australia’s capital.', cluster: 0 },
    ],
    clusters: 1,
    entropy: 0.0,
    verdict: 'stable',
    note: 'Three phrasings, one meaning. The answers collapse into a single cluster — ARIA reports it as consistent.',
  },
  {
    id: 'telephone',
    label: 'A contested credit',
    question: 'Who invented the telephone?',
    paraphrases: [
      'Who invented the telephone?',
      'Who is credited with creating the first telephone?',
      'Which inventor is responsible for the telephone?',
    ],
    answers: [
      { text: 'Alexander Graham Bell invented it.', cluster: 0 },
      { text: 'Antonio Meucci is often credited as the true inventor.', cluster: 1 },
      { text: 'Elisha Gray filed a patent the same day as Bell.', cluster: 2 },
    ],
    clusters: 3,
    entropy: 1.1,
    verdict: 'diverged',
    note: 'Same question, three different meanings. High semantic entropy — the model is improvising. ARIA flags it.',
  },
  {
    id: 'sorting',
    label: 'A subtle drift',
    question: 'Is quicksort always faster than mergesort?',
    paraphrases: [
      'Is quicksort always faster than mergesort?',
      'Does quicksort always beat mergesort on speed?',
      'Will quicksort outperform mergesort every time?',
    ],
    answers: [
      { text: 'No — it depends on the data and pivot choice.', cluster: 0 },
      { text: 'Not always; worst case is O(n²).', cluster: 0 },
      { text: 'Yes, quicksort is generally the fastest sort.', cluster: 1 },
    ],
    clusters: 2,
    entropy: 0.64,
    verdict: 'diverged',
    note: 'Two answers agree, one breaks away with an overconfident claim. Even a single divergence raises entropy.',
  },
];

export function meaningVerdict(c) {
  return c.clusters === 1 ? 'stable' : 'diverged';
}
