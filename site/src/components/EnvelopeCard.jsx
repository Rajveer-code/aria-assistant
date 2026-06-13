import React from 'react';
import { AXES } from '../data/axes.js';
import { axisSubScores } from '../lib/score.js';
import AxisChannel from './AxisChannel.jsx';

// The assembling AuditEnvelope. `revealed` axes appear one at a time; when sealed,
// the composite score is shown. Equity shows DI and flags the alarm.
export default function EnvelopeCard({ scores, revealed = 0, composite = null, alarm = false, sealed = false }) {
  const sub = axisSubScores(scores);

  const display = {
    calibration: { v: scores.calibration.ece.toFixed(2), u: 'ECE' },
    faithfulness: { v: scores.faithfulness.hhem.toFixed(3), u: 'HHEM' },
    consistency: { v: scores.consistency.entropy.toFixed(2), u: 'H' },
    equity: { v: scores.equity.di.toFixed(2), u: 'DI' },
    attribution: { v: scores.attribution.jaccard.toFixed(2), u: 'J@k' },
  };

  return (
    <div className={`envelope ${sealed ? 'envelope--sealed' : ''} ${alarm ? 'envelope--alarm' : ''}`}>
      <div className="envelope__head">
        <span className="t-label">Audit Envelope</span>
        <span className="t-tiny">CPFE · 5-axis</span>
      </div>

      <div className="envelope__channels">
        {AXES.map((a, i) => {
          const shown = i < revealed;
          const isEquity = a.id === 'equity';
          return (
            <div
              key={a.id}
              className="envelope__row"
              style={{ opacity: shown ? 1 : 0.18, transform: shown ? 'none' : 'translateY(4px)' }}
            >
              <AxisChannel
                name={a.name}
                fill={shown ? sub[a.id] : 0}
                value={shown ? display[a.id].v : '—'}
                unit={display[a.id].u}
                color={a.color}
                alarm={isEquity && alarm && shown}
                active={shown}
              />
            </div>
          );
        })}
      </div>

      <div className="envelope__foot">
        {alarm && revealed >= 4 && (
          <div className="envelope__alarm" role="alert">
            <span className="envelope__alarm-dot" />
            EQUITY ALARM · DI {scores.equity.di.toFixed(2)} &lt; 0.80 — disparate impact detected
          </div>
        )}
        <div className="envelope__composite" style={{ opacity: sealed ? 1 : 0.25 }}>
          <span className="t-tiny">COMPOSITE</span>
          <span className="envelope__score" style={{ color: alarm ? 'var(--alarm)' : 'var(--accent)' }}>
            {composite != null ? composite.toFixed(1) : '——'}
          </span>
          <span className="t-tiny">/ 100</span>
        </div>
      </div>
    </div>
  );
}
