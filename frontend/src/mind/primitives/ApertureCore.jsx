import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AXES, cognition, PHASES } from '../cognitionStore.js';
import { bladeAngle, bladeShapeFor, BLADE_COUNT, PIVOT_RADIUS } from '../apertureGeo.js';
import { lerp, clamp, damp } from '../lerp.js';

const AXIS_COLORS = AXES.map((a) => new THREE.Color(a.color));
const ACCENT = new THREE.Color('#7fe8e0');
const ACCENT_HOT = new THREE.Color('#cdf7f2');
const CONSCIENCE = new THREE.Color('#e8722f');
const GOOD = new THREE.Color('#6fd6a6');
const METAL = new THREE.Color('#0e151b'); // dark blade body; rim light catches edges

// =====================================================================
// The Aperture Core — ARIA's identity. A five-bladed camera-shutter iris around
// a layered pupil. Monochrome accent at rest; the five audit axes tint the
// blades ONLY while the conscience evaluates, then recede. The shutter IS the
// state language: near-closed at rest, open to think, sealed on trust.
// =====================================================================
export default function ApertureCore() {
  const group = useRef();
  const blades = useRef([]);
  const innerRing = useRef();
  const pupil = useRef();
  const limbal = useRef();
  const irisWell = useRef();
  const glow = useRef();
  const pupilLight = useRef();
  const awakeRing = useRef();
  const sealSweep = useRef();
  const tmp = useMemo(() => new THREE.Color(), []);
  const blink = useRef({ next: 6, t: 0 });
  const tiltLive = useRef(0.12);

  const bladeGeo = useMemo(() => {
    const variant = (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('core')) || 'blade';
    const geo = new THREE.ExtrudeGeometry(bladeShapeFor(variant), {
      depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.018, bevelSegments: 2,
    });
    geo.translate(0, 0, -0.025);
    return geo;
  }, []);

  useFrame((state, dt) => {
    const c = cognition;
    const d = Math.min(dt, 0.05);
    const t = state.clock.elapsedTime;
    if (!group.current) return;

    // sovereign slow spin; inner ring counter-rotates (the signature motion)
    group.current.rotation.z += d * (0.06 + c.churn * 0.10);
    if (innerRing.current) innerRing.current.rotation.z -= d * (0.16 + c.churn * 0.34);
    // awakening: the core orients toward the viewer — a brief, felt "it noticed me"
    group.current.rotation.x = damp(group.current.rotation.x, c.turnToUser * 0.17, 5, d);

    // ---- blink: a rare, brief contraction (a moment of attention) ----
    blink.current.t += d;
    let blinkClose = 0;
    if (blink.current.t > blink.current.next) {
      const p = (blink.current.t - blink.current.next) / 0.42; // 0.42s blink
      if (p >= 1) { blink.current.next = blink.current.t + 7 + Math.random() * 8; }
      else blinkClose = Math.sin(p * Math.PI) * 0.5;
    }

    // ---- shutter tilt from aperture (the state language) ----
    // For the precision-iris blades, HIGH tilt overlaps them into a tight closed
    // iris and LOW tilt spreads them open — so the eye rests near-closed (the
    // iconic mark) and OPENS to think. Blink briefly closes it.
    const breath = Math.sin(t * 0.5) * (0.018 + (1 - c.accent) * 0.03);
    const targetTilt = lerp(0.66, 0.16, clamp(c.aperture)) + breath + blinkClose;
    tiltLive.current = damp(tiltLive.current, targetTilt, 6, d);

    const audited = c.scores.some((s) => s >= 0) &&
      (c.phase === PHASES.AUDITING || c.phase === PHASES.RESOLVED || c.phase === PHASES.FLAGGED);
    // awakening surge: a quick pupil dilation that blooms then settles in under a
    // second (a presence response, not an explosion) — the mind meeting your eyes.
    const awAge = (performance.now() - c.phaseStart) / 1000;
    const dilate = c.phase === PHASES.AWAKENING
      ? Math.min(1, awAge / 0.14) * Math.max(0, 1 - Math.max(0, awAge - 0.14) / 0.85)
      : 0;

    for (let i = 0; i < BLADE_COUNT; i++) {
      const g = blades.current[i];
      if (!g) continue;
      const isFlag = i === c.flaggedAxis;
      // flagged blade jams slightly more open (can't seal cleanly)
      const jam = audited && isFlag ? 0.12 * (0.6 + c.alarmFlash) : 0;
      g.rotation.z = bladeAngle(i) + tiltLive.current + jam;

      const mat = g.children[0].material;
      const raw = c.scores[i];
      const measured = raw >= 0;
      // colour discipline: dark metal body; emissive carries the hue
      let emis = tmp.copy(ACCENT);
      if (audited && measured) {
        const score = clamp(raw / 100);
        emis = tmp.copy(AXIS_COLORS[i]).lerp(CONSCIENCE, isFlag ? Math.min(1, 0.6 + c.alarmFlash) : (1 - score) * 0.45);
      } else if (audited && !measured) {
        emis = tmp.copy(ACCENT).multiplyScalar(0.35); // unmeasured → dim, no false colour
      } else {
        emis = tmp.copy(ACCENT);
      }
      mat.emissive.copy(emis);
      // blades read as dimensional metal lit from the pupil, not flat neon —
      // keep emissive low so only the leading edges glow; bloom is for the pupil.
      // emissive kept very low so the pupil light's radial falloff + env reflection
      // shade the blades (bright near the centre, dark at the tips = depth); the
      // axis colours bloom up only when the mind is active/auditing.
      const lit = 0.04 + c.accent * 0.42 + c.coreGlow * 0.12;
      mat.emissiveIntensity = lit * (audited && isFlag ? 1 + c.alarmFlash * 0.7 : 1);
    }

    // the pupil casts light outward → blades brighten toward the centre (depth)
    // tighter, brighter point light → a real radial gradient across the blades
    if (pupilLight.current) pupilLight.current.intensity = 1.4 + c.coreGlow * 1.7 + c.churn * 1.0 + dilate * 1.5;

    // ---- layered pupil ----
    if (pupil.current) {
      const m = pupil.current.material;
      const crystallize = c.phase === PHASES.RESOLVED ? c.trust : 0;
      m.emissiveIntensity = 0.7 + c.coreGlow * 1.5 + c.churn * 1.1 + crystallize * 1.6 + dilate * 1.2 + c.synthPulse * 0.9;
      const s = 0.30 + c.churn * 0.05 + breath * 0.6 + crystallize * 0.04 + dilate * 0.06 - blinkClose * 0.12 + c.synthPulse * 0.05;
      pupil.current.scale.setScalar(Math.max(0.06, s));
      tmp.copy(ACCENT_HOT);
      if (c.flaggedAxis >= 0 && c.phase === PHASES.FLAGGED) tmp.lerp(CONSCIENCE, 0.45 * c.alarmFlash);
      m.emissive.copy(tmp);
    }
    // limbal rim — the "seal": brightens & colours by verdict on resolve
    if (limbal.current) {
      const sealed = c.phase === PHASES.RESOLVED || c.phase === PHASES.FLAGGED;
      const m = limbal.current.material;
      if (c.flaggedAxis >= 0) tmp.copy(CONSCIENCE);
      else if (c.phase === PHASES.RESOLVED) tmp.copy(GOOD).lerp(ACCENT, 0.4);
      else tmp.copy(ACCENT);
      m.color.copy(tmp);
      m.opacity = 0.25 + c.accent * 0.35 + (sealed ? 0.35 * c.trust : 0) + c.conscienceSweep * 0.2;
      limbal.current.scale.setScalar(1 + breath * 0.5 + dilate * 0.08);
    }
    // ---- awakening: one soft presence-ripple breathing outward from the pupil
    // (eased, single, calm — the felt edge of "it noticed me", never a shockwave) ----
    if (awakeRing.current) {
      const age = (performance.now() - c.phaseStart) / 1000;
      if (c.phase === PHASES.AWAKENING && age < 0.95) {
        const p = age / 0.95;
        const e = 1 - Math.pow(1 - p, 3);            // easeOutCubic — quick out, gentle settle
        awakeRing.current.visible = true;
        awakeRing.current.scale.setScalar(0.42 + e * 2.4);
        awakeRing.current.material.opacity = Math.pow(1 - p, 1.5) * 0.55;
      } else awakeRing.current.visible = false;
    }
    // ---- trust gate: a bright seal sweeps once around the limbus on resolve ----
    if (sealSweep.current) {
      const age = (performance.now() - c.phaseStart) / 1000;
      if (c.phase === PHASES.RESOLVED && age < 0.9) {
        const p = age / 0.9;
        sealSweep.current.visible = true;
        sealSweep.current.rotation.z = -Math.PI / 2 - p * Math.PI * 2;
        sealSweep.current.material.opacity = Math.sin(p * Math.PI) * 0.85;
      } else sealSweep.current.visible = false;
    }

    if (irisWell.current) irisWell.current.material.opacity = 0.55 + (1 - c.aperture) * 0.25;
    if (glow.current) {
      glow.current.material.opacity = 0.05 + c.accent * 0.10 + c.coreGlow * 0.05 + dilate * 0.12;
      glow.current.scale.setScalar(1.5 + c.coreGlow * 0.35 + dilate * 0.4 + breath);
    }
  });

  return (
    <group ref={group}>
      {/* the pupil casts cyan light → blades brighten toward the centre */}
      <pointLight ref={pupilLight} position={[0, 0, 0.62]} color="#bff4ef" intensity={1.4} distance={3.0} decay={2.3} />

      {/* faint volumetric bloom seed, far back (bloom does the soft halo) */}
      <mesh ref={glow} position={[0, 0, -0.5]}>
        <circleGeometry args={[0.8, 48]} />
        <meshBasicMaterial color="#7fe8e0" transparent opacity={0.04} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>

      {/* iris well — dark recess behind the blades, gives the pupil depth */}
      <mesh ref={irisWell} position={[0, 0, -0.12]}>
        <circleGeometry args={[0.62, 48]} />
        <meshBasicMaterial color="#05070a" transparent opacity={0.6} depthWrite={false} />
      </mesh>

      {/* counter-rotating inner reference ring */}
      <mesh ref={innerRing} position={[0, 0, -0.06]}>
        <ringGeometry args={[0.5, 0.515, 5]} />
        <meshBasicMaterial color="#2bb3ad" transparent opacity={0.4} side={THREE.DoubleSide} toneMapped={false} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* five shutter blades */}
      {AXES.map((a, i) => (
        <group key={a.key} ref={(el) => (blades.current[i] = el)}
          position={[Math.cos(bladeAngle(i)) * PIVOT_RADIUS, Math.sin(bladeAngle(i)) * PIVOT_RADIUS, 0]}>
          <mesh geometry={bladeGeo}>
            <meshStandardMaterial color={METAL} emissive={a.color} emissiveIntensity={1}
              metalness={0.86} roughness={0.24} envMapIntensity={1.5} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* limbal rim around the pupil — the seal */}
      <mesh ref={limbal} position={[0, 0, 0.01]}>
        <ringGeometry args={[0.30, 0.345, 64]} />
        <meshBasicMaterial color="#7fe8e0" transparent opacity={0.4} side={THREE.DoubleSide} toneMapped={false} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* the pupil — the mind-light */}
      <mesh ref={pupil} position={[0, 0, 0.04]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color="#eafffb" emissive="#bff4ef" emissiveIntensity={2} roughness={0.18} toneMapped={false} />
      </mesh>

      {/* awakening presence-ripple */}
      <mesh ref={awakeRing} position={[0, 0, 0.02]} visible={false}>
        <ringGeometry args={[0.46, 0.5, 64]} />
        <meshBasicMaterial color="#bff4ef" transparent opacity={0} side={THREE.DoubleSide} toneMapped={false} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* trust-gate seal sweep around the limbus */}
      <mesh ref={sealSweep} position={[0, 0, 0.05]} visible={false}>
        <ringGeometry args={[0.3, 0.355, 48, 1, 0, Math.PI * 0.6]} />
        <meshBasicMaterial color="#cdf7f2" transparent opacity={0} side={THREE.DoubleSide} toneMapped={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}
