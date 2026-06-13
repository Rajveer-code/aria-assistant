// Soft additive points. Brighten as they near the audit core.

precision mediump float;

uniform vec3 uColor;
uniform vec3 uColorHot;
uniform float uOpacity;

varying float vLife;
varying float vTwinkle;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;

  float soft = smoothstep(0.5, 0.0, d);
  // Particles heat toward the brand-hot color as they reach the core (vLife -> 0).
  vec3 col = mix(uColorHot, uColor, smoothstep(0.0, 0.5, vLife));

  float life = smoothstep(0.0, 0.15, vLife) * (1.0 - smoothstep(0.85, 1.0, vLife));
  float a = soft * uOpacity * (0.35 + 0.65 * vTwinkle) * (0.3 + 0.7 * life);

  gl_FragColor = vec4(col, a);
}
