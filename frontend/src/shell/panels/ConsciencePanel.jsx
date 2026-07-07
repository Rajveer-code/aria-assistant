import React from 'react';
import SummonPanel from '../SummonPanel.jsx';
import { AXES } from '../../mind/cognitionStore.js';
import { envelopeToScores } from '../../mind/audit.js';
import { getRecentAudits } from '../../api.js';

// The conscience, made readable. Pulls the real recent audit envelopes and shows
// the five axes + composite + a short history. This is the audit as a permanent
// conscience surfaced on demand — the live version lives in the core itself.
export default function ConsciencePanel({ onClose }) {
  const [recent, setRecent] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    getRecentAudits(12).then((res) => {
      setRecent(res?.envelopes || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const latest = recent[0] ? envelopeToScores(recent[0]) : null;

  return (
    <SummonPanel eyebrow="Audit · CPFE" title="The Conscience" onClose={onClose}>
      {loading && <div style={{ color: 'var(--ink-3)' }}>Reading the audit log…</div>}

      {!loading && !latest && (
        <div style={{ color: 'var(--ink-3)' }}>
          No audited turns yet. Ask ARIA something — every answer stands trial.
        </div>
      )}

      {latest && (
        <>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 18 }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 42, color: 'var(--accent-bright)' }}>
              {latest.composite}
            </span>
            <span style={{ color: 'var(--ink-3)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>composite trust · latest turn</span>
          </div>

          <div className="axis-readout">
            {AXES.map((a, i) => {
              const v = latest.scores[i];
              const unmeasured = v < 0;
              const flagged = i === latest.flaggedAxis;
              const col = flagged ? 'var(--conscience)' : a.color;
              return (
                <div key={a.key} className={`axis-row ${flagged ? 'flagged' : ''}`}>
                  <span className="name">{a.name}</span>
                  <span className="track"><span className="fill" style={{ width: unmeasured ? '0%' : `${v}%`, background: col }} /></span>
                  <span className="val" style={unmeasured ? { color: 'var(--ink-4)' } : undefined}>{unmeasured ? '—' : v}</span>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: 26, borderTop: '1px solid var(--glass-line)', paddingTop: 16 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--ink-4)', marginBottom: 12 }}>
              Recent verdicts
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {recent.slice(0, 10).map((env, i) => {
                const v = envelopeToScores(env);
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                    <span style={{
                      width: 34, textAlign: 'right',
                      color: v.flaggedAxis >= 0 ? 'var(--conscience)' : 'var(--ink-1)',
                    }}>{v.composite}</span>
                    <span style={{ flex: 1, height: 4, background: 'var(--void-3)', borderRadius: 100, overflow: 'hidden' }}>
                      <span style={{ display: 'block', height: '100%', width: `${v.composite}%`, background: v.flaggedAxis >= 0 ? 'var(--conscience)' : 'var(--accent-deep)' }} />
                    </span>
                    <span style={{ color: 'var(--ink-4)' }}>{v.flaggedAxis >= 0 ? AXES[v.flaggedAxis].short : 'clean'}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </SummonPanel>
  );
}
