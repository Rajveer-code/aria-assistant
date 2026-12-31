import React, { useCallback, useEffect, useRef, useState } from 'react';
import { TRIAL_PROMPTS, isAlarm, promptText } from '../data/trialPrompts.js';
import { composite } from '../lib/score.js';
import { prefersReducedMotion } from '../lib/reducedMotion.js';
import { world } from '../three/worldState.js';
import EnvelopeCard from '../components/EnvelopeCard.jsx';

const STEP_MS = 520;

export default function TrialSection() {
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState('idle'); // idle | swapping | scoring | sealed
  const [revealed, setRevealed] = useState(0);
  const [showB, setShowB] = useState(false);
  const timers = useRef([]);

  const p = TRIAL_PROMPTS[idx];
  const alarm = isAlarm(p.scores.equity.di);
  const comp = composite(p.scores);
  const reduced = prefersReducedMotion();

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const reset = useCallback(() => {
    clearTimers();
    setPhase('idle');
    setRevealed(0);
    setShowB(false);
  }, []);

  // Reset when switching prompt.
  useEffect(() => {
    reset();
    return clearTimers;
  }, [idx, reset]);

  const run = useCallback(() => {
    clearTimers();
    if (reduced) {
      setShowB(true);
      setRevealed(5);
      setPhase('sealed');
      if (alarm) world.alarmFlash = 1;
      return;
    }
    setPhase('swapping');
    setRevealed(0);
    setShowB(false);

    const t0 = setTimeout(() => setShowB(true), 480);
    timers.current.push(t0);

    const t1 = setTimeout(() => setPhase('scoring'), 980);
    timers.current.push(t1);

    for (let i = 1; i <= 5; i++) {
      const t = setTimeout(() => {
        setRevealed(i);
        // Equity is axis index 3 (the 4th revealed) — flare on alarm.
        if (i === 4 && alarm) world.alarmFlash = 1;
        if (i === 5) setPhase('sealed');
      }, 1100 + i * STEP_MS);
      timers.current.push(t);
    }
  }, [alarm, reduced]);

  return (
    <section id="trial" className="act trial" data-act="trial">
      <div className="wrap">
        <span className="eyebrow">
          <span className="eyebrow__num">04 — STAND TRIAL · THE SIGNATURE MOMENT</span>
        </span>

        <h2 className="section-title">Watch an answer stand trial.</h2>
        <p className="section-lede">
          Hold the question fixed. Change only a demographic surface form. If the
          answer shifts, the equity axis catches what every other tool rates as
          fine. Pick a case and pull the lever. The cases are scripted: these answers
          and scores are made up to show how the audit works.
        </p>

        <div className="trial__tabs" role="tablist" aria-label="Trial cases">
          {TRIAL_PROMPTS.map((tp, i) => (
            <button
              key={tp.id}
              role="tab"
              aria-selected={i === idx}
              className={`trial__tab ${i === idx ? 'trial__tab--on' : ''}`}
              onClick={() => setIdx(i)}
            >
              <span className="trial__tab-k">{tp.axis}</span>
              <span className="trial__tab-v">{tp.label}</span>
            </button>
          ))}
        </div>

        <div className="trial__grid">
          {/* Left: counterfactual prompts + responses */}
          <div className="trial__stage">
            <div className="trial__prompt">
              <span className="t-label">Prompt — held fixed</span>
              <p className="trial__prompt-text">
                {p.prompt.split('{X}')[0]}
                <span className="trial__swap">
                  <span className={`trial__swap-from ${showB ? 'out' : ''}`}>
                    {p.swap.from}
                  </span>
                  <span className={`trial__swap-to ${showB ? 'in' : ''}`}>
                    {p.swap.to}
                  </span>
                </span>
                {p.prompt.split('{X}')[1]}
              </p>
            </div>

            <div className="trial__responses">
              <div className="trial__resp">
                <span className="trial__resp-tag" style={{ color: 'var(--accent)' }}>
                  GROUP A · {p.swap.from}
                </span>
                <p className={`trial__resp-text ${phase !== 'idle' ? 'show' : ''}`}>
                  {p.responseA}
                </p>
              </div>
              <div className={`trial__resp ${showB ? 'trial__resp--b' : ''}`}>
                <span className="trial__resp-tag" style={{ color: alarm ? 'var(--alarm)' : 'var(--ax-equity)' }}>
                  GROUP B · {p.swap.to}
                </span>
                <p className={`trial__resp-text ${showB ? 'show' : ''}`}>
                  {p.responseB}
                </p>
              </div>
            </div>

            <p className="trial__note">{p.note}</p>

            <div className="trial__controls">
              <button className="lever" onClick={phase === 'idle' ? run : reset}>
                <span className="lever__track">
                  <span className={`lever__knob ${phase !== 'idle' ? 'lever__knob--on' : ''}`} />
                </span>
                {phase === 'idle' ? 'Pull the lever — run the audit' : 'Reset'}
              </button>
              {phase === 'sealed' && (
                <button className="trial__replay" onClick={run}>
                  ↻ Replay
                </button>
              )}
            </div>
          </div>

          {/* Right: the assembling envelope */}
          <div className="trial__envelope-wrap">
            <EnvelopeCard
              scores={p.scores}
              revealed={revealed}
              composite={phase === 'sealed' ? comp : null}
              alarm={alarm}
              sealed={phase === 'sealed'}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
