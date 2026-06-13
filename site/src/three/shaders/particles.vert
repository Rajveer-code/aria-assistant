// Question particles streaming inward toward the audit apparatus.
// All motion is computed on the GPU from a per-particle seed — zero CPU work.

uniform float uTime;
uniform float uRate;      // 0..1 global flow intensity
uniform float uSpread;    // outer radius
uniform float uPixelRatio;
uniform float uSize;

attribute vec3 aSeed;     // x: base angle (0..1), y: speed, z: phase
attribute float aScale;

varying float vLife;      // 0 (center) .. 1 (outer)
varying float vTwinkle;

const float TAU = 6.28318530718;

void main() {
  // Travel from outer radius to the core, then respawn.
  float t = fract(uTime * (0.04 + aSeed.y * 0.06) + aSeed.z);
  float r = mix(uSpread, 0.18, t);
  float spin = aSeed.x * TAU + t * 1.2;

  float z = (aSeed.z - 0.5) * 1.6 + sin(uTime * 0.3 + aSeed.z * TAU) * 0.15;

  vec3 pos = vec3(cos(spin) * r, sin(spin) * r, z);

  vLife = t;                      // near 1 = just spawned (outer), near 0 = at core
  vTwinkle = 0.5 + 0.5 * sin(uTime * 2.0 + aSeed.z * TAU);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float life = smoothstep(0.0, 0.15, t) * (1.0 - smoothstep(0.85, 1.0, t));
  gl_PointSize = uSize * aScale * uPixelRatio * (1.0 + uRate) * (4.0 / -mv.z) * (0.4 + life);
}
