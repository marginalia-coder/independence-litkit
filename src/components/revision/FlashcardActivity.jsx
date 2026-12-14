import { useState } from 'react';
import { RotateCw, RefreshCw, ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';
import { shuffleRevisionExercises, revisionCategories } from '../../data/revision/index.js';
import RevisionLinks from './RevisionLinks.jsx';

export default function FlashcardActivity({ exercises, masteredIds = [], onReview, onToggleMastery }) {
  const [deck, setDeck] = useState(() => shuffleRevisionExercises(exercises));
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = deck[cardIndex];
  function moveCard(direction) {
    if (!deck.length) return;
    setCardIndex(previous => (previous + direction + deck.length) % deck.length);
    setFlipped(false);
  }
  function shuffleDeck() {
    setDeck(previous => shuffleRevisionExercises(previous));
    setCardIndex(0); setFlipped(false);
  }
  function flipCard() {
    if (!flipped) onReview?.(card.id);
    setFlipped(!flipped);
  }
  if (!card) return <div className="revision-placeholder"><p>No flashcards match these filters.</p></div>;
  const categoryLabel = revisionCategories.find(item => item.id === card.category)?.label ?? card.category;
  const progress = (cardIndex + 1) / deck.length * 100;
  const mastered = masteredIds.includes(card.id);
  return (
    <div className="revision-flashcards">
      <div className="revision-session-status"><span>Card {cardIndex + 1} of {deck.length}</span>
        <button type="button" className="revision-text-button" onClick={shuffleDeck}><RefreshCw size={15} /> Shuffle</button>
      </div>
      <div className="revision-progress-track" role="progressbar" aria-label="Flashcard deck position" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}><div className="revision-progress-fill" style={{ width: `${progress}%` }} /></div>
      <button type="button" className={`revision-flashcard ${flipped ? 'is-flipped' : ''}`} onClick={flipCard} aria-pressed={flipped}>
        <span className="revision-question-meta">{categoryLabel} · {card.difficulty}</span>
        <span className="revision-flashcard-side">{flipped ? 'Answer' : 'Question'}</span>
        <span className="revision-flashcard-content">{flipped ? card.answer : card.question}</span>
        <span className="revision-flashcard-hint"><RotateCw size={16} />{flipped ? 'Click to return to question' : 'Click to reveal answer'}</span>
      </button>
      {flipped && <div className="revision-flashcard-explanation" aria-live="polite">
        {card.explanation && <><span className="revision-eyebrow">Explanation</span><p>{card.explanation}</p></>}
        <RevisionLinks links={card.relatedLinks} />
        <button type="button" className={`revision-secondary-button revision-mastery-button ${mastered ? 'is-mastered' : ''}`} aria-pressed={mastered} onClick={() => onToggleMastery?.(card.id)}>
          <CheckCircle size={18} />{mastered ? 'Mastered — mark for review' : 'Mark as mastered'}
        </button>
      </div>}
      <div className="revision-flashcard-navigation">
        <button type="button" className="revision-secondary-button" onClick={() => moveCard(-1)} disabled={deck.length < 2} aria-label="Previous flashcard"><ChevronLeft size={20} /> Previous</button>
        <span className="revision-flashcard-position">{cardIndex + 1} / {deck.length}</span>
        <button type="button" className="revision-secondary-button" onClick={() => moveCard(1)} disabled={deck.length < 2} aria-label="Next flashcard">Next <ChevronRight size={20} /></button>
      </div>
    </div>
  );
}
