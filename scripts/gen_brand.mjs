// Regenerate favicon.svg + og.svg from the canonical Aperture geometry (blade
// silhouette, closed iconic state, monochrome accent). Pure math — mirrors
// shutterSvgPaths in frontend/src/mind/apertureGeo.js so the brand == live core.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const __dir = dirname(fileURLToPath(import.meta.url));

const BLADE_COUNT = 5;
const PIVOT_RADIUS = 1.28;
const ACCENT = '#7fe8e0';
const bladeAngle = (i) => -Math.PI / 2 + i * ((Math.PI * 2) / BLADE_COUNT);

function shutterSvgPaths(cx, cy, scale, open = 0.12) {
  const tilt = 0.62 - open * 0.42;
  const pts = [[0.08, 0.82], [-2.12, 0.22], [-1.25, -0.05], [-0.5, -0.42], [0.08, -0.67]];
  return Array.from({ length: BLADE_COUNT }, (_, i) => {
    const ang = bladeAngle(i) + tilt;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const px = cx + Math.cos(bladeAngle(i)) * PIVOT_RADIUS * scale;
    const py = cy + Math.sin(bladeAngle(i)) * PIVOT_RADIUS * scale;
    const mapped = pts.map(([x, y]) => {
      const rx = (x * ca - y * sa) * scale;
      const ry = (x * sa + y * ca) * scale;
      return `${(px + rx).toFixed(2)},${(py + ry).toFixed(2)}`;
    });
    return 'M' + mapped.join(' L') + ' Z';
  });
}

const defs = `
  <defs>
    <radialGradient id="core" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#eafffb"/>
      <stop offset="55%" stop-color="${ACCENT}"/>
      <stop offset="100%" stop-color="#2bb3ad" stop-opacity="0.12"/>
    </radialGradient>
    <radialGradient id="bg" cx="50%" cy="42%" r="68%">
      <stop offset="0%" stop-color="#13181e"/>
      <stop offset="100%" stop-color="#0a0b0d"/>
    </radialGradient>
  </defs>`;

function mark(cx, cy, scale, pupilR) {
  const paths = shutterSvgPaths(cx, cy, scale, 0.12);
  const blades = paths.map((d) => `<path d="${d}" fill="${ACCENT}" fill-opacity="0.16" stroke="${ACCENT}" stroke-opacity="0.7" stroke-width="${(scale * 0.11).toFixed(2)}" stroke-linejoin="round"/>`).join('\n    ');
  return `${blades}\n    <circle cx="${cx}" cy="${cy}" r="${pupilR}" fill="url(#core)"/>`;
}

// favicon — 100x100, rounded tile
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">${defs}
  <rect width="100" height="100" rx="22" fill="url(#bg)"/>
  <g>
    ${mark(50, 50, 13, 8.5)}
  </g>
</svg>
`;

// og image — 1200x630, centred mark
const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">${defs}
  <rect width="1200" height="630" fill="url(#bg)"/>
  <g>
    ${mark(600, 300, 70, 46)}
  </g>
  <text x="600" y="520" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="58" fill="#eef3f0" letter-spacing="14">ARIA</text>
  <text x="600" y="560" text-anchor="middle" font-family="ui-monospace, monospace" font-size="19" fill="#8b97a6" letter-spacing="8">PERSONAL INTELLIGENCE</text>
</svg>
`;

writeFileSync(resolve(__dir, '../frontend/public/favicon.svg'), favicon);
writeFileSync(resolve(__dir, '../frontend/public/og.svg'), og);
console.log('wrote favicon.svg + og.svg');
