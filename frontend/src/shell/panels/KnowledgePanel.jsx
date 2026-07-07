import React from 'react';
import SummonPanel from '../SummonPanel.jsx';
import { searchArxiv, searchWeb, searchWikipedia } from '../../aria_api.js';
import { pulseTool } from '../../mind/cognitionStore.js';

const SOURCES = [
  { key: 'arxiv', label: 'arXiv', fn: (q) => searchArxiv(q, 8), tool: 'arxiv' },
  { key: 'web', label: 'Web', fn: (q) => searchWeb(q), tool: 'search' },
  { key: 'wiki', label: 'Wikipedia', fn: (q) => searchWikipedia(q), tool: 'search' },
];

export default function KnowledgePanel({ onClose }) {
  const [q, setQ] = React.useState('');
  const [src, setSrc] = React.useState(SOURCES[0]);
  const [res, setRes] = React.useState(null);
  const [busy, setBusy] = React.useState(false);

  const run = async () => {
    if (!q.trim()) return;
    setBusy(true); pulseTool(src.tool);
    try {
      const r = await src.fn(q.trim());
      setRes(r?.results || (r?.extract ? [{ title: q, summary: r.extract }] : []));
    } catch { setRes([]); } finally { setBusy(false); }
  };

  return (
    <SummonPanel eyebrow="Knowledge · External" title="Search the world" onClose={onClose}>
      <div className="p-actions">
        {SOURCES.map((s) => (
          <button key={s.key} className={`btn ${src.key === s.key ? 'btn-accent' : ''}`} onClick={() => setSrc(s)}>{s.label}</button>
        ))}
      </div>
      <div className="p-field">
        <input className="p-input" placeholder={`Search ${src.label}…`} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && run()} />
        <button className="btn btn-accent" onClick={run} disabled={busy}>{busy ? '…' : 'Go'}</button>
      </div>
      {res === null && <div className="p-empty">Pick a source and search — the tool node ignites in the core.</div>}
      {res && res.length === 0 && <div className="p-empty">No results.</div>}
      {res && res.map((r, i) => (
        <div key={i} className="p-row"><div className="grow">
          <div className="ttl">{r.title || r.name}</div>
          {(r.summary || r.snippet || r.authors) && <div className="sub">{r.summary || r.snippet || r.authors}</div>}
        </div></div>
      ))}
    </SummonPanel>
  );
}
