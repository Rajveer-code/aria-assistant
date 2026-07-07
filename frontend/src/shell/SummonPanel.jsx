import React from 'react';

// Glass-over-the-void panel, summoned to the periphery. Never occludes the core.
export default function SummonPanel({ eyebrow, title, onClose, children }) {
  React.useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <>
      <div className="summon-scrim" onClick={onClose} />
      <aside className="summon-panel" role="dialog" aria-label={title}>
        <div className="summon-head">
          <div>
            <div className="eyebrow">{eyebrow}</div>
            <div className="title">{title}</div>
          </div>
          <button className="btn" onClick={onClose} aria-label="Dismiss">Esc</button>
        </div>
        <div className="summon-body">{children}</div>
      </aside>
    </>
  );
}
