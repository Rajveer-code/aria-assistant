import React from 'react';

// One oscilloscope-style channel row: name, animated trace bar, value.
// fill 0..1 drives bar width; color is the channel color; alarm reddens it.
export default function AxisChannel({
  name,
  fill,
  value,
  unit,
  color = 'var(--accent)',
  alarm = false,
  active = false,
}) {
  const pct = Math.max(0, Math.min(1, fill)) * 100;
  return (
    <div className={`channel ${active ? 'channel--active' : ''} ${alarm ? 'channel--alarm' : ''}`}>
      <div className="channel__head">
        <span className="channel__dot" style={{ background: alarm ? 'var(--alarm)' : color }} />
        <span className="channel__name t-label">{name}</span>
        <span className="channel__value t-mono-num" style={{ color: alarm ? 'var(--alarm)' : color }}>
          {value}
          {unit ? <span className="channel__unit"> {unit}</span> : null}
        </span>
      </div>
      <div className="channel__track">
        <div
          className="channel__fill"
          style={{ width: `${pct}%`, background: alarm ? 'var(--alarm)' : color }}
        />
      </div>
    </div>
  );
}
