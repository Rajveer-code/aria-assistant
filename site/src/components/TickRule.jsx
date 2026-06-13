import React from 'react';

// A measuring-ruler strip: evenly spaced ticks with taller major marks.
// orientation 'h' (default) or 'v'. Decorative — hidden from a11y tree.
export default function TickRule({ count = 40, major = 5, orientation = 'h', className = '' }) {
  const ticks = Array.from({ length: count + 1 });
  const isH = orientation === 'h';
  return (
    <svg
      className={`tickrule tickrule--${orientation} ${className}`}
      viewBox={isH ? `0 0 ${count} 10` : `0 0 10 ${count}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      {ticks.map((_, i) => {
        const isMajor = i % major === 0;
        const len = isMajor ? 10 : 5;
        return isH ? (
          <line
            key={i}
            x1={i}
            y1={0}
            x2={i}
            y2={len}
            stroke="var(--grid-tick)"
            strokeWidth="0.5"
          />
        ) : (
          <line
            key={i}
            x1={0}
            y1={i}
            x2={len}
            y2={i}
            stroke="var(--grid-tick)"
            strokeWidth="0.5"
          />
        );
      })}
    </svg>
  );
}
