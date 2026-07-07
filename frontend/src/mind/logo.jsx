import React from 'react';
import { shutterSvgPaths } from './apertureGeo.js';

// The Aperture mark — the live core, frozen near-closed. Same five-bladed
// shutter geometry as the WebGL core, monochrome accent. Static brand == live thing.
export function ApertureMark({ size = 24, open = 0.12, accent = '#7fe8e0' }) {
  const paths = shutterSvgPaths(50, 50, 11, open);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className="aperture-mark">
      <defs>
        <radialGradient id={`apPupil-${size}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#eafffb" />
          <stop offset="55%" stopColor={accent} />
          <stop offset="100%" stopColor="#2bb3ad" stopOpacity="0.15" />
        </radialGradient>
      </defs>
      <g fill="none" stroke={accent} strokeWidth="1.4" strokeOpacity="0.85" strokeLinejoin="round">
        {paths.map((d, i) => <path key={i} d={d} fill={accent} fillOpacity="0.10" />)}
      </g>
      <circle cx="50" cy="50" r={6 + open * 4} fill={`url(#apPupil-${size})`} />
    </svg>
  );
}

// Large static centerpiece for reduced-motion / no-WebGL — calm, present, still.
export function StaticCore() {
  return (
    <div className="static-core" aria-hidden="true">
      <ApertureMark size={300} open={0.12} />
    </div>
  );
}
