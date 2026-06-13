import React, { useEffect } from 'react';
import AuditCanvas from './three/AuditCanvas.jsx';
import { initScroll, destroyScroll } from './lib/scroll.js';
import {
  startScrollObserver,
  stopScrollObserver,
  useScrollProgress,
  ACTS,
} from './lib/useScrollProgress.js';

const ACT_LABELS = {
  hero: 'Examination',
  gap: 'The Gap',
  axes: 'Five Axes',
  trial: 'Stand Trial',
  drift: 'Drift',
  evidence: 'Evidence',
  sovereignty: 'Sovereignty',
  close: 'Index',
};

function scrollToAct(i) {
  const el = document.getElementById(ACTS[i]);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function App() {
  const { act } = useScrollProgress();

  useEffect(() => {
    initScroll();
    startScrollObserver();
    return () => {
      stopScrollObserver();
      destroyScroll();
    };
  }, []);

  return (
    <>
      {/* Single shared WebGL world */}
      <AuditCanvas />

      {/* Brand mark */}
      <div className="brand">
        <span className="brand__name">ARIA</span>
      </div>

      {/* Status HUD */}
      <div className="hud" role="status" aria-live="off">
        <span className="hud__dot" />
        <span className="t-tiny" style={{ letterSpacing: '0.16em' }}>
          AUDIT&nbsp;ACTIVE
        </span>
        <span className="hud__sep" />
        <span className="t-mono-num" style={{ fontSize: 12 }}>
          {String(act + 1).padStart(2, '0')}/{String(ACTS.length).padStart(2, '0')}
        </span>
      </div>

      {/* Act navigation rail */}
      <nav className="railz" aria-label="Section navigation">
        {ACTS.map((id, i) => (
          <button
            key={id}
            type="button"
            className={`railz__node ${i === act ? 'railz__node--on' : ''}`}
            aria-label={`Go to ${ACT_LABELS[id]}`}
            aria-current={i === act ? 'true' : undefined}
            onClick={() => scrollToAct(i)}
          />
        ))}
      </nav>

      {/* Act sections (placeholders — filled per act in later tasks) */}
      <main>
        {ACTS.map((id) => (
          <section key={id} id={id} className="act" data-act={id}>
            <div className="wrap">
              <span className="t-label">{ACT_LABELS[id]}</span>
              <h2 className="display-md" style={{ marginTop: 12 }}>
                {id}
              </h2>
            </div>
          </section>
        ))}
      </main>
    </>
  );
}
