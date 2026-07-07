import React from 'react';
import SummonPanel from '../SummonPanel.jsx';
import { getEmails, sendEmail, draftEmail } from '../../api.js';
import { pulseTool } from '../../mind/cognitionStore.js';

// Gmail — inbox + search + compose (send / draft). Real Google API; until OAuth
// consent is granted the node stays honestly dark (see docs/SETUP-GOOGLE-OAUTH.md).
export default function EmailPanel({ onClose }) {
  const [tab, setTab] = React.useState('inbox');
  const [state, setState] = React.useState({ loading: true });
  const [q, setQ] = React.useState('');
  const [form, setForm] = React.useState({ to: '', subject: '', body: '' });
  const [sendMsg, setSendMsg] = React.useState('');

  const load = React.useCallback((query = '') => {
    pulseTool('get_recent_emails');
    setState({ loading: true });
    getEmails(12, query).then((r) => setState({ loading: false, ...r })).catch(() => setState({ loading: false, error: true }));
  }, []);
  React.useEffect(() => { load(); }, [load]);

  const notConfigured = state.status === 'not_configured';
  const threads = state.threads || [];

  const compose = async (kind) => {
    if (!form.to.trim()) { setSendMsg('Recipient required.'); return; }
    pulseTool('get_recent_emails');
    setSendMsg(kind === 'send' ? 'Sending…' : 'Saving draft…');
    const fn = kind === 'send' ? sendEmail : draftEmail;
    const r = await fn(form.to.trim(), form.subject, form.body);
    if (r?.status === 'not_configured') setSendMsg('Gmail not configured — connect first.');
    else if (r?.error || r?.status === 'error') setSendMsg(`Failed: ${r.error || 'error'}`);
    else { setSendMsg(kind === 'send' ? 'Sent.' : 'Draft saved.'); setForm({ to: '', subject: '', body: '' }); }
  };

  return (
    <SummonPanel eyebrow="Integration · Gmail" title="Mail" onClose={onClose}>
      <div className="p-actions">
        <button className={`btn ${tab === 'inbox' ? 'btn-accent' : ''}`} onClick={() => setTab('inbox')}>Inbox</button>
        <button className={`btn ${tab === 'compose' ? 'btn-accent' : ''}`} onClick={() => setTab('compose')}>Compose</button>
      </div>

      {notConfigured && (
        <div className="p-note" style={{ color: 'var(--warn)' }}>
          Gmail not connected. Add Google OAuth credentials — see <code>docs/SETUP-GOOGLE-OAUTH.md</code>. The node stays dark until consent.
        </div>
      )}

      {tab === 'inbox' && (
        <>
          <div className="p-field">
            <input className="p-input" placeholder="Search mail…" value={q}
              onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load(q)} />
            <button className="btn btn-accent" onClick={() => load(q)}>Search</button>
          </div>
          {state.loading && <div className="p-empty">Reaching Gmail…</div>}
          {!state.loading && !notConfigured && threads.length === 0 && <div className="p-empty">No threads.</div>}
          {threads.map((t, i) => (
            <div key={i} className="p-row">
              <div className="grow">
                <div className="ttl">{t.subject || t.subj || '(no subject)'}</div>
                <div className="sub">{t.from || t.from_address || ''}{t.snippet ? ` — ${t.snippet}` : ''}</div>
              </div>
              <span className="time">{t.date || t.time || ''}</span>
            </div>
          ))}
        </>
      )}

      {tab === 'compose' && (
        <div className="p-form">
          <input className="p-input" placeholder="To" value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} />
          <input className="p-input" placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          <textarea className="p-input p-textarea" placeholder="Message…" rows={6} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
          <div className="p-actions">
            <button className="btn btn-accent" onClick={() => compose('send')} disabled={notConfigured}>Send</button>
            <button className="btn" onClick={() => compose('draft')} disabled={notConfigured}>Save draft</button>
          </div>
          {sendMsg && <div className="p-note" style={{ color: 'var(--accent)' }}>{sendMsg}</div>}
        </div>
      )}
    </SummonPanel>
  );
}
