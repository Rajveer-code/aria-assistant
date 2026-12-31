import React from 'react';
import DataTable from '../components/DataTable.jsx';
import CoverageRadar from '../components/CoverageRadar.jsx';

// Act 6 — the evidence: what each tool is built to check.
export default function EvidenceSection() {
  return (
    <section id="evidence" className="act" data-act="evidence">
      <div className="wrap">
        <span className="eyebrow">
          <span className="eyebrow__num">07 — THE EVIDENCE</span>
        </span>

        <h2 className="section-title">The only tool that covers all six.</h2>
        <p className="section-lede">
          What each tool is built to check. Benchmark results for ARIA are not
          published yet.
        </p>

        <div className="evidence__grid">
          <div className="evidence__table panel">
            <DataTable />
          </div>
          <div className="evidence__radar panel">
            <CoverageRadar />
          </div>
        </div>
      </div>
    </section>
  );
}
