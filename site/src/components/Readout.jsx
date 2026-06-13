import React from 'react';

// A single instrument readout: small label over a mono value + unit.
// Optional accent color (for axis channels) and status (good | alarm | neutral).
export default function Readout({
  label,
  value,
  unit,
  color,
  status = 'neutral',
  align = 'left',
  className = '',
}) {
  return (
    <div className={`readout readout--${status} ${className}`} style={{ textAlign: align }}>
      <span className="readout__label t-tiny">{label}</span>
      <span className="readout__value t-mono-num" style={color ? { color } : undefined}>
        {value}
        {unit ? <span className="readout__unit"> {unit}</span> : null}
      </span>
    </div>
  );
}
