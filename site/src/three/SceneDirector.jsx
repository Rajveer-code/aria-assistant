import { useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { scrollStore, ACTS } from '../lib/useScrollProgress.js';
import { world } from './worldState.js';
import { damp, smoothstep, clamp, lerp } from '../lib/lerp.js';

// Per-act target world states, keyed by act id so acts can be reordered/inserted
// safely. The director damps the live `world` toward these for one continuous scene.
function targetFor(id, ap) {
  const t = {
    radius: 3,
    examine: 0.15,
    particleRate: 0.35,
    latticeBase: 0.1,
    latticePulse: 0.85,
    coreGlow: 0.9,
    nodeGlow: 0.8,
    cameraZ: 9,
    cameraX: 0,
    cameraY: 0,
    spread: 9,
    contract: 0,
    rotSpeed: 0.05,
    boundary: 0, // sovereignty containment ring (0..1)
  };

  switch (id) {
    case 'hero':
      t.examine = 1;
      t.particleRate = 0.95;
      t.coreGlow = 1.3;
      t.latticePulse = 1.0;
      t.cameraZ = 8.4;
      t.rotSpeed = 0.06;
      break;
    case 'gap':
      t.examine = 0.2;
      t.radius = 3.2;
      t.cameraZ = lerp(8.4, 12.5, smoothstep(0, 1, ap));
      t.cameraY = lerp(0, -1.2, smoothstep(0, 1, ap));
      t.latticePulse = 1.1;
      t.latticeBase = 0.13;
      t.rotSpeed = 0.04;
      break;
    case 'axes':
      t.radius = lerp(3.4, 4.3, smoothstep(0, 1, ap));
      t.examine = 0.3;
      t.cameraZ = 10.5;
      t.nodeGlow = 1.2;
      t.latticeBase = 0.12;
      t.rotSpeed = 0.03;
      break;
    case 'trial':
      t.examine = 1;
      t.particleRate = 0.9;
      t.coreGlow = 1.2;
      t.radius = 3;
      t.cameraZ = 8;
      t.latticePulse = 1.05;
      t.rotSpeed = 0.04;
      break;
    case 'meaning':
      // Calm, wide — the meaning-space plot is a DOM layer; keep the world quiet.
      t.examine = 0.2;
      t.radius = 3.6;
      t.cameraZ = 11.5;
      t.cameraX = -2.6;
      t.latticeBase = 0.08;
      t.particleRate = 0.25;
      t.nodeGlow = 0.7;
      t.rotSpeed = 0.025;
      break;
    case 'drift':
      t.radius = 3.1;
      t.examine = 0.25;
      t.cameraZ = 9;
      t.rotSpeed = 0.05;
      break;
    case 'evidence':
      t.examine = 0.1;
      t.radius = 2.9;
      t.cameraZ = 13;
      t.cameraX = 2.4;
      t.latticeBase = 0.07;
      t.latticePulse = 0.6;
      t.nodeGlow = 0.6;
      t.particleRate = 0.2;
      t.rotSpeed = 0.03;
      break;
    case 'sovereignty':
      t.radius = 2.5;
      t.examine = 0.15;
      t.cameraZ = 8.6;
      t.coreGlow = 1.0;
      t.latticeBase = 0.12;
      t.particleRate = 0.3;
      t.rotSpeed = 0.04;
      t.boundary = smoothstep(0.1, 0.6, ap);
      break;
    case 'close':
      t.radius = lerp(2.7, 1.2, smoothstep(0, 1, ap));
      t.examine = 0.1;
      t.contract = smoothstep(0.1, 0.9, ap);
      t.cameraZ = 8.2;
      t.coreGlow = 1.1;
      t.latticeBase = lerp(0.12, 0.04, smoothstep(0, 1, ap));
      t.particleRate = lerp(0.3, 0.08, smoothstep(0, 1, ap));
      t.rotSpeed = 0.03;
      break;
    default:
      break;
  }
  return t;
}

export default function SceneDirector() {
  const { camera } = useThree();
  const driftFired = useRef(false);

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    const { act, actProgress } = scrollStore;
    const id = ACTS[act];
    const t = targetFor(id, actProgress);

    world.radius = damp(world.radius, t.radius, 3, d);
    world.examine = damp(world.examine, t.examine, 4, d);
    world.particleRate = damp(world.particleRate, t.particleRate, 3, d);
    world.latticeBase = damp(world.latticeBase, t.latticeBase, 3, d);
    world.latticePulse = damp(world.latticePulse, t.latticePulse, 3, d);
    world.coreGlow = damp(world.coreGlow, t.coreGlow, 3, d);
    world.nodeGlow = damp(world.nodeGlow, t.nodeGlow, 3, d);
    world.spread = damp(world.spread, t.spread, 2, d);
    world.contract = damp(world.contract, t.contract, 3, d);
    world.boundary = damp(world.boundary, t.boundary, 3, d);

    world.rotation += t.rotSpeed * d;

    if (world.examine > 0.05) {
      world.scanPhase = (world.scanPhase + d * 0.55) % 1;
    }

    world.alarmFlash = damp(world.alarmFlash, 0, 2.2, d);

    // ---- Drift: destabilise -> alarm -> recover ----
    if (id === 'drift') {
      const buildup = smoothstep(0.12, 0.5, actProgress);
      const recovered = smoothstep(0.62, 0.82, actProgress);
      const stress = clamp(buildup * (1 - recovered * 0.9));
      world.stress = damp(world.stress, stress, 5, d);

      const tremor = world.stress * 0.06;
      const jitter = (i) => 1 + Math.sin(state.clock.elapsedTime * 9 + i * 2) * tremor;
      world.deform = [
        jitter(0),
        jitter(1),
        jitter(2),
        (1 - 0.42 * world.stress) * jitter(3),
        jitter(4),
      ];
      world.rotation += world.stress * Math.sin(state.clock.elapsedTime * 11) * 0.004;

      // One-shot shockwave when the Page-Hinkley alarm fires (~62% through the act).
      if (actProgress > 0.62 && actProgress < 0.78 && !driftFired.current) {
        world.alarmFlash = 1;
        driftFired.current = true;
      }
      if (actProgress < 0.5) driftFired.current = false;
    } else {
      world.stress = damp(world.stress, 0, 4, d);
      for (let i = 0; i < 5; i++) world.deform[i] = damp(world.deform[i], 1, 4, d);
      driftFired.current = false;
    }

    camera.position.x = damp(camera.position.x, t.cameraX, 2.5, d);
    camera.position.y = damp(camera.position.y, t.cameraY, 2.5, d);
    camera.position.z = damp(camera.position.z, t.cameraZ, 2.5, d);
    camera.lookAt(0, 0, 0);
  });

  return null;
}
