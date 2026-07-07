import React from 'react';
import SummonPanel from '../SummonPanel.jsx';
import { getPapers, uploadPaper } from '../../api.js';

// The corpus the mind reasons over. Real /rag/papers list + upload→ingest.
export default function PapersPanel({ onClose }) {
  const [papers, setPapers] = React.useState([]);
  const [chunksTotal, setChunksTotal] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [busy, setBusy] = React.useState('');
  const fileRef = React.useRef(null);

  const refresh = React.useCallback(() => {
    getPapers().then((res) => {
      setPapers(res?.papers || []);
      setChunksTotal(res?.chunks_total ?? null);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);
  React.useEffect(refresh, [refresh]);

  const onUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(`Ingesting ${file.name}… (parse → BGE-M3 embed → index)`);
    try {
      const r = await uploadPaper(file);
      if (r?.error) setBusy(`Failed: ${r.error}`);
      else setBusy(`Added ${r?.chunks_added ?? 0} chunks${r?.reindexed ? ' (re-indexed)' : ''}.`);
      refresh();
      setTimeout(() => setBusy(''), 4000);
    } catch (err) {
      setBusy(`Failed: ${err.message}`);
    }
  };

  return (
    <SummonPanel eyebrow="Corpus · RAG" title="Knowledge" onClose={onClose}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <span style={{ color: 'var(--ink-3)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
          {papers.length} document{papers.length === 1 ? '' : 's'}
          {chunksTotal != null ? ` · ${chunksTotal} chunks` : ''} · BGE-M3 + RRF
        </span>
        <button className="btn btn-accent" onClick={() => fileRef.current?.click()}>+ Ingest PDF</button>
        <input ref={fileRef} type="file" accept="application/pdf" onChange={onUpload} style={{ display: 'none' }} />
      </div>

      {busy && <div style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)', fontSize: 11, marginBottom: 12 }}>{busy}</div>}
      {loading && <div style={{ color: 'var(--ink-3)' }}>Reading the corpus…</div>}

      {!loading && papers.length === 0 && (
        <div style={{ color: 'var(--ink-3)' }}>No papers ingested yet. Add a PDF and ARIA will reason over it.</div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {papers.map((p, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px',
            border: '1px solid var(--glass-line)', borderRadius: 'var(--r-sm)', background: 'var(--glass)',
          }}>
            <span style={{ width: 7, height: 7, borderRadius: 2, background: p.ingested ? 'var(--good)' : p.ingested === false ? 'var(--ink-4)' : 'var(--warn)', flexShrink: 0 }} />
            <span style={{ flex: 1, color: 'var(--ink-1)', fontSize: 13 }}>{p.filename}</span>
            <span style={{ color: 'var(--ink-4)', fontFamily: 'var(--font-mono)', fontSize: 10 }}>
              {p.size_kb ? `${p.size_kb} KB` : ''}
              {p.chunks != null ? ` · ${p.chunks} chunks` : ''}
              {p.ingested === false ? ' · pending' : p.ingested ? ' · indexed' : ''}
            </span>
          </div>
        ))}
      </div>
    </SummonPanel>
  );
}
