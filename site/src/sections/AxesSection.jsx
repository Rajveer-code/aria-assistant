import React from 'react';
import { AXES } from '../data/axes.js';
import CountUp from '../components/CountUp.jsx';

// Act 3 — the five axes, interactive. Hover/focus reveals formula + blurb.
export default function AxesSection() {
  return (
    <section id="axes" className="act" data-act="axes">
      <div className="wrap">
        <span className="eyebrow">
          <span className="eyebrow__num">03 — THE FIVE AXES · CPFE</span>
        </span>

        <h2 className="section-title">Five questions, asked of every answer.</h2>
        <p className="section-lede">
          Calibration, Faithfulness, Consistency, Equity, Attribution — each a
          distinct statistical probe, each computed inline. Hover any axis to see
          exactly what it measures.
        </p>

        <div className="axes__grid">
          {AXES.map((a) => (
            <article
              key={a.id}
              className={`axiscard ${a.novel ? 'axiscard--novel' : ''}`}
              style={{ '--ch': a.color }}
              tabIndex={0}
              aria-label={`${a.name}: ${a.metricLabel}`}
            >
              {a.novel && <span className="axiscard__tag">Novel</span>}
              <span className="axiscard__idx">
                AXIS {String(a.index + 1).padStart(2, '0')}
              </span>
              <h3 className="axiscard__name">{a.name}</h3>
              <span className="axiscard__metric">{a.metricLabel}</span>
              <div className="axiscard__value">
                <CountUp value={a.value} decimals={a.value < 1 ? 2 : 0} duration={1200} />
                <span className="u">{a.unit}</span>
              </div>
              <code className="axiscard__formula">{a.formula}</code>
              <p className="axiscard__blurb">{a.blurb}</p>
              <span className="axiscard__ref">{a.ref}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
