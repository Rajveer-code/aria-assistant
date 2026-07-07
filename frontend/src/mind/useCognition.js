import React from 'react';
import { sendQueryStream } from '../api.js';
import { getHealth, getRecentAudits, getEmails, getEvents } from '../api.js';
import { getMemory, githubList } from '../aria_api.js';
import { envelopeToScores } from './audit.js';
import {
  cognition, PHASES, setPhase, setHealth, setRetrieval, clearRetrieval,
  setMemory, touchMemory, setVerdict, resetCognition, subscribePhase,
} from './cognitionStore.js';

// Hold timings (ms) — choreograph the truth of the real pipeline.
const SWEEP_MS = 1700;     // conscience sweep before the answer is released
const IDLE_AFTER_MS = 6000; // return to resting breath after a resolved turn

let _seq = 0;

/**
 * The mind's orchestration hook. Bridges real backend events into the cognition
 * store and the conversation. Drives the five moments:
 *   0 awakening (wake) → 1 activation → 2 convergence (retrieval) →
 *   3 conscience → 4 crystallization.
 */
export function useCognition() {
  const [messages, setMessages] = React.useState([]);
  const [phase, setPhaseState] = React.useState(PHASES.IDLE);
  const [sending, setSending] = React.useState(false);
  const [health, setHealthState] = React.useState(null);
  const idleTimer = React.useRef(null);

  // mirror store phase → React (for DOM: HUD chip, dialogue state)
  React.useEffect(() => subscribePhase((p) => setPhaseState(p)), []);

  // seed health + memory; poll health
  React.useEffect(() => {
    let alive = true;
    const pollHealth = () => getHealth().then((h) => {
      if (!alive) return;
      setHealth(h); setHealthState(h);
    }).catch(() => {});
    pollHealth();
    const id = setInterval(pollHealth, 10_000);

    getMemory().then((m) => {
      // /tools/memory returns a dict {key: value}
      const entries = m && typeof m === 'object'
        ? Object.entries(m.memory ?? m).map(([key, value]) => ({ key, value }))
        : [];
      setMemory(entries);
    }).catch(() => {});

    // load the most recent real audit so the core opens with a true last verdict
    getRecentAudits(1).then((res) => {
      const env = res?.envelopes?.[0];
      const v = env && envelopeToScores(env);
      if (v) setVerdict(v);
    }).catch(() => {});

    // probe which real integrations are configured → honest ToolRing state.
    // Local-only tools (rag/arxiv/web/wiki/memory/audit) are always available.
    const avail = {
      rag_search: true, arxiv: true, search: true, memory: true, get_audit_summary: true,
      get_recent_emails: false, get_calendar_events: false, github: false, vision: false,
    };
    Promise.allSettled([
      getEmails(1).then((r) => { avail.get_recent_emails = r?.status !== 'not_configured' && r?.status !== 'offline'; }),
      getEvents('today').then((r) => { avail.get_calendar_events = r?.status !== 'not_configured' && r?.status !== 'offline'; }),
      githubList().then((r) => { avail.github = Array.isArray(r?.repos) ? r.repos.length > 0 : !!r; }).catch(() => { avail.github = false; }),
      getHealth().then((h) => { avail.vision = !!h?.llava; }).catch(() => { avail.vision = false; }),
    ]).finally(() => { cognition.toolAvail = avail; });

    return () => { alive = false; clearInterval(id); };
  }, []);

  const toIdleSoon = React.useCallback(() => {
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => {
      clearRetrieval();
      setPhase(PHASES.IDLE);
    }, IDLE_AFTER_MS);
  }, []);

  // ---- The core pipeline: ask the mind a question (text path) ----
  const ask = React.useCallback(async (text) => {
    const prompt = (text || '').trim();
    if (!prompt || sending) return;
    clearTimeout(idleTimer.current);
    setSending(true);

    const id = ++_seq;
    const userId = `u${id}`;
    const ariaId = `a${id}`;

    // Moment 1 — activation
    resetCognition();
    touchMemory(prompt);
    setPhase(PHASES.ACTIVATING);
    cognition.activeTool = 'rag_search';
    cognition.toolPulse = 1;

    setMessages((prev) => [
      ...prev,
      { id: userId, role: 'user', text: prompt },
      { id: ariaId, role: 'aria', text: '', held: true },
    ]);

    let acc = '';
    let lastSources = [];

    try {
      await sendQueryStream(
        prompt,
        (token) => {
          // Moment 2/3 boundary — first token = reasoning
          if (cognition.phase !== PHASES.REASONING) setPhase(PHASES.REASONING);
          acc += token;
        },
        async (audit) => {
          // Moment 3 — the conscience evaluates (answer still HELD)
          const verdict = audit ? envelopeToScores(audit) : null;
          if (verdict) setVerdict(verdict);
          setPhase(PHASES.AUDITING);

          // wait out the real sweep, then establish trust → crystallize
          await new Promise((r) => setTimeout(r, audit ? SWEEP_MS : 500));

          const flagged = verdict && verdict.flaggedAxis >= 0;
          setPhase(flagged ? PHASES.FLAGGED : PHASES.RESOLVED);

          // Moment 4 — earned materialization
          setMessages((prev) => prev.map((m) =>
            m.id === ariaId
              ? {
                  ...m, held: false, crystallize: true,
                  text: acc || '(no response)',
                  flagged,
                  verdict: verdict
                    ? { ...verdict, sources: lastSources }
                    : null,
                }
              : m,
          ));
          toIdleSoon();
        },
        {
          onSources: (sources) => {
            // Moment 2 — real retrieved chunks converge
            lastSources = sources;
            setRetrieval(sources);
            cognition.toolPulse = 1;
          },
          onTool: ({ tool, phase: tphase }) => {
            cognition.activeTool = tool;
            if (tphase !== 'done') cognition.toolPulse = 1;
          },
        },
      );
    } catch (err) {
      setMessages((prev) => prev.map((m) =>
        m.id === ariaId
          ? { ...m, held: false, text: 'Backend unreachable — start ARIA with `python .\\start.ps1`.', error: true }
          : m,
      ));
      setPhase(PHASES.IDLE);
    } finally {
      setSending(false);
    }
  }, [sending, toIdleSoon]);

  // ---- Voice result (the /voice path returns a finished turn) ----
  const handleVoiceResult = React.useCallback((result) => {
    if (!result) return;
    const id = ++_seq;
    if (result.audit_envelope) {
      const v = envelopeToScores(result.audit_envelope);
      if (v) {
        setVerdict(v);
        setPhase(v.flaggedAxis >= 0 ? PHASES.FLAGGED : PHASES.RESOLVED);
      }
    } else {
      setPhase(PHASES.RESOLVED);
    }
    if (result.transcript || result.response) {
      setMessages((prev) => [
        ...prev,
        ...(result.transcript ? [{ id: `u${id}`, role: 'user', text: result.transcript }] : []),
        {
          id: `a${id}`, role: 'aria', text: result.response || '', crystallize: true,
          flagged: result.audit_envelope ? envelopeToScores(result.audit_envelope).flaggedAxis >= 0 : false,
          verdict: result.audit_envelope ? { ...envelopeToScores(result.audit_envelope), sources: result.sources || [] } : null,
        },
      ]);
    }
    toIdleSoon();
  }, [toIdleSoon]);

  // ---- Moment 0 — the awakening (wake daemon → /ws/wake) ----
  const onWake = React.useCallback(() => {
    clearTimeout(idleTimer.current);
    setPhase(PHASES.AWAKENING);
    setTimeout(() => {
      if (cognition.phase === PHASES.AWAKENING) setPhase(PHASES.LISTENING);
    }, 1000); // let the presence-ripple complete before listening
  }, []);

  return { messages, setMessages, phase, sending, health, ask, handleVoiceResult, onWake };
}
