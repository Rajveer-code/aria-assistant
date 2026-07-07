import React from 'react';

// ⌘K — summon anything by intent. Routes to a panel or fires a query. Features
// are summoned here, not navigated to as pages.
export default function CommandPalette({ open, onClose, onSummonPanel, onAsk }) {
  const [q, setQ] = React.useState('');
  const [active, setActive] = React.useState(0);
  const inputRef = React.useRef(null);

  const COMMANDS = React.useMemo(() => ([
    { id: 'conscience', kind: 'panel', label: 'The Conscience — audit verdicts', run: () => onSummonPanel('conscience') },
    { id: 'papers', kind: 'panel', label: 'Corpus — ingested papers', run: () => onSummonPanel('papers') },
    { id: 'memory', kind: 'panel', label: 'Memory — what ARIA remembers', run: () => onSummonPanel('memory') },
    { id: 'knowledge', kind: 'panel', label: 'Search — arXiv · web · wikipedia', run: () => onSummonPanel('knowledge') },
    { id: 'email', kind: 'panel', label: 'Inbox — Gmail', run: () => onSummonPanel('email') },
    { id: 'calendar', kind: 'panel', label: 'Calendar — today', run: () => onSummonPanel('calendar') },
    { id: 'github', kind: 'panel', label: 'GitHub — repositories', run: () => onSummonPanel('github') },
    { id: 'vision', kind: 'panel', label: 'Vision — see the screen', run: () => onSummonPanel('vision') },
    { id: 'flashcards', kind: 'panel', label: 'Flashcards — study (SM-2)', run: () => onSummonPanel('flashcards') },
    { id: 'utilities', kind: 'panel', label: 'Utilities — system · weather', run: () => onSummonPanel('utilities') },
    { id: 'eval', kind: 'panel', label: 'Evaluation — audit history', run: () => onSummonPanel('eval') },
    { id: 'settings', kind: 'panel', label: 'Settings — configuration', run: () => onSummonPanel('settings') },
  ]), [onSummonPanel]);

  React.useEffect(() => {
    if (open) { setQ(''); setActive(0); setTimeout(() => inputRef.current?.focus(), 30); }
  }, [open]);

  if (!open) return null;

  const query = q.trim();
  const filtered = COMMANDS.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()));
  const items = [
    ...filtered,
    ...(query ? [{ id: 'ask', kind: 'ask', label: `Ask ARIA — "${query}"`, run: () => onAsk(query) }] : []),
  ];

  const choose = (i) => {
    const item = items[i];
    if (!item) return;
    item.run();
    onClose();
  };

  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(items.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(active); }
    else if (e.key === 'Escape') { onClose(); }
  };

  return (
    <div className="palette-scrim" onClick={onClose}>
      <div className="palette" onClick={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          className="palette-input"
          value={q}
          onChange={(e) => { setQ(e.target.value); setActive(0); }}
          onKeyDown={onKey}
          placeholder="Summon a panel, or ask the mind…"
          aria-label="Command palette"
        />
        <div className="palette-list">
          {items.map((it, i) => (
            <div
              key={it.id}
              className="palette-item"
              data-active={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(i)}
            >
              <span className="label">{it.label}</span>
              <span className="kind">{it.kind}</span>
            </div>
          ))}
        </div>
        <div className="palette-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
          <span><kbd>↵</kbd> select</span>
          <span><kbd>esc</kbd> dismiss</span>
        </div>
      </div>
    </div>
  );
}
