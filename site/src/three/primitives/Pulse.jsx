import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../worldState.js';

// An expanding shockwave ring that fires whenever an equity alarm flashes
// (Stand-Trial or Drift). Watches world.alarmFlash for a rising edge.
export default function Pulse() {
  const ring = useRef();
  const prev = useRef(0);
  const anim = useRef(-1); // elapsed since trigger, -1 = idle

  useFrame((_, dt) => {
    const f = world.alarmFlash;
    // rising edge → start a wave
    if (f > 0.55 && prev.current <= 0.55) anim.current = 0;
    prev.current = f;

    if (!ring.current) return;
    if (anim.current < 0) {
      ring.current.visible = false;
      return;
    }
    anim.current += dt;
    const dur = 0.9;
    const p = anim.current / dur;
    if (p >= 1) {
      anim.current = -1;
      ring.current.visible = false;
      return;
    }
    ring.current.visible = true;
    const r = 0.4 + p * (world.radius * 1.4);
    ring.current.scale.setScalar(r);
    ring.current.material.opacity = (1 - p) * 0.7;
  });

  return (
    <mesh ref={ring} visible={false}>
      <ringGeometry args={[0.93, 1.0, 96]} />
      <meshBasicMaterial
        color="#E8503C"
        transparent
        opacity={0}
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}
