// Smooth-scroll engine: Lenis driving GSAP ScrollTrigger.
// No-op (native scroll) under prefers-reduced-motion.

import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './reducedMotion.js';

gsap.registerPlugin(ScrollTrigger);

let lenis = null;
let rafId = 0;

export function initScroll() {
  if (prefersReducedMotion()) return null; // native scroll, no smoothing/jacking
  if (lenis) return lenis;

  lenis = new Lenis({
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    syncTouch: false,
  });

  lenis.on('scroll', ScrollTrigger.update);

  const raf = (time) => {
    lenis.raf(time * 1000);
    rafId = requestAnimationFrame(raf);
  };
  rafId = requestAnimationFrame(raf);

  // Keep ScrollTrigger in sync with Lenis-driven layout.
  ScrollTrigger.refresh();
  return lenis;
}

export function destroyScroll() {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = 0;
  if (lenis) {
    lenis.destroy();
    lenis = null;
  }
  ScrollTrigger.getAll().forEach((t) => t.kill());
}

export function getLenis() {
  return lenis;
}
