import React from 'react';
import results from '../data/results.json';

// Act 5 — drift. The 3D world destabilises; this layer names what is happening.
export default function DriftSection() {
  const d = results.drift;
  return (
    <section id="drift" className="act" data-act="drift">
      <div className="wrap">
        <span className="eyebrow">
          <span className="eyebrow__num">06 — DRIFT DETECTION · PAGE-HINKLEY</span>
        </span>

        <h2 className="section-title">It doesn’t just check once.</h2>
        <p className="section-lede">
          A model can pass every check today and drift tomorrow. ARIA runs a
          Page-Hinkley change-point detector on every axis. Watch the apparatus:
          bias is injected, symmetry breaks, the equity axis sags — and the alarm
          fires.
        </p>

        <div className="drift__readout panel">
          <div>
            <div className="drift__big">δ {d.delta} · λ {d.lambda}</div>
            <div className="t-tiny" style={{ marginTop: 6 }}>CUSUM PARAMETERS</div>
          </div>
          <div>
            <div className="drift__status" style={{ color: 'var(--alarm)' }}>
              ◤ EQUITY DRIFT — ALARM
            </div>
            <div className="t-tiny" style={{ marginTop: 6 }}>
              WHAT AN ALARM LOOKS LIKE
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
