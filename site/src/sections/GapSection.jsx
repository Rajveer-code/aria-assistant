import React from 'react';

// Act 2 — the audit–runtime gap.
export default function GapSection() {
  return (
    <section id="gap" className="act" data-act="gap">
      <div className="wrap">
        <span className="eyebrow">
          <span className="eyebrow__num">02 — THE AUDIT–RUNTIME GAP</span>
        </span>

        <h2 className="section-title">
          Every audit tool lives on one side of a wall.
        </h2>
        <p className="section-lede">
          Offline benchmarks are statistically rigorous but blind to the running
          system. Inline guardrails are real-time but measure harm, not disparity.
          Between them sits a gap no tool was built to cross.
        </p>

        <div className="gap__cols">
          <div className="gap__side">
            <h3>Offline benchmarks</h3>
            <div className="gap__tools">
              <span className="gap__chip">HELM</span>
              <span className="gap__chip">BBQ</span>
              <span className="gap__chip">BOLD</span>
              <span className="gap__chip">WinoBias</span>
            </div>
            <p className="gap__limit">
              Rigorous on frozen datasets — but disconnected from inference. They
              cannot see distributional shift in a live deployment.
            </p>
          </div>

          <div className="gap__center" aria-hidden="true">
            <span className="gap__divider" />
            <span className="gap__bridge">ARIA bridges</span>
            <span className="gap__divider" />
          </div>

          <div className="gap__side">
            <h3>Inline guardrails</h3>
            <div className="gap__tools">
              <span className="gap__chip">Granite Guardian</span>
              <span className="gap__chip">LlamaGuard</span>
              <span className="gap__chip">NeMo</span>
            </div>
            <p className="gap__limit">
              Real-time and production-ready — but they flag policy violations.
              None measure calibration, consistency, or demographic equity.
            </p>
          </div>
        </div>

        <p className="gap__verdict">
          ARIA runs statistical fairness metrics <span className="accent">inline,
          on every response</span> — group-conditional ECE, counterfactual
          disparate impact, semantic-entropy consistency, attribution stability,
          and streaming drift.
        </p>
      </div>
    </section>
  );
}
