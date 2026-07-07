import React from 'react';
import SummonPanel from '../SummonPanel.jsx';
import { getMemory, patchMemory } from '../../aria_api.js';
import { pulseTool, setMemory } from '../../mind/cognitionStore.js';

// What ARIA holds about you — editable. Edits re-seed the living constellation.
export default function MemoryPanel({ onClose }) {
  const [mem, setMem] = React.useState(null);
  const [k, setK] = React.useState('');
  const [v, setV] = React.useState('');

  const load = React.useCallback(() => {
    pulseTool('memory');
    getMemory().then((r) => setMem(r?.memory ?? r ?? {})).catch(() => setMem({}));
  }, []);
  React.useEffect(load, [load]);

  const reseed = (obj) => setMemory(Object.entries(obj).map(([key, value]) => ({ key, value })));

  const save = async () => {
    if (!k.trim()) return;
    const r = await patchMemory(k.trim(), v).catch(() => null);
    const next = r?.memory ?? { ...(mem || {}), [k.trim()]: v };
    setMem(next); reseed(next); setK(''); setV('');
  };

  const entries = mem ? Object.entries(mem) : [];
  return (
    <SummonPanel eyebrow="The mind · Memory" title="What ARIA remembers" onClose={onClose}>
      <div className="p-note">{entries.length} facts held · each is a star in the constellation</div>
      <div className="p-field">
        <input className="p-input" placeholder="key (e.g. focus)" value={k} onChange={(e) => setK(e.target.value)} />
        <input className="p-input" placeholder="value" value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} />
        <button className="btn btn-accent" onClick={save}>Hold</button>
      </div>
      {!mem && <div className="p-empty">Recalling…</div>}
      {entries.map(([key, value]) => (
        <div key={key} className="p-kv"><span className="k">{key}</span><span className="v">{String(value)}</span></div>
      ))}
    </SummonPanel>
  );
}
