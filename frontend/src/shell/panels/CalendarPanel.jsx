import React from 'react';
import SummonPanel from '../SummonPanel.jsx';
import { getEvents, createEvent } from '../../api.js';
import { pulseTool } from '../../mind/cognitionStore.js';

// Calendar — today's events + create. Real Google Calendar API; until OAuth
// consent is granted the node stays honestly dark (docs/SETUP-GOOGLE-OAUTH.md).
export default function CalendarPanel({ onClose }) {
  const [tab, setTab] = React.useState('today');
  const [state, setState] = React.useState({ loading: true });
  const [form, setForm] = React.useState({ summary: '', start: '', end: '', location: '' });
  const [msg, setMsg] = React.useState('');

  const load = React.useCallback(() => {
    pulseTool('get_calendar_events');
    setState({ loading: true });
    getEvents('today').then((r) => setState({ loading: false, ...r })).catch(() => setState({ loading: false, error: true }));
  }, []);
  React.useEffect(() => { load(); }, [load]);

  const notConfigured = state.status === 'not_configured';
  const events = state.events || [];

  const create = async () => {
    if (!form.summary.trim() || !form.start || !form.end) { setMsg('Title, start, and end required.'); return; }
    pulseTool('get_calendar_events');
    setMsg('Creating…');
    // datetime-local → ISO 8601 (local tz offset appended by the browser Date)
    const iso = (v) => new Date(v).toISOString();
    const r = await createEvent(form.summary.trim(), iso(form.start), iso(form.end), '', form.location);
    if (r?.status === 'not_configured') setMsg('Calendar not configured — connect first.');
    else if (r?.error || r?.status === 'error') setMsg(`Failed: ${r.error || 'error'}`);
    else { setMsg('Event created.'); setForm({ summary: '', start: '', end: '', location: '' }); load(); }
  };

  return (
    <SummonPanel eyebrow="Integration · Calendar" title="Calendar" onClose={onClose}>
      <div className="p-actions">
        <button className={`btn ${tab === 'today' ? 'btn-accent' : ''}`} onClick={() => setTab('today')}>Today</button>
        <button className={`btn ${tab === 'new' ? 'btn-accent' : ''}`} onClick={() => setTab('new')}>New event</button>
      </div>

      {notConfigured && (
        <div className="p-note" style={{ color: 'var(--warn)' }}>
          Calendar not connected. Add Google OAuth credentials — see <code>docs/SETUP-GOOGLE-OAUTH.md</code>.
        </div>
      )}

      {tab === 'today' && (
        <>
          {state.loading && <div className="p-empty">Reaching Calendar…</div>}
          {!state.loading && !notConfigured && events.length === 0 && <div className="p-empty">Nothing scheduled today.</div>}
          {events.map((e, i) => (
            <div key={i} className="p-row">
              <span className="time">{(e.start || '').slice(11, 16) || e.time || '—'}</span>
              <div className="grow"><div className="ttl">{e.summary || e.title || '(untitled)'}</div>
                {e.location && <div className="sub">{e.location}</div>}</div>
            </div>
          ))}
        </>
      )}

      {tab === 'new' && (
        <div className="p-form">
          <input className="p-input" placeholder="Title" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
          <label className="p-sublabel">Start</label>
          <input className="p-input" type="datetime-local" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} />
          <label className="p-sublabel">End</label>
          <input className="p-input" type="datetime-local" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} />
          <input className="p-input" placeholder="Location (optional)" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <div className="p-actions">
            <button className="btn btn-accent" onClick={create} disabled={notConfigured}>Create</button>
          </div>
          {msg && <div className="p-note" style={{ color: 'var(--accent)' }}>{msg}</div>}
        </div>
      )}
    </SummonPanel>
  );
}
