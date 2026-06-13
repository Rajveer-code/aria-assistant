import React from 'react';
import { AXES } from '../data/axes.js';

// Act 1 — the positioning statement + a live axis ticker.
export default function HeroSection() {
  return (
    <section id="hero" className="act hero" data-act="hero">
      <div className="wrap hero__inner">
        <span className="eyebrow">
          <span className="eyebrow__num">01 — EXAMINATION</span>
        </span>

        <h1>
          Most AI shows you how smart it is.
          <br />
          ARIA shows you how it <span className="accent">checks itself.</span>
        </h1>

        <p className="lede hero__lede">
          ARIA is the first runtime five-axis fairness audit for locally-deployed
          language models. Every answer is put on trial — scored across five axes
          in under 1.2 seconds — <em>before it ever reaches you.</em>
        </p>

        <div className="hero__ticker" role="list" aria-label="Live audit axes">
          {AXES.map((a) => (
            <div className="hero__ticker-cell" role="listitem" key={a.id}>
              <span className="dotline">
                <span className="dot" style={{ background: a.color }} />
                <span className="hero__ticker-name">{a.name}</span>
              </span>
              <span className="hero__ticker-val" style={{ color: a.color }}>
                {a.display}
                <span className="hero__ticker-unit"> {a.unit}</span>
              </span>
            </div>
          ))}
        </div>

        <span className="scrollcue">
          <span className="scrollcue__line" />
          Scroll to descend into the audit
        </span>
      </div>
    </section>
  );
}
