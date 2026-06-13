// A faint base line with a bright pulse travelling along it (verification flowing
// through the network). Additive so it glows against the instrument surface.

precision mediump float;

uniform float uTime;
uniform float uBase;     // base line opacity
uniform float uPulse;    // pulse strength
uniform float uStress;   // 0 calm .. 1 destabilised (drift) — reddens + flickers

varying float vSeg;
varying vec3 vColor;
varying float vFlow;

void main() {
  float m = fract(uTime * 0.18 + vFlow);
  float band = smoothstep(0.14, 0.0, abs(vSeg - m));

  vec3 alarm = vec3(0.75, 0.22, 0.17);
  vec3 col = mix(vColor, alarm, uStress * 0.8);

  float flicker = 1.0 - uStress * (0.4 * step(0.5, fract(uTime * 7.0 + vFlow * 10.0)));
  float a = (uBase + band * uPulse) * flicker;

  gl_FragColor = vec4(col, a);
}
