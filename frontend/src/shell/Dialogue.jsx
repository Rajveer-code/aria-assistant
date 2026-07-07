import React from 'react';
import { RenderText } from '../components/Assistant.jsx';
import { AXES, PHASES } from '../mind/cognitionStore.js';
import VoiceOrb from './VoiceOrb.jsx';

// The conversation, lower-center. Answers are HELD through reasoning and
// crystallize only after the conscience verdict (Moment 4). The verdict travels
// with the answer — every answer is accountable.
function Verdict({ verdict }) {
  if (!verdict) return null;
  const { scores, composite, flaggedAxis, sources } = verdict;
  return (
    <div className="verdict">
      <span className="composite">trust <b>{composite}</b></span>
      {AXES.map((a, i) => (
        <span key={a.key} className={`chip ${i === flaggedAxis ? 'flag' : ''} ${scores[i] < 0 ? 'unmeasured' : ''}`}>
          {a.short} <b>{scores[i] < 0 ? '—' : scores[i]}</b>
        </span>
      ))}
      {sources && sources.length > 0 && (
        <span className="chip" title={sources.map((s) => s.source).join(', ')}>
          {sources.length} source{sources.length > 1 ? 's' : ''}
        </span>
      )}
    </div>
  );
}

// While an answer is held, the turn shows the live cognitive step — so the
// column reads as one continuous narrative: Question → Thinking → Audit → Answer.
const STEP_LABEL = {
  [PHASES.ACTIVATING]: 'Gathering knowledge',
  [PHASES.REASONING]: 'Reasoning',
  [PHASES.AUDITING]: 'Consulting the conscience',
  [PHASES.FLAGGED]: 'Holding — the conscience objected',
  [PHASES.RESOLVED]: 'Releasing',
};

function Turn({ m, phase }) {
  if (m.role === 'user') {
    return (
      <div className="turn user">
        <span className="who">You</span>
        <div className="body">{m.text}</div>
      </div>
    );
  }
  return (
    <div className={`turn aria ${m.flagged ? 'flagged' : ''}`}>
      <span className="who">ARIA</span>
      {m.held ? (
        <div className="thinking">
          <span className="thinking-step">{STEP_LABEL[phase] || 'Thinking'}</span>
          <span className="thinking-dots"><span /><span /><span /></span>
        </div>
      ) : (
        <div className={`body ${m.crystallize ? 'crystallize' : ''}`} style={m.error ? { color: 'var(--alarm)' } : undefined}>
          <RenderText text={m.text} />
        </div>
      )}
      {!m.held && <Verdict verdict={m.verdict} />}
    </div>
  );
}

export default function Dialogue({ messages, phase, sending, onAsk, voice }) {
  const [input, setInput] = React.useState('');
  const streamRef = React.useRef(null);
  const taRef = React.useRef(null);

  React.useEffect(() => {
    if (streamRef.current) streamRef.current.scrollTop = streamRef.current.scrollHeight;
  }, [messages]);

  const submit = () => {
    const t = input.trim();
    if (!t || sending) return;
    setInput('');
    onAsk(t);
  };

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); }
  };

  const placeholder = phase === PHASES.LISTENING
    ? 'Listening…'
    : sending ? 'The mind is working…' : 'Ask ARIA anything';

  return (
    <div className="dialogue">
      <div className="narrative" ref={streamRef}>
        {messages.map((m) => <Turn key={m.id} m={m} phase={phase} />)}
      </div>

      <div className="prompt-bar">
        <VoiceOrb {...voice} />
        <textarea
          ref={taRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKey}
          placeholder={placeholder}
          rows={1}
          aria-label="Ask ARIA"
          disabled={sending}
        />
        <span className="prompt-hint">↵</span>
        <button className="btn btn-accent btn-icon" onClick={submit} disabled={sending || !input.trim()} aria-label="Send">
          {sending ? '…' : '↑'}
        </button>
      </div>
    </div>
  );
}
