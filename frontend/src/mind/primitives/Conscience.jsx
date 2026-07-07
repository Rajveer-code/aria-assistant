import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { cognition, PHASES } from '../cognitionStore.js';
import { lerp } from '../lerp.js';

const ACCENT = new THREE.Color('#7fe8e0');
const CONSCIENCE = new THREE.Color('#e8722f');
const GOOD = new THREE.Color('#5fb98a');
const tmp = new THREE.Color();

// MOMENT 3 + 4 — the permanent conscience. A ring that sweeps the blades during
// auditing, then seals into a clean verdict ring (trust gate). It objects in
// burnt-orange when an axis is flagged. Always watching.
export default function Conscience() {
  const sweepRef = useRef();   // the rotating audit sweep
  const ringRef = useRef();    // the verdict / trust-gate ring

  useFrame(() => {
    const c = cognition;

    // ---- sweep: visible only while auditing; rotates across the blades ----
    if (sweepRef.current) {
      const auditing = c.phase === PHASES.AUDITING;
      const op = auditing ? 0.35 + Math.sin(c.conscienceSweep * Math.PI) * 0.4 : 0;
      sweepRef.current.material.opacity = op;
      sweepRef.current.rotation.z = -Math.PI / 2 + c.conscienceSweep * Math.PI * 2;
      const s = lerp(1.5, 2.3, c.aperture);
      sweepRef.current.scale.setScalar(s);
    }

    // ---- verdict ring: seals once trust is established (resolve) ----
    if (ringRef.current) {
      const sealed = c.phase === PHASES.RESOLVED || c.phase === PHASES.FLAGGED;
      const op = sealed ? 0.25 + c.trust * 0.4 : c.conscienceSweep * 0.12;
      ringRef.current.material.opacity = op;
      const s = lerp(1.5, 2.3, c.aperture);
      ringRef.current.scale.setScalar(s);
      // color: green when trusted, orange when the conscience objects
      if (c.flaggedAxis >= 0) tmp.copy(CONSCIENCE);
      else tmp.copy(GOOD).lerp(ACCENT, 0.4);
      ringRef.current.material.color.copy(tmp);
    }
  });

  return (
    <group>
      {/* sweep — a bright arc that crosses the blades during the audit */}
      <mesh ref={sweepRef}>
        <ringGeometry args={[1.0, 1.06, 64, 1, 0, Math.PI * 0.5]} />
        <meshBasicMaterial color="#bff4ef" transparent opacity={0} side={THREE.DoubleSide} toneMapped={false} blending={THREE.AdditiveBlending} />
      </mesh>
      {/* verdict ring */}
      <mesh ref={ringRef}>
        <ringGeometry args={[1.0, 1.03, 96]} />
        <meshBasicMaterial color="#5fb98a" transparent opacity={0} side={THREE.DoubleSide} toneMapped={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}
