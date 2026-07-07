import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { cognition } from '../cognitionStore.js';

// ARIA's reach, made physical. The integrations live as a dormant constellation
// ringing the core. When a tool fires (real onTool signal), its node ignites and
// a pathway connects it to the aperture — capability you can SEE.
export const TOOLS = [
  { key: 'rag_search', label: 'Retrieval' },
  { key: 'get_recent_emails', label: 'Gmail' },
  { key: 'get_calendar_events', label: 'Calendar' },
  { key: 'github', label: 'GitHub' },
  { key: 'vision', label: 'Vision' },
  { key: 'arxiv', label: 'arXiv' },
  { key: 'search', label: 'Search' },
  { key: 'get_audit_summary', label: 'Audit' },
  { key: 'memory', label: 'Memory' },
];

const RADIUS = 3.5;

function nodePos(i) {
  const a = -Math.PI / 2 + i * ((Math.PI * 2) / TOOLS.length);
  return [Math.cos(a) * RADIUS, Math.sin(a) * RADIUS * 0.92, -0.6];
}

export default function ToolRing() {
  const refs = useRef([]);
  const lines = useRef();
  const bead = useRef();

  useFrame((state) => {
    const c = cognition;
    for (let i = 0; i < TOOLS.length; i++) {
      const m = refs.current[i];
      if (!m) continue;
      const active = c.activeTool === TOOLS[i].key;
      // unconfigured integrations (no OAuth / model) render locked & dim — honest
      const available = c.toolAvail[TOOLS[i].key] !== false;
      const dormant = available ? 0.06 : 0.015;
      const lit = active ? 0.7 + c.toolPulse : dormant;
      m.material.opacity = (available ? 0.14 : 0.05) + lit;
      m.material.emissiveIntensity = active ? 2.2 + c.toolPulse * 2.0 : (available ? 0.25 : 0.08);
      const s = active ? 0.17 + c.toolPulse * 0.08 : (available ? 0.06 : 0.045);
      m.scale.setScalar(s);
    }
    // connecting line + a pulse that travels INTO the pupil (capability
    // entering the mind — a cognitive event, not a badge)
    const idx = TOOLS.findIndex((t) => t.key === c.activeTool);
    if (lines.current) {
      if (idx >= 0) {
        const [x, y, z] = nodePos(idx);
        const arr = lines.current.geometry.attributes.position.array;
        arr[0] = x; arr[1] = y; arr[2] = z; arr[3] = 0; arr[4] = 0; arr[5] = 0;
        lines.current.geometry.attributes.position.needsUpdate = true;
        lines.current.material.opacity = 0.12 + c.toolPulse * 0.5;
        lines.current.visible = true;
      } else {
        lines.current.visible = false;
      }
    }
    if (bead.current) {
      if (idx >= 0 && c.toolPulse > 0.02) {
        const [x, y, z] = nodePos(idx);
        const frac = (state.clock.elapsedTime * 1.6) % 1; // node → pupil
        bead.current.position.set(x * (1 - frac), y * (1 - frac), z * (1 - frac) + 0.1 * frac);
        bead.current.scale.setScalar(0.05 + c.toolPulse * 0.05);
        bead.current.material.opacity = c.toolPulse;
        bead.current.visible = true;
      } else {
        bead.current.visible = false;
      }
    }
  });

  return (
    <group>
      {TOOLS.map((t, i) => {
        const p = nodePos(i);
        return (
          <group key={t.key} position={p}>
            <mesh ref={(el) => (refs.current[i] = el)}>
              <sphereGeometry args={[1, 12, 12]} />
              <meshStandardMaterial color="#7fe8e0" emissive="#7fe8e0" emissiveIntensity={0.3} transparent opacity={0.2} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
      <line ref={lines}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array(6), 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#7fe8e0" transparent opacity={0} toneMapped={false} blending={THREE.AdditiveBlending} />
      </line>
      <mesh ref={bead} visible={false}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial color="#cdf7f2" transparent opacity={0} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  );
}
