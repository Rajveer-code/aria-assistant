import { useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { cognition, PHASES } from './cognitionStore.js';
import { damp, clamp, lerp } from './lerp.js';

// Per-phase targets for the continuous visual signals. The Director damps the
// live `cognition` toward these every frame — one continuous, living scene.
function targetFor(phase) {
  switch (phase) {
    case PHASES.AWAKENING:
      return { accent: 1.0, aperture: 0.82, coreGlow: 1.35, churn: 0.15, particleRate: 0.55, turnToUser: 1.0, sweep: 0, trust: 0 };
    case PHASES.LISTENING:
      return { accent: 0.92, aperture: 0.9, coreGlow: 1.12, churn: 0.2, particleRate: 0.5, turnToUser: 0.55, sweep: 0, trust: 0 };
    case PHASES.ACTIVATING:
      return { accent: 1.0, aperture: 1.0, coreGlow: 1.2, churn: 0.45, particleRate: 0.95, turnToUser: 0.3, sweep: 0, trust: 0 };
    case PHASES.REASONING:
      return { accent: 1.0, aperture: 1.0, coreGlow: 1.28, churn: 1.0, particleRate: 1.0, turnToUser: 0.1, sweep: 0, trust: 0 };
    case PHASES.AUDITING:
      return { accent: 0.85, aperture: 0.96, coreGlow: 1.05, churn: 0.4, particleRate: 0.35, turnToUser: 0, sweep: 1, trust: 0 };
    case PHASES.RESOLVED:
      return { accent: 0.6, aperture: 0.52, coreGlow: 1.45, churn: 0.12, particleRate: 0.2, turnToUser: 0, sweep: 1, trust: 1 };
    case PHASES.FLAGGED:
      return { accent: 0.8, aperture: 0.78, coreGlow: 1.1, churn: 0.25, particleRate: 0.3, turnToUser: 0, sweep: 1, trust: 0.25 };
    case PHASES.IDLE:
    default:
      return { accent: 0.14, aperture: 0.1, coreGlow: 0.55, churn: 0.0, particleRate: 0.16, turnToUser: 0, sweep: 0, trust: 0 };
  }
}

export default function Director() {
  const { camera } = useThree();
  const fused = useRef(false);

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    const c = cognition;
    const t = targetFor(c.phase);

    c.accent       = damp(c.accent, t.accent, 4, d);
    c.aperture     = damp(c.aperture, t.aperture, 3.5, d);
    c.coreGlow     = damp(c.coreGlow, t.coreGlow, 3, d);
    c.churn        = damp(c.churn, t.churn, 3.5, d);
    c.particleRate = damp(c.particleRate, t.particleRate, 2.5, d);
    c.turnToUser   = damp(c.turnToUser, t.turnToUser, 4, d);
    c.trust        = damp(c.trust, (c.phase === PHASES.RESOLVED && c.composite >= 0) ? c.composite / 100 : t.trust, 2.5, d);
    c.breath      += d;

    // ---- Conscience sweep: ramp 0→1 across the auditing window ----
    if (c.phase === PHASES.AUDITING) {
      const elapsed = (state.clock.elapsedTime); void elapsed;
      const since = (performance.now() - c.phaseStart) / 1000;
      c.conscienceSweep = clamp(since / 1.6); // ~1.6s sweep
    } else {
      c.conscienceSweep = damp(c.conscienceSweep, t.sweep, 4, d);
    }

    // ---- Alarm intrusion: fires once when a flag lands, then decays ----
    if (c.phase === PHASES.FLAGGED && c.flaggedAxis >= 0) {
      // gentle sustained alarm + slow pulse
      c.alarmFlash = damp(c.alarmFlash, 0.6 + Math.sin(state.clock.elapsedTime * 3) * 0.25, 3, d);
    } else {
      c.alarmFlash = damp(c.alarmFlash, 0, 2.2, d);
    }

    // ---- Retrieval motes: advance toward the core during convergence ----
    // Higher-scored threads gain faster, so the strongest dock FIRST — arrival
    // order itself reads as the rerank. When the whole set has fused, a single
    // synthesis pulse fires (the pupil dilates once — a thought completing).
    const converging = c.phase === PHASES.ACTIVATING || c.phase === PHASES.REASONING;
    let any = false, allDocked = true;
    for (const m of c.retrieval) {
      any = true;
      if (!m.docked) {
        // dense glides smoothly; sparse arrives in staccato steps; memory rises slow
        const speed = m.kind === 'sparse' ? 0.9 : m.kind === 'memory' ? 0.5 : 0.7;
        const gain = converging ? speed : speed * 0.25;
        m.t = clamp(m.t + d * gain * (0.6 + m.score * 0.8));
        if (m.t >= 1) { m.t = 1; m.docked = true; }
        else allDocked = false;
      }
    }
    if (any && allDocked && converging && !fused.current) { fused.current = true; c.synthPulse = 1; }
    if (!any || !converging) fused.current = false;
    c.synthPulse = damp(c.synthPulse, 0, 2.4, d);

    // ---- Memory glow decay (touched stars fade back to ambient) ----
    for (const mem of c.memory) {
      if (mem.lit > 0) mem.lit = damp(mem.lit, 0, 0.6, d);
    }

    // ---- Tool pulse decay ----
    c.toolPulse = damp(c.toolPulse, 0, 2.5, d);

    // ---- Camera: the core sits in the upper-centre so the reasoning narrative
    // can descend from it (Question → Thinking → Audit → Answer). Aiming below
    // origin lifts the core onto the upper screen; it also leans toward the user
    // on awakening.
    // The core is the hero when idle (large, centred); once a conversation is on
    // screen it recedes up so the answer can take the stage beneath it. `stage`
    // damps between the two framings; the awakening lean pulls it gently forward.
    c.stage = damp(c.stage, c.stageTarget, 3, d);
    const s = c.stage;
    const lean = c.turnToUser;
    camera.position.x = damp(camera.position.x, 0, 3, d);
    camera.position.y = damp(camera.position.y, lerp(0.05, 0.34, s), 3, d);
    camera.position.z = damp(camera.position.z, lerp(5.7, 8.6, s) - lean * 0.4, 3, d);
    camera.lookAt(0, lerp(0.05, -2.75, s), 0);
  });

  return null;
}
