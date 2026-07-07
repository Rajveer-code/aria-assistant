import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { cognition } from '../cognitionStore.js';
import { lerp } from '../lerp.js';

const MAX = 24;
const COL = new THREE.Color('#9b8cf0');     // memory hue — part of the mind
const COL_LIT = new THREE.Color('#cfc6ff');
const dummy = new THREE.Object3D();
const tmp = new THREE.Color();

// The memory constellation — what ARIA holds about YOU. Always present, faint,
// orbiting the core. When the current query touches a fact, that star brightens
// and feeds inward (it rises from WITHIN, unlike retrieval which arrives from
// outside).
export default function Memory() {
  const meshRef = useRef();

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const mem = cognition.memory.slice(0, MAX);
    mesh.count = mem.length;
    const t = state.clock.elapsedTime;

    for (let i = 0; i < mem.length; i++) {
      const m = mem[i];
      const ang = m.seed * Math.PI * 2 + t * 0.04;
      const orbit = 2.7 + m.seed * 0.9;
      // lit memory is pulled inward toward the core
      const r = lerp(orbit, 1.5, m.lit);
      const z = (m.seed - 0.5) * 1.6;
      dummy.position.set(Math.cos(ang) * r, Math.sin(ang) * r * 0.7, z);
      const size = (0.035 + m.weight * 0.05) * (1 + m.lit * 1.4);
      dummy.scale.setScalar(size);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      // each memory breathes on its own phase — a living thing ARIA holds
      const twinkle = 0.78 + Math.sin(t * 0.8 + m.seed * 6.28) * 0.22;
      tmp.copy(COL).lerp(COL_LIT, m.lit).multiplyScalar((0.5 + m.weight * 0.5 + m.lit * 1.2) * twinkle);
      mesh.setColorAt(i, tmp);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, MAX]} frustumCulled={false}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial toneMapped={false} transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} />
    </instancedMesh>
  );
}
