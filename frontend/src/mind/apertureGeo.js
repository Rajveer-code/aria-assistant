// =====================================================================
// apertureGeo — the canonical geometry of the Aperture Core.
//
// ARIA's signature is a five-bladed camera-shutter iris. Defined ONCE here so
// the live WebGL core and the flat SVG brand mark are literally the same form.
// =====================================================================

import * as THREE from 'three';

export const BLADE_COUNT = 5;
export const PIVOT_RADIUS = 1.28;   // where each shutter blade is hinged

// Pivot angle of blade i (evenly spaced, clockwise from top).
export function bladeAngle(i) {
  return -Math.PI / 2 + i * ((Math.PI * 2) / BLADE_COUNT);
}

// Direction vector to blade i at a given radius — used for retrieval docking
// and lattice endpoints (the five "intake" directions around the pupil).
export function bladeTip(i, radius = 1, deform = null) {
  const a = bladeAngle(i);
  const r = radius * (deform ? deform[i] : 1);
  return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0);
}
export function bladeTips(radius = 1, deform = null) {
  return Array.from({ length: BLADE_COUNT }, (_, i) => bladeTip(i, radius, deform));
}

// One shutter blade as a 2D profile, hinged at the local origin and sweeping
// inward (−X) with a curved leading edge. Asymmetric — so the five overlap into
// a true iris and read as a rotating mechanism, not a star.
export function irisBladeShape() {
  const s = new THREE.Shape();
  const L = 1.78;   // reach inward (slightly past centre → blades overlap when closed)
  const w = 0.60;   // half-width at the hinge
  s.moveTo(0.06, w);
  // trailing (outer) edge — gently bulged from hinge to tip
  s.bezierCurveTo(-L * 0.42, w * 1.04, -L * 0.9, w * 0.30, -L, 0.02);
  // leading (inner) edge — the curve that defines the aperture opening
  s.bezierCurveTo(-L * 0.58, -w * 0.10, -L * 0.18, -w * 0.55, 0.06, -w * 0.9);
  s.closePath();
  return s;
}

// ---- Silhouette variants (exploration of the iconic mark) -------------------
// All keep FIVE blades (the five audit axes); they differ in the leading-edge
// profile, which is what the eye reads at thumbnail size.

// "leaf": a slender pointed petal — symmetric, tapering to a sharp inner tip.
// Five of them read as a calm, eye-like iris flower around the pupil.
export function leafBladeShape() {
  const s = new THREE.Shape();
  const L = 1.92, w = 0.46;
  s.moveTo(0.04, 0);
  s.bezierCurveTo(-L * 0.30, w, -L * 0.78, w * 0.55, -L, 0.0);
  s.bezierCurveTo(-L * 0.78, -w * 0.55, -L * 0.30, -w, 0.04, 0);
  s.closePath();
  return s;
}

// "blade": a precision camera-iris leaf — one straight machined leading edge and
// a curved trailing edge, heavy overlap → a crisp pentagonal aperture opening.
// Wide + long so the five overlap into a clean pentagon around the pupil at rest.
export function bladeShapeF() {
  const s = new THREE.Shape();
  const L = 2.12, w = 0.82;
  s.moveTo(0.08, w);
  s.lineTo(-L, 0.22);                                  // straight machined leading edge → pentagon edge
  s.bezierCurveTo(-L * 0.66, -w * 0.18, -L * 0.24, -w * 0.66, 0.08, -w * 0.82); // curved trailing edge
  s.closePath();
  return s;
}

export function bladeShapeFor(variant) {
  if (variant === 'leaf') return leafBladeShape();
  if (variant === 'blade') return bladeShapeF();
  return irisBladeShape();
}

// Lattice links between the five intake directions + the core, for the faint
// reasoning network (kept far back so it never competes with the pupil).
export const LATTICE_LINKS = (() => {
  const links = [];
  for (let i = 0; i < BLADE_COUNT; i++) links.push([i, -1]);
  for (let i = 0; i < BLADE_COUNT; i++) links.push([i, (i + 1) % BLADE_COUNT]);
  return links;
})();

// ---- Flat SVG brand mark: the same precision iris, frozen near-closed ----
// Returns an array of SVG path strings (one per blade) for a given open amount.
// Matches the live blade silhouette + inverted tilt (rest = closed iconic star).
export function shutterSvgPaths(cx, cy, scale, open = 0.12) {
  const tilt = 0.62 - open * 0.42;          // matches the WebGL inverted tilt mapping
  const pts = [
    [0.08, 0.82], [-2.12, 0.22], [-1.25, -0.05], [-0.5, -0.42], [0.08, -0.67],
  ]; // sampled from bladeShapeF (precision iris), hinge-local
  return Array.from({ length: BLADE_COUNT }, (_, i) => {
    const ang = bladeAngle(i) + tilt;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const px = cx + Math.cos(bladeAngle(i)) * PIVOT_RADIUS * scale;
    const py = cy + Math.sin(bladeAngle(i)) * PIVOT_RADIUS * scale;
    const mapped = pts.map(([x, y]) => {
      const rx = (x * ca - y * sa) * scale;
      const ry = (x * sa + y * ca) * scale;
      return `${(px + rx).toFixed(2)},${(py + ry).toFixed(2)}`;
    });
    return 'M' + mapped.join(' L') + ' Z';
  });
}
