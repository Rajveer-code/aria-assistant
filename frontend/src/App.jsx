import React from 'react';
import MindCanvas, { webglAvailable } from './mind/MindCanvas.jsx';
import CanvasErrorBoundary from './mind/CanvasErrorBoundary.jsx';
import { StaticCore } from './mind/logo.jsx';
import { prefersReducedMotion } from './mind/reducedMotion.js';
import Hud from './shell/Hud.jsx';
import Dialogue from './shell/Dialogue.jsx';
import CapabilityDock from './shell/CapabilityDock.jsx';
import CommandPalette from './shell/CommandPalette.jsx';
import ConsciencePanel from './shell/panels/ConsciencePanel.jsx';
import PapersPanel from './shell/panels/PapersPanel.jsx';
import MemoryPanel from './shell/panels/MemoryPanel.jsx';
import KnowledgePanel from './shell/panels/KnowledgePanel.jsx';
import EmailPanel from './shell/panels/EmailPanel.jsx';
import CalendarPanel from './shell/panels/CalendarPanel.jsx';
import GitHubPanel from './shell/panels/GitHubPanel.jsx';
import VisionPanel from './shell/panels/VisionPanel.jsx';
import FlashcardsPanel from './shell/panels/FlashcardsPanel.jsx';
import UtilitiesPanel from './shell/panels/UtilitiesPanel.jsx';
import EvalPanel from './shell/panels/EvalPanel.jsx';
import SettingsPanel from './shell/panels/SettingsPanel.jsx';
import { useCognition } from './mind/useCognition.js';
import { useVoiceInteraction } from './components/Assistant.jsx';
import { useNotifications } from './hooks/useNotifications.js';
import { setPhase, PHASES, cognition, setRetrieval, setVerdict } from './mind/cognitionStore.js';
import './styles/os.css';

const PHASE_ANNOUNCE = {
  [PHASES.AWAKENING]: 'ARIA is awakening.',
  [PHASES.LISTENING]: 'Listening.',
  [PHASES.ACTIVATING]: 'Activating. Gathering knowledge.',
  [PHASES.REASONING]: 'Reasoning.',
  [PHASES.AUDITING]: 'Auditing the response before release.',
  [PHASES.RESOLVED]: 'Answer trusted and released.',
  [PHASES.FLAGGED]: 'The conscience flagged this answer.',
};

export default function App() {
  const { messages, setMessages, phase, sending, health, ask, handleVoiceResult, onWake } = useCognition();
  const voice = useVoiceInteraction(handleVoiceResult);
  // wake events awaken the core (Moment 0); the voice hook handles the mic
  useNotifications({ onWake });

  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [panel, setPanel] = React.useState(null); // 'conscience' | 'papers' | null

  const forceDom = typeof window !== 'undefined' && window.location.search.includes('dom');
  const noCanvas = forceDom || prefersReducedMotion() || !webglAvailable();

  // bridge voice orb state → cognition phase (so the core reacts to mic, too).
  // A wake fires both the awakening (onWake) and the mic (startListening); let the
  // ~1s presence-response play out before listening takes over — don't stomp it.
  React.useEffect(() => {
    if (voice.orbState === 'listening' && cognition.phase !== PHASES.AWAKENING) setPhase(PHASES.LISTENING);
    else if (voice.orbState === 'processing') setPhase(PHASES.REASONING);
  }, [voice.orbState]);

  // the core is the hero when idle; it recedes up once a conversation is present
  React.useEffect(() => { cognition.stageTarget = messages.length > 0 ? 1 : 0; }, [messages.length]);

  // Dev/capture hook: lets a headless harness drive the signature moments
  // deterministically (e.g. trigger the awakening without a hardware clap).
  React.useEffect(() => {
    window.__aria = { wake: onWake, ask, summon: setPanel, palette: setPaletteOpen };
    window.__ARIA_RETR = () => cognition.retrieval.length;
    window.__ARIA_COG = cognition;
    // Visual smoke test for the retrieval renderer (same store path real
    // `onSources` uses) — no backend, for capture/verification only.
    window.__aria.demoRetrieval = () => {
      setRetrieval([
        { source: 'Attention-Is-All-You-Need.pdf', page: 4, score: 0.92, text: 'Multi-head attention allows the model to jointly attend to information from different representation subspaces.' },
        { source: 'Attention-Is-All-You-Need.pdf', page: 3, score: 0.71, text: 'Scaled dot-product attention computes compatibility via dot products.' },
        { source: 'BGE-M3.pdf', page: 2, score: 0.55, text: 'Hybrid dense and sparse retrieval fused by reciprocal rank fusion.' },
        { source: 'BGE-M3.pdf', page: 7, score: 0.38, text: 'Self-knowledge distillation across retrieval modes.' },
        { source: 'Attention-Is-All-You-Need.pdf', page: 5, score: 0.22, text: 'Position-wise feed-forward networks.' },
      ]);
      cognition.activeTool = 'rag_search';
      cognition.toolPulse = 1;
      setPhase(PHASES.REASONING);
    };
    // Drive a core state (verdict + phase) for capture/verification — no backend.
    window.__aria.demoState = (phase, flagged) => {
      setVerdict({ scores: [75, flagged ? 30 : 91, 82, -1, -1], flaggedAxis: flagged ? 1 : -1, composite: flagged ? 58 : 86 });
      setPhase(phase);
    };
    // Inject a full conversation turn (no backend) to verify the narrative column.
    window.__aria.demoTurn = (flagged) => {
      window.__aria.demoRetrieval();
      setMessages([
        { id: 'du', role: 'user', text: 'How does multi-head attention work?' },
        { id: 'da', role: 'aria', crystallize: true, flagged: !!flagged,
          text: 'Multi-head attention runs several scaled dot-product attention operations in parallel, each in its own learned subspace, then concatenates and projects the results — letting the model attend to information from different representation subspaces at once.',
          verdict: { scores: [82, flagged ? 30 : 91, 86, -1, -1], flaggedAxis: flagged ? 1 : -1, composite: flagged ? 58 : 88,
            sources: [{ source: 'Attention-Is-All-You-Need.pdf' }, { source: 'BGE-M3.pdf' }] } },
      ]);
      setVerdict({ scores: [82, flagged ? 30 : 91, 86, -1, -1], flaggedAxis: flagged ? 1 : -1, composite: flagged ? 58 : 88 });
      setPhase(flagged ? PHASES.FLAGGED : PHASES.RESOLVED);
    };
    return () => { delete window.__aria; };
  }, [onWake, ask]);

  // ⌘K / Cmd-K opens the palette
  React.useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const voiceProps = {
    state: voice.orbState,
    wakeMode: voice.wakeMode,
    onStart: voice.startListening,
    onStop: voice.stopListening,
    error: voice.orbError,
  };

  return (
    <>
      <div className="os-void" />
      {noCanvas ? <StaticCore /> : (
        <CanvasErrorBoundary fallback={<StaticCore />}>
          <MindCanvas />
        </CanvasErrorBoundary>
      )}

      <div className="shell">
        <Hud phase={phase} health={health} onSummon={() => setPaletteOpen(true)} />
        <CapabilityDock onSummon={setPanel} />
        <Dialogue
          messages={messages}
          phase={phase}
          sending={sending}
          onAsk={ask}
          voice={voiceProps}
        />
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSummonPanel={setPanel}
        onAsk={ask}
      />

      {panel === 'conscience' && <ConsciencePanel onClose={() => setPanel(null)} />}
      {panel === 'papers' && <PapersPanel onClose={() => setPanel(null)} />}
      {panel === 'memory' && <MemoryPanel onClose={() => setPanel(null)} />}
      {panel === 'knowledge' && <KnowledgePanel onClose={() => setPanel(null)} />}
      {panel === 'email' && <EmailPanel onClose={() => setPanel(null)} />}
      {panel === 'calendar' && <CalendarPanel onClose={() => setPanel(null)} />}
      {panel === 'github' && <GitHubPanel onClose={() => setPanel(null)} />}
      {panel === 'vision' && <VisionPanel onClose={() => setPanel(null)} />}
      {panel === 'flashcards' && <FlashcardsPanel onClose={() => setPanel(null)} />}
      {panel === 'utilities' && <UtilitiesPanel onClose={() => setPanel(null)} />}
      {panel === 'eval' && <EvalPanel onClose={() => setPanel(null)} />}
      {panel === 'settings' && <SettingsPanel onClose={() => setPanel(null)} />}

      <div className="sr-only" aria-live="polite" role="status">
        {PHASE_ANNOUNCE[phase] || ''}
      </div>
    </>
  );
}
