import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { pentagonVertices, AXIS_COLORS } from './pentagonGeo.js';
import { world } from '../worldState.js';
import { lerp } from '../../lib/lerp.js';

const ALARM = new THREE.Color('#C0392B');
const EQUITY_INDEX = 3;

// The five audit-axis nodes. Reads shared world state each frame.
export default function Pentagon() {
  const group = useRef();
  const nodes = useRef([]);
  const tmp = useMemo(() => new THREE.Color(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) group.current.rotation.z = world.rotation;

    const verts = pentagonVertices(world.radius, world.deform);
    for (let i = 0; i < 5; i++) {
      const m = nodes.current[i];
      if (!m) continue;
      // Contract pulls all nodes toward the core for the closing act.
      const v = verts[i];
      m.position.set(
        lerp(v.x, 0, world.contract),
        lerp(v.y, 0, world.contract),
        0
      );

      const pulse = 0.85 + Math.sin(t * 1.6 + i) * 0.12;
      const ex = 1 + world.examine * 0.8;
      // The equity node pops on an alarm flash.
      const pop = i === EQUITY_INDEX ? 1 + world.alarmFlash * 0.6 : 1;
      m.scale.setScalar(pulse * ex * pop * (0.9 + world.nodeGlow * 0.3));

      // Equity reddens under drift stress and on trial alarm; others tint mildly.
      const stress =
        i === EQUITY_INDEX
          ? Math.min(1, world.stress + world.alarmFlash)
          : world.stress * 0.4;
      tmp.copy(AXIS_COLORS[i]).lerp(ALARM, stress);
      m.material.color.copy(tmp);
      m.material.emissive.copy(tmp);
      m.material.emissiveIntensity = 0.6 + world.nodeGlow * 1.2 + world.examine * 1.2;
    }
  });

  return (
    <group ref={group}>
      {AXIS_COLORS.map((c, i) => (
        <mesh key={i} ref={(el) => (nodes.current[i] = el)}>
          <sphereGeometry args={[0.13, 24, 24]} />
          <meshStandardMaterial
            color={c}
            emissive={c}
            emissiveIntensity={1}
            roughness={0.35}
            metalness={0.1}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}
