import React from 'react';
import SummonPanel from '../SummonPanel.jsx';
import { getSettings, patchSetting } from '../../aria_api.js';

export default function SettingsPanel({ onClose }) {
  const [settings, setSettings] = React.useState(null);
  React.useEffect(() => { getSettings().then(setSettings).catch(() => setSettings({})); }, []);

  const entries = settings ? Object.entries(settings).filter(([, v]) => typeof v !== 'object') : [];
  const edit = async (k, cur) => {
    const next = window.prompt(`Set ${k}`, String(cur));
    if (next == null) return;
    await patchSetting(k, next).catch(() => {});
    setSettings((s) => ({ ...s, [k]: next }));
  };

  return (
    <SummonPanel eyebrow="System · Settings" title="Configuration" onClose={onClose}>
      {!settings && <div className="p-empty">Loading…</div>}
      {settings && entries.length === 0 && <div className="p-empty">No editable settings exposed.</div>}
      {entries.map(([k, v]) => (
        <div key={k} className="p-kv" style={{ cursor: 'pointer' }} onClick={() => edit(k, v)}>
          <span className="k">{k}</span><span className="v">{String(v)}</span>
        </div>
      ))}
    </SummonPanel>
  );
}
