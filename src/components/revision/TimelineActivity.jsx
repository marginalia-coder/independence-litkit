import { useState } from 'react';
import { ChevronUp, ChevronDown, CheckCircle, XCircle, ArrowRight, RefreshCw, Trophy, Eye } from 'lucide-react';
import { shuffleRevisionExercises, revisionCategories } from '../../data/revision/index.js';
import RevisionLinks from './RevisionLinks.jsx';

function shuffleItems(challenge) {
  const shuffled = shuffleRevisionExercises(challenge.items);
  if (shuffled.length > 1 && shuffled.every((item, index) => item.id === challenge.correctOrder[index])) {
    [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
  }
  return shuffled;
}
function TimelineQuestion({ challenge, onComplete, onRetry, onNext, isLast }) {
  const [items, setItems] = useState(() => shuffleItems(challenge));
  const [status, setStatus] = useState('pending');
  const completed = status === 'correct' || status === 'revealed';
  const categoryLabel = revisionCategories.find(item => item.id === challenge.category)?.label ?? challenge.category;
  function moveItem(index, direction) {
    const target = index + direction;
    if (completed || target < 0 || target >= items.length) return;
    setItems(previous => {
      const updated = [...previous];
      [updated[index], updated[target]] = [updated[target], updated[index]];
      return updated;
    });
    setStatus('pending');
  }
  function checkOrder() {
    if (completed) return;
    const correct = items.every((item, index) => item.id === challenge.correctOrder[index]);
    setStatus(correct ? 'correct' : 'incorrect');
    if (correct) onComplete(true);
    else onRetry?.();
  }
  function revealOrder() {
    if (completed) return;
    setItems(challenge.correctOrder.map(id => challenge.items.find(item => item.id === id)));
    setStatus('revealed'); onComplete(false);
  }
  function resetOrder() { setItems(shuffleItems(challenge)); setStatus('pending'); }
  return (
    <article className="revision-question-card">
      <div className="revision-question-meta"><span>{categoryLabel}</span><span>·</span><span>{challenge.difficulty}</span><span>·</span><span>{challenge.orderType === 'narrative' ? 'Narrative order' : 'Historical chronology'}</span></div>
      <h3 className="revision-question-title">{challenge.title}</h3>
      <p className="revision-timeline-instruction">{challenge.question}</p>
      <ol className="revision-timeline-items">
        {items.map((item, index) => <li key={item.id} className={`revision-timeline-item ${completed ? 'is-ordered' : ''}`}>
          <span className="revision-timeline-number">{index + 1}</span><span className="revision-timeline-label">{item.label}</span>
          {completed ? <CheckCircle size={19} className="revision-timeline-check" /> : <div className="revision-timeline-controls">
            <button type="button" disabled={index === 0} onClick={() => moveItem(index, -1)} aria-label={`Move ${item.label} up`}><ChevronUp size={19} /></button>
            <button type="button" disabled={index === items.length - 1} onClick={() => moveItem(index, 1)} aria-label={`Move ${item.label} down`}><ChevronDown size={19} /></button>
          </div>}
        </li>)}
      </ol>
      {!completed && <div className="revision-timeline-actions">
        <button type="button" className="revision-primary-button" onClick={checkOrder}><CheckCircle size={17} /> Check order</button>
        <button type="button" className="revision-secondary-button" onClick={resetOrder}><RefreshCw size={16} /> Reshuffle</button>
      </div>}
      {status === 'incorrect' && <div className="revision-answer-feedback" aria-live="polite">
        <h4 className="feedback-incorrect"><XCircle size={18} /> Not quite.</h4><p>Some events are out of sequence. Rearrange them and try again.</p>
        <button type="button" className="revision-secondary-button" onClick={revealOrder}><Eye size={17} /> Reveal correct order</button>
      </div>}
      {completed && <div className="revision-answer-feedback" aria-live="polite">
        <h4 className={status === 'correct' ? 'feedback-correct' : 'revision-eyebrow'}>{status === 'correct' ? 'Correct! All events are in order.' : 'Correct sequence revealed'}</h4>
        <p>{challenge.explanation}</p><RevisionLinks links={challenge.relatedLinks} />
        <button type="button" className="revision-primary-button" onClick={onNext}>{isLast ? 'See results' : 'Next challenge'}<ArrowRight size={17} /></button>
      </div>}
    </article>
  );
}
export default function TimelineActivity({ exercises, onAnswer, onSession, onRetry }) {
  const [deck, setDeck] = useState(() => shuffleRevisionExercises(exercises));
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [session, setSession] = useState(0);
  const [answered, setAnswered] = useState(false);
  const challenge = deck[challengeIndex];
  function completeChallenge(correct) {
    if (answered) return;
    setAnswered(true);
    if (correct) setScore(previous => previous + 1);
    onAnswer?.(challenge.id, correct);
  }
  function nextChallenge() {
    if (!answered || finished) return;
    if (challengeIndex === deck.length - 1) { setFinished(true); onSession?.(score, deck.length); }
    else { setChallengeIndex(previous => previous + 1); setAnswered(false); }
  }
  function restartSession() {
    setDeck(shuffleRevisionExercises(exercises)); setChallengeIndex(0); setScore(0); setFinished(false); setAnswered(false); setSession(previous => previous + 1);
  }
  if (!challenge) return <div className="revision-placeholder"><p>No timeline challenges match these filters.</p></div>;
  if (finished) return <div className="revision-results">
    <Trophy size={44} strokeWidth={1.4} /><p className="revision-eyebrow">Timeline challenges complete</p>
    <h3 className="revision-result-score">{Math.round(score / deck.length * 100)}%</h3><p>{score} out of {deck.length} solved independently</p>
    <p className="revision-result-message">Revisit the Plot and History modules to strengthen your understanding of event sequences.</p>
    <button type="button" className="revision-primary-button" onClick={restartSession}><RefreshCw size={17} /> Try again</button>
  </div>;
  const progress = (challengeIndex + (answered ? 1 : 0)) / deck.length * 100;
  return <div className="revision-timeline">
    <div className="revision-session-status"><span>Challenge {challengeIndex + 1} of {deck.length}</span><span>Score: {score}</span></div>
    <div className="revision-progress-track" role="progressbar" aria-label="Timeline session progress" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}><div className="revision-progress-fill" style={{ width: `${progress}%` }} /></div>
    <TimelineQuestion key={`${session}-${challenge.id}`} challenge={challenge} onComplete={completeChallenge} onRetry={onRetry} onNext={nextChallenge} isLast={challengeIndex === deck.length - 1} />
  </div>;
}
