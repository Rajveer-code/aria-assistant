import React, { useEffect } from 'react';
import DeferredCanvas from './components/DeferredCanvas.jsx';
import { initScroll, destroyScroll } from './lib/scroll.js';
import {
  startScrollObserver,
  stopScrollObserver,
  useScrollProgress,
  ACTS,
} from './lib/useScrollProgress.js';

import HeroSection from './sections/HeroSection.jsx';
import GapSection from './sections/GapSection.jsx';
import AxesSection from './sections/AxesSection.jsx';
import TrialSection from './sections/TrialSection.jsx';
import MeaningSection from './sections/MeaningSection.jsx';
import DriftSection from './sections/DriftSection.jsx';
import EvidenceSection from './sections/EvidenceSection.jsx';
import SovereigntySection from './sections/SovereigntySection.jsx';
import CloseSection from './sections/CloseSection.jsx';

const ACT_LABELS = {
  hero: 'Examination',
  gap: 'The Gap',
  axes: 'Five Axes',
  trial: 'Stand Trial',
  meaning: 'Ask Three Ways',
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
      <DeferredCanvas />

      <div className="brand">
        <span className="brand__name">ARIA</span>
      </div>

      <div className="hud" role="status" aria-live="off">
        <span className="hud__dot" />
        <span className="hud__label t-tiny" style={{ letterSpacing: '0.16em' }}>
          AUDIT&nbsp;ACTIVE
        </span>
        <span className="hud__sep hud__label" />
        <span className="t-mono-num" style={{ fontSize: 12 }}>
          {String(act + 1).padStart(2, '0')}/{String(ACTS.length).padStart(2, '0')}
        </span>
      </div>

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

      <main>
        <HeroSection />
        <GapSection />
        <AxesSection />
        <TrialSection />
        <MeaningSection />
        <DriftSection />
        <EvidenceSection />
        <SovereigntySection />
        <CloseSection />
      </main>
    </>
  );
}
