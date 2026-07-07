import React, { useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { AdaptiveDpr } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import Director from './Director.jsx';
import ApertureCore from './primitives/ApertureCore.jsx';
import Lattice from './primitives/Lattice.jsx';
import Retrieval from './primitives/Retrieval.jsx';
import Memory from './primitives/Memory.jsx';
import ToolRing from './primitives/ToolRing.jsx';
import Conscience from './primitives/Conscience.jsx';
import { prefersReducedMotion } from './reducedMotion.js';

// A generated gradient environment (no asset, offline) so the metallic shutter
// blades carry a real specular falloff — cool crown, dark body, faint warm base.
// This is what gives the core material depth instead of flat neon.
function CoreEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const c = document.createElement('canvas');
    c.width = 8; c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.00, '#243642');   // cool crown (top reflection)
    g.addColorStop(0.42, '#0b1016');   // dark body
    g.addColorStop(0.78, '#070a0e');   // deepest
    g.addColorStop(1.00, '#13262e');   // faint cyan floor
    ctx.fillStyle = g; ctx.fillRect(0, 0, 8, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromEquirectangular(tex).texture;
    scene.environment = env;
    tex.dispose(); pmrem.dispose();
    return () => { scene.environment = null; env.dispose(); };
  }, [gl, scene]);
  return null;
}

export function webglAvailable() {
  if (typeof window === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch { return false; }
}

function tier() {
  if (typeof window === 'undefined') return { particles: 480, small: false };
  const w = window.innerWidth;
  const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  if (w < 720 || coarse) return { particles: 130, small: true };
  if (w < 1200) return { particles: 280, small: false };
  return { particles: 400, small: false };
}

export default function MindCanvas() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const onVis = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // reduced motion / no-webgl → the DOM static core fallback carries presence
  if (prefersReducedMotion() || !webglAvailable()) return null;

  const { small } = tier();
  // `?still` renders on demand (one frame) — lets headless tools capture the
  // core, and is a calm low-power mode. Live app uses the always-on frameloop.
  const still = typeof window !== 'undefined' && window.location.search.includes('still');
  // `?live` keeps the loop running even when the tab reports hidden — for headed
  // capture/verification only (production still pauses when backgrounded).
  const noFreeze = typeof window !== 'undefined' && window.location.search.includes('live');

  return (
    <div className="mind-layer" aria-hidden="true">
      <Canvas
        frameloop={still ? 'demand' : ((visible || noFreeze) ? 'always' : 'never')}
        dpr={[1, small ? 1.25 : 1.5]}
        performance={{ min: 0.2 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ fov: 46, position: [0, 0, 6.4], near: 0.1, far: 100 }}
        onCreated={({ gl }) => gl.setClearColor(new THREE.Color('#000000'), 0)}
      >
        {/* calm three-point rig: low ambient, a key, and a rim behind the core
            so the metallic shutter edges catch light (depth without dust) */}
        <ambientLight intensity={0.32} />
        <pointLight position={[3.5, 4.5, 5]} intensity={0.7} color="#eafffb" />
        <pointLight position={[-4, -3, 4]} intensity={0.28} color="#9b8cf0" />
        <pointLight position={[0, 0, -3.2]} intensity={1.6} color="#7fe8e0" distance={9} decay={2} />

        <Director />
        <CoreEnvironment />
        {/* the whole mind is held a touch smaller and in the upper band, so the
            reasoning narrative has clean room to descend beneath it */}
        <group scale={0.8}>
          <Lattice />
          <ToolRing />
          <Memory />
          <Retrieval />
          <ApertureCore />
          <Conscience />
        </group>

        <EffectComposer>
          <Bloom intensity={small ? 0.55 : 0.7} luminanceThreshold={0.72} luminanceSmoothing={0.22} mipmapBlur radius={0.48} />
          <Vignette eskil={false} offset={0.32} darkness={0.78} />
        </EffectComposer>

        <AdaptiveDpr pixelated={false} />
      </Canvas>
    </div>
  );
}
