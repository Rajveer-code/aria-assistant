import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { pentagonVertices } from './pentagonGeo.js';
import { world } from '../worldState.js';

// The answer "specimen" held at the core, plus caliper scan-beams that converge
// from the five axis nodes to examine it (hero / trial acts).
export default function Specimen() {
  const core = useRef();
  const wire = useRef();
  const ring = useRef();
  const beams = useRef();

  const beamGeo = useMemo(() => {
    const positions = new Float32Array(5 * 2 * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const ex = world.examine;
    const breathe = 1 + Math.sin(t * 1.4) * 0.06;
    const s = breathe * (0.62 + ex * 0.25) * (1 - world.contract * 0.6);

    if (core.current) {
      core.current.scale.setScalar(s);
      core.current.rotation.y = t * 0.25;
      core.current.rotation.x = t * 0.12;
      core.current.material.emissiveIntensity = 0.5 + world.coreGlow * 1.0 + ex * 1.5;
    }
    if (wire.current) {
      wire.current.scale.setScalar(s * 1.25);
      wire.current.rotation.y = -t * 0.18;
      wire.current.rotation.z = t * 0.1;
      wire.current.material.opacity = 0.18 + ex * 0.5;
    }
    // Scanning ring sweeps vertically through the specimen during examination.
    if (ring.current) {
      const phase = world.scanPhase;
      ring.current.visible = ex > 0.02;
      ring.current.position.y = (phase - 0.5) * 1.4 * s;
      ring.current.scale.setScalar(s * (1.3 + 0.4 * Math.sin(phase * Math.PI)));
      ring.current.material.opacity = ex * (0.5 + 0.5 * Math.sin(phase * Math.PI));
      ring.current.rotation.x = Math.PI / 2;
    }
    // Caliper beams from each node to the core, brightening with examine.
    if (beams.current) {
      const verts = pentagonVertices(world.radius, world.deform);
      const arr = beamGeo.attributes.position.array;
      for (let i = 0; i < 5; i++) {
        const v = verts[i];
        arr[i * 6 + 0] = v.x;
        arr[i * 6 + 1] = v.y;
        arr[i * 6 + 2] = 0;
        arr[i * 6 + 3] = 0;
        arr[i * 6 + 4] = 0;
        arr[i * 6 + 5] = 0;
      }
      beamGeo.attributes.position.needsUpdate = true;
      beams.current.material.opacity = ex * 0.6;
      beams.current.visible = ex > 0.02;
    }
  });

  return (
    <group>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.5, 1]} />
        <meshStandardMaterial
          color="#2A4A7F"
          emissive="#3D5F94"
          emissiveIntensity={1}
          roughness={0.25}
          metalness={0.2}
          toneMapped={false}
        />
      </mesh>

      <mesh ref={wire}>
        <icosahedronGeometry args={[0.5, 1]} />
        <meshBasicMaterial
          color="#6E92C8"
          wireframe
          transparent
          opacity={0.25}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      <mesh ref={ring} visible={false}>
        <ringGeometry args={[0.55, 0.62, 48]} />
        <meshBasicMaterial
          color="#E8722F"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      <lineSegments ref={beams} geometry={beamGeo} frustumCulled={false} visible={false}>
        <lineBasicMaterial
          color="#E8722F"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </lineSegments>
    </group>
  );
}
