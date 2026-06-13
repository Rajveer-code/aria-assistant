// Global scroll progress, decoupled from the smooth-scroll engine.
// One rAF loop reads window scroll, derives global 0..1 progress, the active act,
// and per-act local progress. The R3F canvas reads `scrollStore` directly inside
// useFrame (no React re-render); DOM components use the useScrollProgress hook.

import { useEffect, useState } from 'react';
import { clamp } from './lerp.js';

export const ACTS = [
  'hero',
  'gap',
  'axes',
  'trial',
  'meaning',
  'drift',
  'evidence',
  'sovereignty',
  'close',
];
export const NUM_ACTS = ACTS.length;

export const scrollStore = {
  progress: 0, // global 0..1
  act: 0, // active act index
  actProgress: 0, // 0..1 within the active act
  velocity: 0,
};

const subscribers = new Set();
let rafId = 0;
let last = 0;
let lastT = 0;
let running = false;

function tick(t) {
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  const y = window.scrollY || window.pageYOffset || 0;
  const progress = max > 0 ? clamp(y / max) : 0;

  const scaled = progress * NUM_ACTS;
  const act = Math.min(NUM_ACTS - 1, Math.floor(scaled));
  const actProgress = clamp(scaled - act);

  const dt = lastT ? (t - lastT) / 1000 : 0;
  scrollStore.velocity = dt > 0 ? (progress - last) / dt : 0;
  lastT = t;
  last = progress;

  scrollStore.progress = progress;
  scrollStore.act = act;
  scrollStore.actProgress = actProgress;

  subscribers.forEach((cb) => cb(scrollStore));
  rafId = requestAnimationFrame(tick);
}

export function startScrollObserver() {
  if (running) return;
  running = true;
  rafId = requestAnimationFrame(tick);
}

export function stopScrollObserver() {
  running = false;
  if (rafId) cancelAnimationFrame(rafId);
  rafId = 0;
}

export function subscribe(cb) {
  subscribers.add(cb);
  return () => subscribers.delete(cb);
}

// Reactive hook for DOM components. Updates are throttled to the rAF cadence;
// only commits when the rounded values actually change to limit re-renders.
export function useScrollProgress() {
  const [state, setState] = useState({ progress: 0, act: 0, actProgress: 0 });
  useEffect(() => {
    let prevAct = -1;
    let prevBucket = -1;
    return subscribe((s) => {
      const bucket = Math.round(s.actProgress * 50);
      if (s.act !== prevAct || bucket !== prevBucket) {
        prevAct = s.act;
        prevBucket = bucket;
        setState({ progress: s.progress, act: s.act, actProgress: s.actProgress });
      }
    });
  }, []);
  return state;
}
