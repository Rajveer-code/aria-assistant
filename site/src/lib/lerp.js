// Small math helpers used across scenes and scroll mapping.

export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export const lerp = (a, b, t) => a + (b - a) * t;

// Map v from [inMin,inMax] to [outMin,outMax]. Clamped by default.
export function mapRange(v, inMin, inMax, outMin, outMax, clamped = true) {
  const t = inMax === inMin ? 0 : (v - inMin) / (inMax - inMin);
  const tc = clamped ? clamp(t) : t;
  return outMin + (outMax - outMin) * tc;
}

// Hermite smoothstep between edges.
export function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0 || 1));
  return t * t * (3 - 2 * t);
}

// Frame-rate-independent damping toward a target.
export function damp(current, target, lambda, dt) {
  return lerp(current, target, 1 - Math.exp(-lambda * dt));
}
