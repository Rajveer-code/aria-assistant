import React from 'react';

// A registration/crosshair mark used to frame instrument panels.
// size in px. Decorative.
export default function Crosshair({ size = 14, color = 'var(--grid-tick)', className = '' }) {
  const c = size / 2;
  return (
    <svg
      className={`crosshair ${className}`}
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      focusable="false"
    >
      <line x1={c} y1={0} x2={c} y2={size} stroke={color} strokeWidth="1" />
      <line x1={0} y1={c} x2={size} y2={c} stroke={color} strokeWidth="1" />
    </svg>
  );
}
