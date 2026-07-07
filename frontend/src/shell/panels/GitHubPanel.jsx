import React from 'react';
import SummonPanel from '../SummonPanel.jsx';
import { githubList, githubAction } from '../../aria_api.js';
import { pulseTool } from '../../mind/cognitionStore.js';

export default function GitHubPanel({ onClose }) {
  const [repos, setRepos] = React.useState(null);
  const [active, setActive] = React.useState(null);
  const [out, setOut] = React.useState(null);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => { pulseTool('github'); githubList().then((r) => setRepos(r?.repos || [])).catch(() => setRepos([])); }, []);

  const run = async (repo, action) => {
    setBusy(true); setActive(repo); pulseTool('github');
    try { setOut(await githubAction(action, repo)); } catch (e) { setOut({ error: e.message }); } finally { setBusy(false); }
  };

  return (
    <SummonPanel eyebrow="Integration · GitHub" title="Repositories" onClose={onClose}>
      {repos === null && <div className="p-empty">Reading allow-list…</div>}
      {repos && repos.length === 0 && <div className="p-empty">No repos allow-listed (needs `gh` CLI + settings allow-list).</div>}
      {repos && repos.map((r) => (
        <div key={r} className="p-row">
          <div className="grow ttl">{r}</div>
          <button className="btn" onClick={() => run(r, 'status')} disabled={busy}>Status</button>
          <button className="btn" onClick={() => run(r, 'pr_list')} disabled={busy}>PRs</button>
        </div>
      ))}
      {out && (
        <>
          <div className="p-section">{active} · result</div>
          <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-2)', margin: 0 }}>
            {typeof out === 'string' ? out : JSON.stringify(out, null, 2).slice(0, 1400)}
          </pre>
        </>
      )}
    </SummonPanel>
  );
}
