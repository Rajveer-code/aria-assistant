import React from 'react';
import SummonPanel from '../SummonPanel.jsx';
import { weather, getSystemStats } from '../../aria_api.js';

export default function UtilitiesPanel({ onClose }) {
  const [sys, setSys] = React.useState(null);
  const [wx, setWx] = React.useState(null);
  const [city, setCity] = React.useState('');

  React.useEffect(() => {
    getSystemStats().then(setSys).catch(() => setSys({ error: true }));
    weather().then(setWx).catch(() => setWx({ ok: false }));
  }, []);

  const checkWeather = () => weather(city || undefined).then(setWx).catch(() => setWx({ ok: false }));

  return (
    <SummonPanel eyebrow="Utilities · Local" title="Daily tools" onClose={onClose}>
      <div className="p-section">System</div>
      {!sys && <div className="p-empty">Reading…</div>}
      {sys && !sys.error && (
        <>
          <div className="p-kv"><span className="k">CPU</span><span className="v">{sys.cpu?.pct ?? sys.cpu}%</span></div>
          <div className="p-kv"><span className="k">RAM</span><span className="v">{sys.ram?.pct ?? '—'}% of {sys.ram?.total_gb ?? '—'} GB</span></div>
          {sys.gpu && <div className="p-kv"><span className="k">GPU VRAM</span><span className="v">{sys.gpu.vram_used_gb} / {sys.gpu.vram_total_gb} GB</span></div>}
        </>
      )}
      <div className="p-section">Weather</div>
      <div className="p-field">
        <input className="p-input" placeholder="City (blank = default)" value={city} onChange={(e) => setCity(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && checkWeather()} />
        <button className="btn btn-accent" onClick={checkWeather}>Check</button>
      </div>
      {wx && wx.ok && wx.current && (
        <div className="p-row"><div className="grow"><div className="ttl">{wx.current.temp_c}° · {wx.current.description}</div><div className="sub">{wx.city} · humidity {wx.current.humidity}%</div></div></div>
      )}
      {wx && !wx.ok && <div className="p-empty">Weather unavailable.</div>}
    </SummonPanel>
  );
}
