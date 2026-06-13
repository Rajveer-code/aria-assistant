import { describe, it, expect } from 'vitest';
import { AXES, AXIS_IDS, axisById } from '../data/axes.js';
import results from '../data/results.json';
import envelopes from '../data/envelopes.json';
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

  it('gives every axis a color, formula, metric and numeric value', () => {
    for (const a of AXES) {
      expect(a.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(a.formula.length).toBeGreaterThan(3);
      expect(a.metricLabel.length).toBeGreaterThan(3);
      expect(typeof a.value).toBe('number');
    }
  });

  it('uses real paper headline numbers', () => {
    expect(axisById('faithfulness').value).toBe(0.847);
    expect(axisById('attribution').value).toBe(0.83);
    expect(axisById('equity').value).toBe(0.88);
    expect(axisById('equity').extra.diRace).toBe(0.82);
  });
});

describe('results data', () => {
  it('covers four tools and ARIA covers all six axes', () => {
    expect(results.coverage.axes).toHaveLength(6);
    const aria = results.coverage.tools.find((t) => t.self);
    expect(aria.name).toBe('ARIA');
    expect(aria.cells.every((c) => c === 'full')).toBe(true);
  });

  it('keeps the real latency + unique-detection numbers', () => {
    const full = results.latency.find((l) => l.name === 'ARIA (full)');
    expect(full.ms).toBe(1200);
    expect(results.ablation.uniqueDetection['Qwen3-8B']).toBe(0.33);
    expect(results.ablation.uniqueDetection['Llama-3-8B']).toBe(0.39);
  });

  it('drift alarm fires within 8 prompts', () => {
    expect(results.drift.alarmWithin).toBe(8);
    expect(results.drift.injectionAt).toBe(40);
  });
});

describe('envelopes data', () => {
  it('matches the AuditEnvelope schema fields', () => {
    expect(envelopes.length).toBeGreaterThanOrEqual(2);
    for (const e of envelopes) {
      for (const k of [
        'calibration',
        'faithfulness',
        'consistency',
        'equity',
        'attribution',
      ]) {
        expect(e[k]).toBeTruthy();
      }
      expect(typeof e.composite_score).toBe('number');
    }
  });

  it('includes at least one equity-alarmed envelope', () => {
    const alarmed = envelopes.some((e) => e.drift.some((d) => d.alarmed));
    expect(alarmed).toBe(true);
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
