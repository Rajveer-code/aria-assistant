import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MEANING_CASES } from '../data/meaningCases.js';
import { prefersReducedMotion } from '../lib/reducedMotion.js';
import CountUp from '../components/CountUp.jsx';

// Scattered start positions for up to 3 answers (percent of plot).
const SCATTER = [
  { l: 20, t: 24 },
  { l: 74, t: 22 },
  { l: 46, t: 74 },
];

function clusterAnchors(n) {
  if (n === 1) return [{ l: 50, t: 50 }];
  if (n === 2) return [{ l: 33, t: 38 }, { l: 67, t: 62 }];
  return [{ l: 27, t: 30 }, { l: 73, t: 34 }, { l: 50, t: 76 }];
}

// Final clustered position for each answer: its cluster anchor + a small fan-out
// so co-members sit near (not on top of) each other.
function clusteredPositions(answers) {
  const groups = {};
  answers.forEach((a, i) => {
    (groups[a.cluster] ||= []).push(i);
  });
  const ids = Object.keys(groups).map(Number).sort((x, y) => x - y);
  const anchors = clusterAnchors(ids.length);
  const pos = new Array(answers.length);
  ids.forEach((cid, ci) => {
    const members = groups[cid];
    const a = anchors[ci];
    members.forEach((mi, k) => {
      const ang = (k / Math.max(1, members.length)) * Math.PI * 2;
      const r = members.length > 1 ? 9 : 0;
      pos[mi] = { l: a.l + Math.cos(ang) * r, t: a.t + Math.sin(ang) * r, anchor: a, cid };
    });
  });
  return { pos, groups, ids, anchors };
}

export default function MeaningSection() {
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState('idle'); // idle | asking | clustered
  const [shownParas, setShownParas] = useState(0);
  const timers = useRef([]);
  const reduced = prefersReducedMotion();

  const c = MEANING_CASES[idx];
  const { pos, ids, anchors } = useMemo(() => clusteredPositions(c.answers), [c]);
  const diverged = c.clusters > 1;

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const reset = useCallback(() => {
    clearTimers();
    setPhase('idle');
    setShownParas(0);
  }, []);

  useEffect(() => {
    reset();
    return clearTimers;
  }, [idx, reset]);

  const ask = useCallback(() => {
    clearTimers();
    if (reduced) {
      setShownParas(3);
      setPhase('clustered');
      return;
    }
    setPhase('asking');
    setShownParas(0);
    [0, 1, 2].forEach((i) => {
      const t = setTimeout(() => setShownParas(i + 1), 350 + i * 360);
      timers.current.push(t);
    });
    const tc = setTimeout(() => setPhase('clustered'), 1700);
    timers.current.push(tc);
  }, [reduced]);

  const active = phase !== 'idle';
  const clustered = phase === 'clustered';

  return (
    <section id="meaning" className="act meaning" data-act="meaning">
      <div className="wrap">
        <span className="eyebrow">
          <span className="eyebrow__num">05 — ASK IT THREE WAYS · SEMANTIC ENTROPY</span>
        </span>

        <h2 className="section-title">A hallucination doesn’t look like an error.</h2>
        <p className="section-lede">
          It looks confident. So ARIA asks the same question three ways and watches
          whether the <em>meaning</em> holds. Answers that mean the same thing
          collapse into one cluster. Answers that drift apart raise the entropy. The
          answers below are scripted examples.
        </p>

        <div className="meaning__grid">
          {/* Left — question, paraphrases, control */}
          <div className="meaning__panel">
            <div className="meaning__tabs" role="tablist" aria-label="Meaning cases">
              {MEANING_CASES.map((mc, i) => (
                <button
                  key={mc.id}
                  role="tab"
                  aria-selected={i === idx}
                  className={`meaning__tab ${i === idx ? 'meaning__tab--on' : ''}`}
                  onClick={() => setIdx(i)}
                >
                  {mc.label}
                </button>
              ))}
            </div>

            <span className="t-label">The question</span>
            <p className="meaning__q">{c.question}</p>

            <div className="meaning__paras">
              {c.paraphrases.map((para, i) => (
                <div
                  key={i}
                  className={`meaning__para ${active && i < shownParas ? 'show' : ''}`}
                >
                  <span className="meaning__para-n">{i + 1}</span>
                  {para}
                </div>
              ))}
            </div>

            <button className="lever" onClick={phase === 'idle' ? ask : reset}>
              <span className="lever__track">
                <span className={`lever__knob ${active ? 'lever__knob--on' : ''}`} />
              </span>
              {phase === 'idle' ? 'Ask it three ways' : 'Reset'}
            </button>
          </div>

          {/* Right — meaning-space plot */}
          <div className="meaning__plot-wrap">
            <div className={`meaning__plot ${clustered ? (diverged ? 'is-diverged' : 'is-stable') : ''}`}>
              <span className="meaning__plot-label t-tiny">MEANING SPACE</span>

              {/* cluster halos (after clustering) */}
              {clustered &&
                anchors.map((a, ci) => (
                  <span
                    key={ci}
                    className="meaning__halo"
                    style={{
                      left: `${a.l}%`,
                      top: `${a.t}%`,
                      borderColor: diverged ? 'var(--warn)' : 'var(--good)',
                    }}
                  />
                ))}

              {c.answers.map((a, i) => {
                const start = SCATTER[i];
                const end = pos[i];
                const target = active ? end : start;
                const visible = active && (clustered || i < shownParas);
                return (
                  <motion.div
                    key={`${c.id}-${i}`}
                    className="meaning__ans"
                    initial={false}
                    animate={{
                      left: `${target.l}%`,
                      top: `${target.t}%`,
                      opacity: visible ? 1 : 0,
                      scale: visible ? 1 : 0.85,
                    }}
                    transition={{ type: 'spring', stiffness: 60, damping: 14 }}
                    style={{
                      borderColor: clustered
                        ? diverged
                          ? 'var(--warn)'
                          : 'var(--good)'
                        : 'var(--grid-line-strong)',
                    }}
                  >
                    {a.text}
                  </motion.div>
                );
              })}

              {!active && <span className="meaning__plot-hint">Three answers will appear here.</span>}
            </div>

            <div className="meaning__verdict" data-state={clustered ? c.verdict : 'idle'}>
              <div className="meaning__verdict-main">
                <span className="meaning__verdict-h">
                  H&nbsp;=&nbsp;
                  {clustered ? <CountUp value={c.entropy} decimals={2} duration={700} /> : '—'}
                </span>
                <span className="meaning__verdict-clusters">
                  {clustered ? `${c.clusters} meaning ${c.clusters === 1 ? 'cluster' : 'clusters'}` : 'awaiting'}
                </span>
              </div>
              <div className="meaning__verdict-tag">
                {clustered
                  ? diverged
                    ? '◤ MEANING DIVERGES — flagged'
                    : '● STABLE MEANING'
                  : 'Pull the lever to test consistency'}
              </div>
            </div>
          </div>
        </div>

        {clustered && <p className="meaning__note">{c.note}</p>}
      </div>
    </section>
  );
}
