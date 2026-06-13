import { useThree, useFrame } from '@react-three/fiber';
import { scrollStore } from '../lib/useScrollProgress.js';
import { world } from './worldState.js';
import { damp, smoothstep, clamp, lerp } from '../lib/lerp.js';

// Per-act target world states. The director damps the live `world` toward these,
// producing one continuously morphing scene across the whole scroll.
function targetFor(act, ap) {
  // sensible defaults (calm balanced apparatus)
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
  };

  switch (act) {
    case 0: // Hero — answer under examination
      t.examine = 1;
      t.particleRate = 0.95;
      t.coreGlow = 1.3;
      t.latticePulse = 1.0;
      t.cameraZ = 8.4;
      t.rotSpeed = 0.06;
      break;
    case 1: // The Gap — camera falls into the void, lattice bridges
      t.examine = 0.2;
      t.radius = 3.2;
      t.cameraZ = lerp(8.4, 12.5, smoothstep(0, 1, ap));
      t.cameraY = lerp(0, -1.2, smoothstep(0, 1, ap));
      t.latticePulse = 1.1;
      t.latticeBase = 0.13;
      t.rotSpeed = 0.04;
      break;
    case 2: // Five Axes — pentagon expands to explore
      t.radius = lerp(3.4, 4.3, smoothstep(0, 1, ap));
      t.examine = 0.3;
      t.cameraZ = 10.5;
      t.nodeGlow = 1.2;
      t.latticeBase = 0.12;
      t.rotSpeed = 0.03;
      break;
    case 3: // Stand Trial — re-examination, equity emphasis
      t.examine = 1;
      t.particleRate = 0.9;
      t.coreGlow = 1.2;
      t.radius = 3;
      t.cameraZ = 8;
      t.latticePulse = 1.05;
      t.rotSpeed = 0.04;
      break;
    case 4: // Drift — destabilise then recover (handled below too)
      t.radius = 3.1;
      t.examine = 0.25;
      t.cameraZ = 9;
      t.rotSpeed = 0.05;
      break;
    case 5: // Evidence — world recedes, instrument calm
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
    case 6: // Sovereignty — contained boundary
      t.radius = 2.7;
      t.examine = 0.15;
      t.cameraZ = 8.6;
      t.coreGlow = 1.0;
      t.latticeBase = 0.12;
      t.particleRate = 0.3;
      t.rotSpeed = 0.04;
      break;
    case 7: // Close — contract to a single calm node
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

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    const { act, actProgress } = scrollStore;
    const t = targetFor(act, actProgress);

    // Damp scalar params toward target.
    world.radius = damp(world.radius, t.radius, 3, d);
    world.examine = damp(world.examine, t.examine, 4, d);
    world.particleRate = damp(world.particleRate, t.particleRate, 3, d);
    world.latticeBase = damp(world.latticeBase, t.latticeBase, 3, d);
    world.latticePulse = damp(world.latticePulse, t.latticePulse, 3, d);
    world.coreGlow = damp(world.coreGlow, t.coreGlow, 3, d);
    world.nodeGlow = damp(world.nodeGlow, t.nodeGlow, 3, d);
    world.spread = damp(world.spread, t.spread, 2, d);
    world.contract = damp(world.contract, t.contract, 3, d);

    // Rotation accumulates; drift adds tremor.
    let rot = t.rotSpeed;
    world.rotation += rot * d;

    // Scanline sweep advances while examining.
    if (world.examine > 0.05) {
      world.scanPhase = (world.scanPhase + d * 0.55) % 1;
    }

    // Transient equity-alarm pulse (fired by the Stand-Trial widget) decays away.
    world.alarmFlash = damp(world.alarmFlash, 0, 2.2, d);

    // ---- Drift act: emotional destabilise -> alarm -> recover ----
    if (act === 4) {
      const buildup = smoothstep(0.12, 0.5, actProgress);
      const recovered = smoothstep(0.62, 0.82, actProgress);
      const stress = clamp(buildup * (1 - recovered * 0.9));
      world.stress = damp(world.stress, stress, 5, d);

      // Equity (index 3) sags; small tremor across all nodes while stressed.
      const tremor = world.stress * 0.06;
      const jitter = (i) =>
        1 + Math.sin(state.clock.elapsedTime * 9 + i * 2) * tremor;
      world.deform = [
        jitter(0),
        jitter(1),
        jitter(2),
        (1 - 0.42 * world.stress) * jitter(3),
        jitter(4),
      ];
      // Jitter the spin while unstable.
      world.rotation += world.stress * Math.sin(state.clock.elapsedTime * 11) * 0.004;
    } else {
      world.stress = damp(world.stress, 0, 4, d);
      world.deform = [
        damp(world.deform[0], 1, 4, d),
        damp(world.deform[1], 1, 4, d),
        damp(world.deform[2], 1, 4, d),
        damp(world.deform[3], 1, 4, d),
        damp(world.deform[4], 1, 4, d),
      ];
    }

    // Camera damping.
    camera.position.x = damp(camera.position.x, t.cameraX, 2.5, d);
    camera.position.y = damp(camera.position.y, t.cameraY, 2.5, d);
    camera.position.z = damp(camera.position.z, t.cameraZ, 2.5, d);
    camera.lookAt(0, 0, 0);
  });

  return null;
}
