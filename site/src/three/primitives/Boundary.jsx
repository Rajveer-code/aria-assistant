import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../worldState.js';

// Sovereignty: a containment boundary that draws in around the apparatus —
// everything (questions, answers, audit) stays inside. Driven by world.boundary.
export default function Boundary() {
  const ring = useRef();
  const field = useRef();

  useFrame((state) => {
    const b = world.boundary;
    const t = state.clock.elapsedTime;
    const R = world.radius * 1.75;

    if (ring.current) {
      ring.current.visible = b > 0.01;
      ring.current.scale.setScalar(R * (0.6 + 0.4 * b) * (1 + Math.sin(t * 0.8) * 0.012));
      ring.current.rotation.z = t * 0.04;
      ring.current.material.opacity = b * 0.7;
    }
    if (field.current) {
      field.current.visible = b > 0.01;
      field.current.scale.setScalar(R * (0.6 + 0.4 * b));
      field.current.material.opacity = b * 0.05;
    }
  });

  return (
    <group>
      {/* soft containment field */}
      <mesh ref={field} visible={false}>
        <circleGeometry args={[1, 64]} />
        <meshBasicMaterial color="#2A4A7F" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      {/* boundary ring (dashed look via thin torus segments) */}
      <mesh ref={ring} visible={false}>
        <ringGeometry args={[0.985, 1.0, 128]} />
        <meshBasicMaterial color="#2A4A7F" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
    </group>
  );
}
