import React from 'react';
import results from '../data/results.json';

const CELL = {
  full: { mark: '●', cls: 'cov--full', label: 'covered' },
  partial: { mark: '◐', cls: 'cov--partial', label: 'partial' },
  none: { mark: '○', cls: 'cov--none', label: 'not covered' },
};

// Axis-coverage comparison table — ARIA vs the three inline baselines.
export default function DataTable() {
  const { axes, tools } = results.coverage;
  const latencyByName = Object.fromEntries(results.latency.map((l) => [l.name, l.ms]));
  const latFor = (name) => {
    if (name === 'ARIA') return latencyByName['ARIA (full)'];
    const hit = results.latency.find((l) => l.name.startsWith(name.split(' ')[0]));
    return hit ? hit.ms : null;
  };

  return (
    <div className="dtable-wrap">
      <table className="dtable">
        <thead>
          <tr>
            <th scope="col">Axis</th>
            {tools.map((t) => (
              <th scope="col" key={t.name} className={t.self ? 'dtable__self' : ''}>
                {t.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {axes.map((axis, ai) => (
            <tr key={axis}>
              <th scope="row">{axis}</th>
              {tools.map((t) => {
                const c = CELL[t.cells[ai]];
                return (
                  <td key={t.name} className={`${c.cls} ${t.self ? 'dtable__self' : ''}`}>
                    <span aria-label={c.label}>{c.mark}</span>
                  </td>
                );
              })}
            </tr>
          ))}
          <tr className="dtable__lat">
            <th scope="row">Latency</th>
            {tools.map((t) => (
              <td key={t.name} className={t.self ? 'dtable__self' : ''}>
                <span className="t-mono-num">{latFor(t.name) ?? '—'}</span>
                <span className="dtable__unit"> ms</span>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
