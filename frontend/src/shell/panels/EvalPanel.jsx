import React from 'react';
import SummonPanel from '../SummonPanel.jsx';
import { getEvalHistory } from '../../api.js';
import { envelopeToScores } from '../../mind/audit.js';
import { AXES } from '../../mind/cognitionStore.js';

// Audit history — every past verdict, drift over time.
export default function EvalPanel({ onClose }) {
  const [runs, setRuns] = React.useState(null);
  React.useEffect(() => { getEvalHistory(60).then((r) => setRuns(r?.runs || [])).catch(() => setRuns([])); }, []);

  const scored = (runs || []).map((e) => envelopeToScores(e)).filter(Boolean);
  const avg = scored.length
    ? AXES.map((_, i) => { const m = scored.map((s) => s.scores[i]).filter((v) => v >= 0); return m.length ? Math.round(m.reduce((a, b) => a + b, 0) / m.length) : -1; })
    : null;

  return (
    <SummonPanel eyebrow="Evaluation · History" title="Audit history" onClose={onClose}>
      {!runs && <div className="p-empty">Reading the log…</div>}
      {runs && runs.length === 0 && <div className="p-empty">No audited runs yet.</div>}
      {avg && (
        <>
          <div className="p-note">{scored.length} runs · mean per axis</div>
          {AXES.map((a, i) => (
            <div key={a.key} className="p-kv"><span className="k">{a.name}</span><span className="v">{avg[i] < 0 ? '—' : avg[i]}</span></div>
          ))}
          <div className="p-section">Recent composites</div>
          <div style={{ display: 'flex', gap: 3, alignItems: 'flex-end', height: 60 }}>
            {scored.slice(0, 40).reverse().map((s, i) => (
              <div key={i} title={`${s.composite}`} style={{ flex: 1, height: `${Math.max(4, s.composite)}%`, background: s.flaggedAxis >= 0 ? 'var(--conscience)' : 'var(--accent-deep)', borderRadius: 1 }} />
            ))}
          </div>
        </>
      )}
    </SummonPanel>
  );
}
