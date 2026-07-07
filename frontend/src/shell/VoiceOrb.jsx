import React from 'react';

// Compact voice control living inside the prompt bar. The big reaction lives in
// the core itself (Moment 0); this is just the tap/state affordance.
export default function VoiceOrb({ state = 'idle', wakeMode = 'ws', onStart, onStop, error }) {
  const label = {
    idle: wakeMode === 'tap' ? 'Tap to speak' : 'Wake armed · "Hey ARIA"',
    listening: 'Listening',
    processing: 'Thinking',
    speaking: 'Speaking',
  }[state];

  const onClick = () => {
    if (state === 'idle') onStart?.();
    else if (state === 'listening') onStop?.();
  };

  const Glyph = state === 'listening' || state === 'speaking'
    ? <span style={{ fontSize: 14 }}>◉</span>
    : state === 'processing'
      ? <span style={{ fontSize: 14 }}>∿</span>
      : <span style={{ fontSize: 15 }}>🎙</span>;

  return (
    <button
      type="button"
      className={`orb ${state}`}
      onClick={onClick}
      title={error || label}
      aria-label={`Voice: ${label}`}
    >
      {(state === 'listening' || state === 'speaking') && <span className="ripple" />}
      {Glyph}
    </button>
  );
}
