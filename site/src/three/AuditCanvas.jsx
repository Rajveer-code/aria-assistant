import React, { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import SceneDirector from './SceneDirector.jsx';
import Pentagon from './primitives/Pentagon.jsx';
import Lattice from './primitives/Lattice.jsx';
import ParticleField from './primitives/ParticleField.jsx';
import Specimen from './primitives/Specimen.jsx';
import Boundary from './primitives/Boundary.jsx';
import Pulse from './primitives/Pulse.jsx';
import { prefersReducedMotion } from '../lib/reducedMotion.js';

// Device tier — fewer particles on small / touch devices.
function particleCount() {
  if (typeof window === 'undefined') return 560;
  const w = window.innerWidth;
  const touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  if (w < 640 || touch) return 300;
  if (w < 1100) return 500;
  return 720;
}

export default function AuditCanvas() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const onVis = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Reduced motion: no canvas at all — the DOM fallback carries the argument.
  if (prefersReducedMotion()) return null;

  const count = particleCount();
  const small = typeof window !== 'undefined' && window.innerWidth < 640;

  return (
    <div className="canvas-layer" aria-hidden="true">
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={[1, small ? 1.5 : 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ fov: 45, position: [0, 0, 9], near: 0.1, far: 100 }}
        onCreated={({ gl }) => {
          gl.setClearColor(new THREE.Color('#000000'), 0);
        }}
      >
        <ambientLight intensity={0.9} />
        <pointLight position={[6, 6, 8]} intensity={1.1} color="#ffffff" />
        <pointLight position={[-6, -4, 4]} intensity={0.5} color="#9FB2CF" />

        <SceneDirector />
        <Lattice />
        <Pentagon />
        <Specimen />
        <Boundary />
        <Pulse />
        <ParticleField count={count} />

        <EffectComposer>
          <Bloom
            intensity={small ? 0.5 : 0.85}
            luminanceThreshold={0.5}
            luminanceSmoothing={0.3}
            mipmapBlur
            radius={0.6}
          />
        </EffectComposer>

        <AdaptiveDpr pixelated={false} />
      </Canvas>
    </div>
  );
}
