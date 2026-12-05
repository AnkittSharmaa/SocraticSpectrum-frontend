import React, { useRef, useState } from 'react';
import THOUGHT_CARDS from './thoughtCards';

const shuffleThoughtCards = (cards) => {
  const remaining = [...cards];
  const shuffled = [];
  let previousThinker = null;

  while (remaining.length) {
    const eligible = [];
    for (const card of remaining) {
      if (card.thinker !== previousThinker) eligible.push(card);
    }
    const choices = eligible.length ? eligible : remaining;
    const selected = choices[Math.floor(Math.random() * choices.length)];
    remaining.splice(remaining.indexOf(selected), 1);
    shuffled.push(selected);
    previousThinker = selected.thinker;
  }

  return shuffled;
};

export default function ThoughtReel({ onBrowseThinker }) {
  const viewportRef = useRef(null);
  const [cards] = useState(() => shuffleThoughtCards(THOUGHT_CARDS));
  const [activeIndex, setActiveIndex] = useState(0);

  const updatePosition = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const viewportTop = viewport.getBoundingClientRect().top;
    let nearestIndex = 0;
    let nearestDistance = Infinity;
    Array.from(viewport.children).forEach((card, index) => {
      const distance = Math.abs(card.getBoundingClientRect().top - viewportTop);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });
    setActiveIndex(nearestIndex);
  };

  const moveTo = (index) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const boundedIndex = Math.max(0, Math.min(cards.length - 1, index));
    const target = viewport.children[boundedIndex];
    if (target) {
      const targetTop = target.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop;
      viewport.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
    setActiveIndex(boundedIndex);
  };

  return (
    <aside className="thought-reel" aria-label="A scrollable collection of philosophical ideas">
      <div className="thought-reel-heading">
        <div><span className="reel-mark" aria-hidden="true">S</span><span className="reel-kicker">IDEAS IN CONVERSATION</span></div>
        <span className="reel-count">{String(activeIndex + 1).padStart(2, '0')} / {cards.length}</span>
      </div>
      <div className="thought-reel-track" ref={viewportRef} onScroll={updatePosition} tabIndex={0} aria-label="Scroll vertically through 100 short philosophical ideas">
        {cards.map((card, index) => (
          <article className="thought-reel-card" key={`${card.thinker}-${card.theme}`} aria-label={`Idea ${index + 1} of ${cards.length}`}>
            <div className="thought-card-body">
              <span className="thought-theme">{card.theme}</span>
              <p className={`thought-text ${card.thought.length > 150 ? 'extra-compact' : card.thought.length > 120 ? 'compact' : ''}`}>{card.thought}</p>
              <span className="thought-source">A paraphrased idea · {card.source}</span>
            </div>
            <div className="thought-card-author">
              <div><span className="thought-author-label">A THOUGHT TO EXPLORE</span><h2>{card.thinker}</h2></div>
              <button type="button" onClick={() => onBrowseThinker(card.thinker)}>Browse thinker <span aria-hidden="true">↗</span></button>
            </div>
          </article>
        ))}
      </div>
      <div className="thought-reel-controls">
        <div><button type="button" aria-label="Previous thought" onClick={() => moveTo(activeIndex - 1)} disabled={activeIndex === 0}>↑</button><button type="button" aria-label="Next thought" onClick={() => moveTo(activeIndex + 1)} disabled={activeIndex === cards.length - 1}>↓</button></div>
      </div>
    </aside>
  );
}
