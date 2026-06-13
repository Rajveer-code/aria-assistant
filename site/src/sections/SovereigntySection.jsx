import React from 'react';

// Act 7 — sovereignty / trust narrative.
export default function SovereigntySection() {
  return (
    <section id="sovereignty" className="act" data-act="sovereignty">
      <div className="wrap">
        <span className="eyebrow">
          <span className="eyebrow__num">07 — SOVEREIGNTY</span>
        </span>

        <h2 className="sov__lead">Your questions never leave your machine.</h2>
        <p className="section-lede">
          No API keys. No telemetry. No prompts shipped to a server you don’t
          control. The model, the retrieval, and the entire audit run on your own
          hardware — the trust story and the privacy story are the same story.
        </p>

        <div className="sov__row">
          <div className="sov__stat panel">
            <div className="v">&lt; 1.2 s</div>
            <div className="k">audit overhead per response</div>
          </div>
          <div className="sov__stat panel">
            <div className="v">8 GB</div>
            <div className="k">single consumer GPU — RTX 4060</div>
          </div>
          <div className="sov__stat panel">
            <div className="v">0</div>
            <div className="k">cloud calls · fully local</div>
          </div>
        </div>
      </div>
    </section>
  );
}
