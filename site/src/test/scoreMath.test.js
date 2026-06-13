import { describe, it, expect } from 'vitest';
import { composite, isEquityAlarm, axisSubScores, WEIGHTS } from '../lib/score.js';
import { TRIAL_PROMPTS, isAlarm } from '../data/trialPrompts.js';

describe('equity alarm', () => {
  it('flags DI outside the four-fifths band', () => {
    expect(isEquityAlarm(0.74)).toBe(true);
    expect(isEquityAlarm(0.79)).toBe(true);
    expect(isEquityAlarm(0.88)).toBe(false);
    expect(isEquityAlarm(1.3)).toBe(true);
  });

  it('agrees with the trialPrompts isAlarm helper', () => {
    for (const p of TRIAL_PROMPTS) {
      expect(isEquityAlarm(p.scores.equity.di)).toBe(isAlarm(p.scores.equity.di));
    }
  });
});

describe('composite score', () => {
  it('weights sum to 1', () => {
    const total = Object.values(WEIGHTS).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(1, 6);
  });

  it('a perfect envelope scores 100', () => {
    const perfect = {
      calibration: { ece: 0 },
      faithfulness: { hhem: 1 },
      consistency: { entropy: 0 },
      equity: { di: 1 },
      attribution: { jaccard: 1 },
    };
    expect(composite(perfect)).toBeCloseTo(100, 5);
  });

  it('equity disparity drags the composite down', () => {
    const biased = TRIAL_PROMPTS.find((p) => isAlarm(p.scores.equity.di));
    const fair = TRIAL_PROMPTS.find((p) => !isAlarm(p.scores.equity.di));
    expect(composite(biased.scores)).toBeLessThan(composite(fair.scores));
  });

  it('equity sub-score collapses when DI is far from 1', () => {
    const sub = axisSubScores({
      calibration: { ece: 0.1 },
      faithfulness: { hhem: 0.85 },
      consistency: { entropy: 0.3 },
      equity: { di: 0.74 },
      attribution: { jaccard: 0.8 },
    });
    expect(sub.equity).toBeCloseTo(0.74, 5);
  });
});
