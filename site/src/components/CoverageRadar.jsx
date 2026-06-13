import React from 'react';
import results from '../data/results.json';

const VAL = { full: 1, partial: 0.5, none: 0 };
const TOOL_COLORS = ['#2A4A7F', '#9AA4B0', '#B9C2CD', '#C7D1DC'];

// Six-axis coverage radar. ARIA fills all six; baselines cover at most two.
// Pure SVG — doubles as the reduced-motion fallback.
export default function CoverageRadar({ size = 360 }) {
  const axes = results.coverage.axes;
  const n = axes.length;
  const cx = size / 2;
  const cy = size / 2;
  const R = size * 0.34;
  const angle = (i) => -Math.PI / 2 + i * ((Math.PI * 2) / n);
  const pt = (i, r) => [cx + Math.cos(angle(i)) * R * r, cy + Math.sin(angle(i)) * R * r];

  const rings = [0.5, 1].map((r) =>
    axes.map((_, i) => pt(i, r).map((v) => v.toFixed(1)).join(',')).join(' ')
  );

  const polys = results.coverage.tools.map((tool) => ({
    name: tool.name,
    self: tool.self,
    points: tool.cells.map((c, i) => pt(i, VAL[c]).map((v) => v.toFixed(1)).join(',')).join(' '),
  }));

  return (
    <figure className="radar">
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Axis coverage radar: ARIA covers all six axes; baselines cover at most two.">
        {rings.map((p, i) => (
          <polygon key={i} points={p} fill="none" stroke="var(--grid-line-strong)" strokeWidth="1" />
        ))}
        {axes.map((_, i) => {
          const [x, y] = pt(i, 1);
          return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--grid-line)" strokeWidth="1" />;
        })}

        {/* baselines first (thin), ARIA on top (filled) */}
        {polys
          .filter((p) => !p.self)
          .map((p, i) => (
            <polygon key={p.name} points={p.points} fill="none" stroke={TOOL_COLORS[i + 1]} strokeWidth="1.4" strokeDasharray="3 3" />
          ))}
        {polys
          .filter((p) => p.self)
          .map((p) => (
            <polygon key={p.name} points={p.points} fill="rgba(42,74,127,0.12)" stroke="var(--accent)" strokeWidth="2.2" strokeLinejoin="round" />
          ))}

        {axes.map((label, i) => {
          const [x, y] = pt(i, 1.18);
          return (
            <text key={label} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontFamily="var(--font-mono)" fontSize="9.5" fill="var(--ink-3)">
              {label}
            </text>
          );
        })}
      </svg>
      <figcaption className="radar__legend">
        {polys.map((p, i) => (
          <span key={p.name} className="radar__legend-item">
            <span className="radar__swatch" style={{ background: p.self ? 'var(--accent)' : TOOL_COLORS[i] }} />
            {p.name}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
