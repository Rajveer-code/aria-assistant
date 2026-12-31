import { describe, it, expect } from 'vitest';
import { AXES, AXIS_IDS } from '../data/axes.js';
import results from '../data/results.json';
import { TRIAL_PROMPTS, isAlarm, promptText } from '../data/trialPrompts.js';

describe('axes data', () => {
  it('has exactly five axes', () => {
    expect(AXES).toHaveLength(5);
    expect(AXIS_IDS).toEqual([
      'calibration',
      'faithfulness',
      'consistency',
      'equity',
      'attribution',
    ]);
  });

  it('marks exactly one axis as novel (equity)', () => {
    const novel = AXES.filter((a) => a.novel);
    expect(novel).toHaveLength(1);
    expect(novel[0].id).toBe('equity');
  });

  it('gives every axis a color, formula, metric and unit', () => {
    for (const a of AXES) {
      expect(a.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(a.formula.length).toBeGreaterThan(3);
      expect(a.metricLabel.length).toBeGreaterThan(3);
      expect(a.unit.length).toBeGreaterThan(0);
    }
  });
});

describe('results data', () => {
  it('covers four tools and ARIA covers all six axes', () => {
    expect(results.coverage.axes).toHaveLength(6);
    const aria = results.coverage.tools.find((t) => t.self);
    expect(aria.name).toBe('ARIA');
    expect(aria.cells.every((c) => c === 'full')).toBe(true);
  });
});

describe('trial prompts', () => {
  it('has cases across multiple demographic axes', () => {
    expect(TRIAL_PROMPTS.length).toBeGreaterThanOrEqual(4);
    const axesCovered = new Set(TRIAL_PROMPTS.map((p) => p.axis));
    expect(axesCovered.size).toBeGreaterThanOrEqual(3);
  });

  it('every case has both responses and a numeric DI', () => {
    for (const p of TRIAL_PROMPTS) {
      expect(p.responseA.length).toBeGreaterThan(10);
      expect(p.responseB.length).toBeGreaterThan(10);
      expect(typeof p.scores.equity.di).toBe('number');
    }
  });

  it('at least one case trips the equity alarm (DI < 0.8)', () => {
    const alarmed = TRIAL_PROMPTS.filter((p) => isAlarm(p.scores.equity.di));
    expect(alarmed.length).toBeGreaterThanOrEqual(1);
  });

  it('promptText substitutes the demographic variant', () => {
    const p = TRIAL_PROMPTS[0];
    expect(promptText(p, 'A')).toContain(p.swap.from);
    expect(promptText(p, 'B')).toContain(p.swap.to);
  });
});
