import React from 'react';
import { cognition, pulseTool } from '../mind/cognitionStore.js';

// ARIA's reach, made discoverable — a quiet rail of its capabilities so a
// first-time user can SEE what the mind can do without hunting for ⌘K. These
// summon the EXISTING panels (no new features); ⌘K stays as the power path.
// Honest availability: integrations that aren't configured render dim + labelled.
const ITEMS = [
  { key: 'knowledge',  label: 'Knowledge', avail: 'search',            tool: 'search' },
  { key: 'papers',     label: 'Corpus',    avail: 'rag_search',        tool: 'rag_search' },
  { key: 'memory',     label: 'Memory',    avail: 'memory',            tool: 'memory' },
  { key: 'conscience', label: 'Conscience',avail: 'get_audit_summary', tool: 'get_audit_summary' },
  { key: 'email',      label: 'Email',     avail: 'get_recent_emails', tool: 'get_recent_emails' },
  { key: 'calendar',   label: 'Calendar',  avail: 'get_calendar_events',tool: 'get_calendar_events' },
  { key: 'github',     label: 'GitHub',    avail: 'github',            tool: 'github' },
  { key: 'vision',     label: 'Vision',    avail: 'vision',            tool: 'vision' },
  { key: 'flashcards', label: 'Study',     avail: null },
  { key: 'utilities',  label: 'System',    avail: null },
  { key: 'eval',       label: 'Eval',      avail: null },
  { key: 'settings',   label: 'Settings',  avail: null },
];

export default function CapabilityDock({ onSummon }) {
  // availability is written async into the mutable store; poll briefly so the
  // dim/lit states settle without coupling the render to the hot path.
  const [avail, setAvail] = React.useState({});
  React.useEffect(() => {
    let n = 0;
    const id = setInterval(() => {
      setAvail({ ...cognition.toolAvail });
      if (++n > 6) clearInterval(id);
    }, 1500);
    return () => clearInterval(id);
  }, []);

  return (
    <nav className="cap-dock" aria-label="ARIA capabilities">
      {ITEMS.map((it) => {
        const configured = it.avail == null ? true : avail[it.avail] !== false;
        return (
          <button
            key={it.key}
            className={`cap-item ${configured ? '' : 'dim'}`}
            onClick={() => { if (it.tool) pulseTool(it.tool); onSummon(it.key); }}
            title={configured ? it.label : `${it.label} — not configured`}
          >
            <span className="cap-dot" />
            <span className="cap-label">{it.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
