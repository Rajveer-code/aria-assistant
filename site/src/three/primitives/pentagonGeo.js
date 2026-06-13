import * as THREE from 'three';
import { AXES } from '../../data/axes.js';

// Five vertices on a circle, clockwise from top — one per CPFE axis.
// `deform` is an optional per-vertex radial multiplier (drift makes equity sag).
export function pentagonVertices(radius = 3, deform = null) {
  return AXES.map((a, i) => {
    const ang = -Math.PI / 2 + i * ((Math.PI * 2) / 5);
    const r = radius * (deform ? deform[i] : 1);
    return new THREE.Vector3(Math.cos(ang) * r, Math.sin(ang) * r, 0);
  });
}

export const AXIS_COLORS = AXES.map((a) => new THREE.Color(a.color));

// Connections for the audit lattice: spokes (to core), outer ring, inner pentagram.
export const LATTICE_LINKS = (() => {
  const links = [];
  for (let i = 0; i < 5; i++) links.push([i, -1]); // -1 = core
  for (let i = 0; i < 5; i++) links.push([i, (i + 1) % 5]); // ring
  for (let i = 0; i < 5; i++) links.push([i, (i + 2) % 5]); // pentagram
  return links;
})();
