import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import vertexShader from '../shaders/lattice.vert';
import fragmentShader from '../shaders/lattice.frag';
import { pentagonVertices, AXIS_COLORS, LATTICE_LINKS } from './pentagonGeo.js';
import { world } from '../worldState.js';
import { lerp } from '../../lib/lerp.js';

// The verification network: spokes + ring + pentagram, with a pulse travelling
// each link. Positions update each frame from shared world state (drift deform).
export default function Lattice() {
  const group = useRef();
  const matRef = useRef();
  const posAttr = useRef();

  const { geometry, n } = useMemo(() => {
    const count = LATTICE_LINKS.length * 2;
    const positions = new Float32Array(count * 3);
    const segs = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const flows = new Float32Array(count);

    LATTICE_LINKS.forEach((link, li) => {
      const [a, b] = link;
      const col = AXIS_COLORS[a];
      const flow = Math.random();
      for (let e = 0; e < 2; e++) {
        const vi = li * 2 + e;
        segs[vi] = e; // 0 then 1
        colors[vi * 3 + 0] = col.r;
        colors[vi * 3 + 1] = col.g;
        colors[vi * 3 + 2] = col.b;
        flows[vi] = flow;
      }
    });

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('aSeg', new THREE.BufferAttribute(segs, 1));
    g.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    g.setAttribute('aFlow', new THREE.BufferAttribute(flows, 1));
    return { geometry: g, n: count };
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBase: { value: 0.1 },
      uPulse: { value: 0.9 },
      uStress: { value: 0 },
    }),
    []
  );

  useFrame((_, dt) => {
    if (group.current) group.current.rotation.z = world.rotation;

    const verts = pentagonVertices(world.radius, world.deform);
    const core = { x: 0, y: 0, z: 0 };
    const arr = geometry.attributes.position.array;
    LATTICE_LINKS.forEach((link, li) => {
      const [a, b] = link;
      const pa = verts[a];
      const pb = b === -1 ? core : verts[b];
      const i0 = li * 2 * 3;
      // contract collapses links toward core
      arr[i0 + 0] = lerp(pa.x, 0, world.contract);
      arr[i0 + 1] = lerp(pa.y, 0, world.contract);
      arr[i0 + 2] = 0;
      arr[i0 + 3] = lerp(pb.x, 0, world.contract);
      arr[i0 + 4] = lerp(pb.y, 0, world.contract);
      arr[i0 + 5] = 0;
    });
    geometry.attributes.position.needsUpdate = true;

    if (matRef.current) {
      const u = matRef.current.uniforms;
      u.uTime.value += dt;
      u.uBase.value = world.latticeBase;
      u.uPulse.value = world.latticePulse;
      u.uStress.value = world.stress;
    }
  });

  return (
    <group ref={group}>
      <lineSegments geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={matRef}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </group>
  );
}
