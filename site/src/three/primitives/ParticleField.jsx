import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import vertexShader from '../shaders/particles.vert';
import fragmentShader from '../shaders/particles.frag';
import { scrollStore } from '../../lib/useScrollProgress.js';

// Instanced GPU particle stream — incoming "questions" spiralling toward the core.
export default function ParticleField({ count = 900, spread = 9, color = '#9FB2CF', hot = '#E8722F' }) {
  const matRef = useRef();

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const seeds = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const positions = new Float32Array(count * 3); // placeholder; real pos in shader
    for (let i = 0; i < count; i++) {
      seeds[i * 3 + 0] = Math.random();
      seeds[i * 3 + 1] = Math.random();
      seeds[i * 3 + 2] = Math.random();
      scales[i] = 0.5 + Math.random() * 1.5;
    }
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));
    g.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    return g;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uRate: { value: 0.4 },
      uSpread: { value: spread },
      uSize: { value: 7 },
      uPixelRatio: { value: Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio : 1) },
      uColor: { value: new THREE.Color(color) },
      uColorHot: { value: new THREE.Color(hot) },
      uOpacity: { value: 0.62 },
    }),
    [spread, color, hot]
  );

  useFrame((_, dt) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value += dt;
    // Flow intensifies during examination acts (hero + trial).
    const act = scrollStore.act;
    const target = act === 0 || act === 3 ? 0.9 : 0.35;
    const u = matRef.current.uniforms.uRate;
    u.value += (target - u.value) * Math.min(1, dt * 2);
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
