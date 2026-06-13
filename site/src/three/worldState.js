// Shared mutable world state for the single evolving 3D scene.
// SceneDirector writes this every frame from scroll progress; primitives read it
// inside useFrame. No React re-renders — keeps the canvas at 60fps.

export const world = {
  radius: 3, // pentagon radius
  deform: [1, 1, 1, 1, 1], // per-axis radial multiplier (drift sags equity)
  rotation: 0, // group spin (radians)
  stress: 0, // 0 calm .. 1 destabilised (drift)
  latticeBase: 0.1, // base line opacity
  latticePulse: 0.9, // travelling-pulse strength
  particleRate: 0.4, // incoming flow intensity
  examine: 0, // 0..1 hero/trial scan intensity
  scanPhase: 0, // 0..1 sweeping scanline position
  coreGlow: 1, // central specimen brightness
  nodeGlow: 0.8, // pentagon node brightness
  spread: 9, // particle outer radius
  cameraZ: 9, // camera distance
  cameraX: 0,
  cameraY: 0,
  contract: 0, // 0 normal .. 1 collapsed to single node (close act)
  alarmFlash: 0, // transient equity-alarm pulse (set by the trial, decays)
  boundary: 0, // sovereignty containment ring (0..1)
};

// Reset helper (used on teardown / reduced-motion).
export function resetWorld() {
  world.deform = [1, 1, 1, 1, 1];
  world.stress = 0;
  world.rotation = 0;
  world.contract = 0;
}
