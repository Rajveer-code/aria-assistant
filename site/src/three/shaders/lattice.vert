// Audit lattice lines. Each vertex carries its position along the segment
// and the channel color, so a travelling pulse can run from core to node.

uniform float uTime;

attribute float aSeg;     // 0 at one end, 1 at the other
attribute vec3 aColor;
attribute float aFlow;    // per-link flow phase

varying float vSeg;
varying vec3 vColor;
varying float vFlow;

void main() {
  vSeg = aSeg;
  vColor = aColor;
  vFlow = aFlow;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
