import React from 'react';
import SummonPanel from '../SummonPanel.jsx';
import { dueCards, reviewCard } from '../../aria_api.js';
import { pulseTool } from '../../mind/cognitionStore.js';

export default function FlashcardsPanel({ onClose }) {
  const [cards, setCards] = React.useState(null);
  const [i, setI] = React.useState(0);
  const [show, setShow] = React.useState(false);

  const load = React.useCallback(() => {
    pulseTool('get_audit_summary');
    dueCards().then((r) => { setCards(r?.cards || []); setI(0); setShow(false); }).catch(() => setCards([]));
  }, []);
  React.useEffect(load, [load]);

  const grade = async (quality) => {
    const c = cards[i];
    if (c) await reviewCard(c.id, quality).catch(() => {});
    setShow(false); setI((n) => n + 1);
  };

  if (!cards) return <SummonPanel eyebrow="Study · SM-2" title="Flashcards" onClose={onClose}><div className="p-empty">Loading due cards…</div></SummonPanel>;
  const card = cards[i];
  return (
    <SummonPanel eyebrow="Study · SM-2" title="Flashcards" onClose={onClose}>
      <div className="p-note">{cards.length} due · {Math.min(i + 1, cards.length)}/{cards.length}</div>
      {!card && <div className="p-empty">No more cards due. Spaced repetition rests until they ripen.</div>}
      {card && (
        <>
          <div className="p-row"><div className="grow ttl" style={{ fontSize: 15 }}>{card.question}</div></div>
          {show
            ? <div className="p-row" style={{ borderColor: 'var(--accent-glow)' }}><div className="grow ttl">{card.answer}</div></div>
            : <button className="btn" style={{ width: '100%' }} onClick={() => setShow(true)}>Reveal answer</button>}
          {show && (
            <div className="p-actions" style={{ marginTop: 12 }}>
              <button className="btn" onClick={() => grade(1)}>Again</button>
              <button className="btn" onClick={() => grade(3)}>Hard</button>
              <button className="btn btn-accent" onClick={() => grade(5)}>Easy</button>
            </div>
          )}
        </>
      )}
    </SummonPanel>
  );
}
