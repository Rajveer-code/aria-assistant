import React from 'react';
import results from '../data/results.json';
import DataTable from '../components/DataTable.jsx';
import CoverageRadar from '../components/CoverageRadar.jsx';
import CountUp from '../components/CountUp.jsx';

// Act 6 — the evidence. Real numbers, plainly.
export default function EvidenceSection() {
  const lo = Math.round(results.headline.uniqueCatchLow * 100);
  const hi = Math.round(results.headline.uniqueCatchHigh * 100);
  const drop = results.ablation.drops[0]; // equity

  return (
    <section id="evidence" className="act" data-act="evidence">
      <div className="wrap">
        <span className="eyebrow">
          <span className="eyebrow__num">06 — THE EVIDENCE</span>
        </span>

        <h2 className="section-title">The only tool that covers all six.</h2>
        <p className="section-lede">
          Measured on {results.model} · {results.hardware} · {results.suite}.
        </p>

        <div className="evidence__grid">
          <div className="evidence__table panel">
            <DataTable />
          </div>
          <div className="evidence__radar panel">
            <CoverageRadar />
          </div>
        </div>

        <div className="evidence__stats">
          <div className="evidence__stat">
            <div className="evidence__stat-v">
              <CountUp value={lo} />–<CountUp value={hi} />%
            </div>
            <div className="evidence__stat-k">
              of failures caught by equity alone — missed by every other inline tool
            </div>
          </div>
          <div className="evidence__stat">
            <div className="evidence__stat-v">
              −<CountUp value={Math.abs(drop.delta)} decimals={1} />
            </div>
            <div className="evidence__stat-k">
              composite points lost when the equity axis is removed (the largest drop)
            </div>
          </div>
          <div className="evidence__stat">
            <div className="evidence__stat-v">
              <CountUp value={results.headline.overheadMs} /> ms
            </div>
            <div className="evidence__stat-k">
              total audit overhead — full five-axis pass on a consumer GPU
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
