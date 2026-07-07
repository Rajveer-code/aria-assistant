import React from 'react';
import { ApertureMark } from '../mind/logo.jsx';
import { PHASES } from '../mind/cognitionStore.js';

const PHASE_LABEL = {
  [PHASES.IDLE]: 'Present',
  [PHASES.AWAKENING]: 'Awakening',
  [PHASES.LISTENING]: 'Listening',
  [PHASES.ACTIVATING]: 'Activating',
  [PHASES.REASONING]: 'Reasoning',
  [PHASES.AUDITING]: 'Auditing',
  [PHASES.RESOLVED]: 'Resolved',
  [PHASES.FLAGGED]: 'Flagged',
};

// Ambient telemetry. Quiet by design — subordinate to the core (Law of the Core).
export default function Hud({ phase, health, onSummon }) {
  const online = health?.ollama === true;
  const model = health?.model || 'qwen3 · 8b';
  const vram = health?.vram_used_gb != null
    ? `${health.vram_used_gb} / ${health.vram_total_gb} GB`
    : '—';
  const papers = health?.papers_indexed ?? 0;
  const active = phase !== PHASES.IDLE;
  const flagged = phase === PHASES.FLAGGED;

  return (
    <header className="hud">
      <div className="hud-brand">
        <ApertureMark size={26} open={active ? 0.85 : 0.4} lit={active} />
        <div className="col" style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
          <span className="name">ARIA</span>
          <span className="sub">Personal Intelligence</span>
        </div>
        <span
          className="phase-chip"
          data-active={active && !flagged}
          data-flagged={flagged}
          style={{ marginLeft: 14 }}
        >
          <span className={`dot ${online ? '' : 'off'}`} />
          {PHASE_LABEL[phase] || 'Present'}
        </span>
      </div>

      <div className="hud-telemetry">
        <span className="hud-stat"><span className="k">model</span><span className="v">{model}</span></span>
        <span className="hud-stat"><span className="k">vram</span><span className="v">{vram}</span></span>
        <span className="hud-stat"><span className="k">corpus</span><span className="v">{papers} papers</span></span>
        <button className="btn" onClick={onSummon} title="Command palette (⌘K)">⌘K</button>
        <span className="hud-seal"><span className={`dot ${online ? '' : 'off'}`} />Local · no cloud</span>
      </div>
    </header>
  );
}
