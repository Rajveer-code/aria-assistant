import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { cognition, PHASES } from '../cognitionStore.js';
import { bladeAngle, bladeTip } from '../apertureGeo.js';
import { smoothstep, clamp } from '../lerp.js';

// MOMENT 2 — Convergence. Retrieved knowledge is drawn into the mind as light
// FILAMENTS: each real source is a thread that grows inward from the void,
// enters through the aperture, and fuses into the pupil. A comet head rides the
// thread. Dense = smooth filament, sparse = stepped, memory = from within.
// Relevance is physical: rerank score → thread brightness + comet size + how
// deep it docks. This reads as a thought forming, not particles moving.

const POOL = 10;
const SEG = 48;
const COL_DENSE = new THREE.Color('#7fe8e0');
const COL_SPARSE = new THREE.Color('#a9c6ff');
const COL_MEMORY = new THREE.Color('#b9a6ff');
const headDummy = new THREE.Object3D();
const tmpC = new THREE.Color();

function colorFor(kind) {
  return kind === 'sparse' ? COL_SPARSE : kind === 'memory' ? COL_MEMORY : COL_DENSE;
}

// Each source runs IN on its own lane — one of the five aperture intakes,
// assigned by rank — and docks at a depth set by that rank, so threads never
// cross and relevance is spatial (strongest reaches deepest). A source's dense
// and sparse signals share the lane and braid tightly around it, fusing at the
// dock point: two honest signals, one source — not two crossing streaks.
function buildCurve(m) {
  const lane = bladeAngle(m.blade);
  const dx = Math.cos(lane), dy = Math.sin(lane);
  const px = -dy, py = dx;                          // perpendicular = the braid axis
  const spawnR = m.kind === 'memory' ? 0.85 : 3.0;
  const dockR = m.dockR ?? 0.6;
  const off = m.kind === 'sparse' ? 0.12 : -0.05;   // dense/sparse on opposite sides, tight
  const start = new THREE.Vector3(dx * spawnR + px * off * 1.6, dy * spawnR + py * off * 1.6, m.kind === 'memory' ? 0.2 : 0.4);
  const midR = dockR + (spawnR - dockR) * 0.5;
  const mid = new THREE.Vector3(dx * midR + px * off, dy * midR + py * off, 0.26);
  const end = new THREE.Vector3(dx * dockR, dy * dockR, 0.14);
  return new THREE.QuadraticBezierCurve3(start, mid, end);
}

export default function Retrieval() {
  const headsRef = useRef();
  const tubeRefs = useRef([]);
  const slots = useRef([]);       // { curve, m } per pool slot
  const sig = useRef('');
  const fade = useRef(1);         // retrieval belongs to reasoning; it fades out as the answer resolves
  const [labels, setLabels] = useState([]);
  const labelSig = useRef('');

  // pre-allocate tube geometries (rebuilt imperatively when the source set changes)
  const tubeGeos = useMemo(() => Array.from({ length: POOL }, () => {
    const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 4, 0), new THREE.Vector3(0, 2, 0), new THREE.Vector3(0, 0, 0));
    return new THREE.TubeGeometry(c, SEG, 0.014, 8, false);
  }), []);

  useFrame(() => {
    const motes = cognition.retrieval.slice(0, POOL);
    const newSig = motes.map((m) => m.id).join(',');
    if (newSig !== sig.current) {
      sig.current = newSig;
      fade.current = 1;
      slots.current = motes.map((m) => ({ m, curve: buildCurve(m) }));
      // rebuild tube geometries along the new curves
      for (let i = 0; i < POOL; i++) {
        const s = slots.current[i];
        if (s) {
          const g = new THREE.TubeGeometry(s.curve, SEG, 0.013 + clamp(s.m.vis ?? s.m.score) * 0.02, 8, false);
          tubeGeos[i].copy(g); g.dispose();
        }
      }
    }

    // once the conscience has resolved/flagged, the retrieved knowledge has been
    // absorbed — fade the threads out so the answer alone holds the stage.
    const answered = cognition.phase === PHASES.RESOLVED || cognition.phase === PHASES.FLAGGED;
    fade.current += ((answered ? 0 : 1) - fade.current) * 0.06;
    const gfade = fade.current;

    const heads = headsRef.current;
    if (heads) heads.count = gfade < 0.02 ? 0 : slots.current.length;

    for (let i = 0; i < POOL; i++) {
      const tube = tubeRefs.current[i];
      const s = slots.current[i];
      if (!tube) continue;
      if (!s || gfade < 0.02) { tube.visible = false; continue; }
      tube.visible = true;
      const { m, curve } = s;
      const w = clamp(m.vis ?? m.score);
      // stepped reveal for sparse, smooth for dense/memory
      let t = m.t;
      if (m.kind === 'sparse') t = Math.round(m.t * 6) / 6;
      const reveal = smoothstep(0, 1, t);

      // reveal the filament progressively by index drawRange
      const idxCount = tubeGeos[i].index ? tubeGeos[i].index.count : 0;
      tubeGeos[i].setDrawRange(0, Math.max(6, Math.floor(idxCount * reveal)));

      const mat = tube.material;
      tmpC.copy(colorFor(m.kind));
      mat.color.copy(tmpC);
      // brighter as it draws in; once fused, the tail fades so the resolved
      // state stays calm (knowledge absorbed, not a web of lines)
      mat.opacity = (0.12 + w * 0.5) * (m.docked ? 0.32 : 0.3 + reveal * 0.6) * gfade;

      // comet head rides the thread
      const p = curve.getPoint(clamp(t, 0, 1));
      headDummy.position.copy(p);
      const hs = (0.04 + w * 0.10) * (m.docked ? 0.7 : 1) * gfade;
      headDummy.scale.setScalar(hs);
      headDummy.updateMatrix();
      if (heads) {
        heads.setMatrixAt(i, headDummy.matrix);
        tmpC.copy(colorFor(m.kind)).multiplyScalar(0.8 + w * 0.9);
        heads.setColorAt(i, tmpC);
      }
    }
    if (heads) {
      heads.instanceMatrix.needsUpdate = true;
      if (heads.instanceColor) heads.instanceColor.needsUpdate = true;
    }

    // the three strongest docked sources get a quiet label, set just beyond
    // their own dock point on their lane (so the label tracks the hierarchy)
    const next = gfade < 0.5 ? [] : slots.current
      .filter((s) => s.m.kind === 'dense' && s.m.docked && s.m.source)
      .sort((a, b) => b.m.score - a.m.score).slice(0, 3)
      .map((s) => { const g = bladeTip(s.m.blade, (s.m.dockR ?? 0.6) + 0.42); return { id: s.m.id, x: g.x, y: g.y, label: s.m.label, page: s.m.page, score: s.m.score }; });
    const ls = next.map((l) => l.id).join(',');
    if (ls !== labelSig.current) { labelSig.current = ls; setLabels(next); }
  });

  return (
    <group>
      {tubeGeos.map((geo, i) => (
        <mesh key={i} ref={(el) => (tubeRefs.current[i] = el)} geometry={geo} frustumCulled={false}>
          <meshBasicMaterial transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}

      <instancedMesh ref={headsRef} args={[null, null, POOL]} frustumCulled={false}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial toneMapped={false} transparent opacity={0.95} blending={THREE.AdditiveBlending} depthWrite={false} />
      </instancedMesh>

      {labels.map((l) => (
        <Billboard key={l.id} position={[l.x + 0.16, l.y + 0.16, 0.2]}>
          <Text fontSize={0.115} color="#cfeee9" anchorX="left" anchorY="middle"
            outlineWidth={0.006} outlineColor="#05060a" maxWidth={2.6} letterSpacing={0.02}>
            {String(l.label).replace(/\.pdf$/i, '')}{l.page != null ? `  ·  p${l.page}` : ''}  ·  {(l.score * 100).toFixed(0)}
          </Text>
        </Billboard>
      ))}
    </group>
  );
}
