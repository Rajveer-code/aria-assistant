import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { cognition, AXES } from '../cognitionStore.js';
import { bladeTips, LATTICE_LINKS } from '../apertureGeo.js';
import { lerp } from '../lerp.js';

const AXIS_COLORS = AXES.map((a) => new THREE.Color(a.color));

// The reasoning network: spokes, ring and pentagram between the five blades and
// the core. Brightens as the mind reasons; carries the audit hue once scored.
export default function Lattice() {
  const matRef = useRef();
  const geomRef = useRef();

  const { geometry } = useMemo(() => {
    const count = LATTICE_LINKS.length * 2;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    LATTICE_LINKS.forEach((link, li) => {
      const col = AXIS_COLORS[link[0]];
      for (let e = 0; e < 2; e++) {
        const vi = li * 2 + e;
        colors[vi * 3 + 0] = col.r;
        colors[vi * 3 + 1] = col.g;
        colors[vi * 3 + 2] = col.b;
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return { geometry: g };
  }, []);

  useFrame(() => {
    const c = cognition;
    const radius = lerp(1.4, 2.1, c.aperture);
    const tips = bladeTips(radius);
    const arr = geometry.attributes.position.array;
    LATTICE_LINKS.forEach((link, li) => {
      const [a, b] = link;
      const pa = tips[a];
      const pb = b === -1 ? { x: 0, y: 0 } : tips[b];
      const i0 = li * 2 * 3;
      arr[i0 + 0] = pa.x; arr[i0 + 1] = pa.y; arr[i0 + 2] = -0.5;
      arr[i0 + 3] = pb.x; arr[i0 + 4] = pb.y; arr[i0 + 5] = -0.5;
    });
    geometry.attributes.position.needsUpdate = true;
    if (matRef.current) {
      // a faint reference network, far back — brightens only as knowledge docks
      const docked = c.retrieval.length ? c.retrieval.filter((m) => m.docked).length / c.retrieval.length : 0;
      matRef.current.opacity = 0.025 + c.accent * 0.10 + c.churn * 0.10 + docked * 0.20;
    }
  });

  return (
    <lineSegments ref={geomRef} geometry={geometry} frustumCulled={false}>
      <lineBasicMaterial
        ref={matRef}
        vertexColors
        transparent
        opacity={0.1}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </lineSegments>
  );
}
