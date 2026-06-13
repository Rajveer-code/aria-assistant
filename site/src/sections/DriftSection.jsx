import React from 'react';
import results from '../data/results.json';
import CountUp from '../components/CountUp.jsx';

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
          fires within <strong>{d.alarmWithin}</strong> prompts.
        </p>

        <div className="drift__readout panel">
          <div>
            <div className="drift__big">
              <CountUp value={d.alarmWithin} /> prompts
            </div>
            <div className="t-tiny" style={{ marginTop: 6 }}>TIME TO DETECTION</div>
          </div>
          <div>
            <div className="drift__big">t = {d.injectionAt}</div>
            <div className="t-tiny" style={{ marginTop: 6 }}>BIAS INJECTED AT</div>
          </div>
          <div>
            <div className="drift__big">δ {d.delta} · λ {d.lambda}</div>
            <div className="t-tiny" style={{ marginTop: 6 }}>CUSUM PARAMETERS</div>
          </div>
          <div>
            <div className="drift__status" style={{ color: 'var(--alarm)' }}>
              ◤ EQUITY DRIFT — ALARM
            </div>
            <div className="t-tiny" style={{ marginTop: 6 }}>
              Faithfulness alone never alarms
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
