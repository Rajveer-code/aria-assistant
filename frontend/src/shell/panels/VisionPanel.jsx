import React from 'react';
import SummonPanel from '../SummonPanel.jsx';
import { captureScreenshot, analyzeImage } from '../../aria_api.js';
import { pulseTool } from '../../mind/cognitionStore.js';

// Vision — LLaVA via Ollama. Analyse a screenshot, an uploaded image, a
// drag-dropped file, or a pasted clipboard image.
export default function VisionPanel({ onClose }) {
  const [q, setQ] = React.useState('What is in this image?');
  const [out, setOut] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [file, setFile] = React.useState(null);
  const [preview, setPreview] = React.useState(null);
  const [drag, setDrag] = React.useState(false);
  const inputRef = React.useRef(null);

  const pick = (f) => {
    if (!f || !f.type?.startsWith('image/')) return;
    setFile(f);
    setPreview((p) => { if (p) URL.revokeObjectURL(p); return URL.createObjectURL(f); });
    setOut(null);
  };
  const clear = () => { setFile(null); setPreview((p) => { if (p) URL.revokeObjectURL(p); return null; }); setOut(null); };

  const onDrop = (e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files?.[0]); };
  const onPaste = (e) => {
    const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/'));
    if (item) pick(item.getAsFile());
  };

  const run = async () => {
    setBusy(true); pulseTool('vision');
    try {
      setOut(file ? await analyzeImage(file, q) : await captureScreenshot(null, q));
    } catch (e) { setOut({ error: e.message }); } finally { setBusy(false); }
  };

  return (
    <SummonPanel eyebrow="Power · Vision" title="See" onClose={onClose}>
      <div className="p-note">LLaVA via Ollama. Drop or paste an image, choose a file, or capture the screen.</div>

      <div
        className={`vision-drop ${drag ? 'over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        onPaste={onPaste}
        onClick={() => inputRef.current?.click()}
        role="button" tabIndex={0}
        aria-label="Drop, paste, or choose an image"
      >
        {preview
          ? <img src={preview} alt="selected" className="vision-thumb" />
          : <span className="vision-hint">Drop / paste an image · or click to choose</span>}
        <input ref={inputRef} type="file" accept="image/*" hidden
          onChange={(e) => pick(e.target.files?.[0])} />
      </div>
      {preview && <button className="btn btn-ghost vision-clear" onClick={clear}>Clear image · use screen instead</button>}

      <div className="p-field">
        <input className="p-input" value={q} onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !busy && run()} placeholder="Ask about the image…" />
        <button className="btn btn-accent" onClick={run} disabled={busy}>
          {busy ? '…' : file ? 'Analyze' : 'Capture screen'}
        </button>
      </div>

      {out?.error && <div className="p-empty" style={{ color: 'var(--alarm)' }}>{out.error}{out.hint ? ` — ${out.hint}` : ''}</div>}
      {out?.answer && (
        <div className="p-row">
          <div className="grow ttl" style={{ fontSize: 13, lineHeight: 1.6 }}>{out.answer}</div>
        </div>
      )}
    </SummonPanel>
  );
}
