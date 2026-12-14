import { useState } from 'react';
import { CheckCircle, XCircle, Trophy, RefreshCw, ArrowRight } from 'lucide-react';
import { shuffleRevisionExercises, revisionCategories } from '../../data/revision/index.js';
import RevisionLinks from './RevisionLinks.jsx';

export default function QuizActivity({ exercises, isCharacterChallenge = false, onAnswer, onSession }) {
  const [deck, setDeck] = useState(() => shuffleRevisionExercises(exercises));
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const question = deck[questionIndex];
  const answered = selectedAnswer !== null;
  function chooseAnswer(answer) {
    if (answered || finished) return;
    const correct = answer === question.correctAnswer;
    setSelectedAnswer(answer);
    if (correct) setScore(previous => previous + 1);
    onAnswer?.(question.id, correct);
  }
  function nextQuestion() {
    if (!answered || finished) return;
    if (questionIndex === deck.length - 1) {
      setFinished(true);
      onSession?.(score, deck.length);
    } else {
      setQuestionIndex(previous => previous + 1);
      setSelectedAnswer(null);
    }
  }
  function restartQuiz() {
    setDeck(shuffleRevisionExercises(exercises));
    setQuestionIndex(0); setSelectedAnswer(null); setScore(0); setFinished(false);
  }
  if (!question) return <div className="revision-placeholder"><p>No questions match these filters.</p></div>;
  if (finished) return (
    <div className="revision-results">
      <Trophy size={44} strokeWidth={1.4} />
      <p className="revision-eyebrow">{isCharacterChallenge ? 'Character challenges complete' : 'Quiz complete'}</p>
      <h3 className="revision-result-score">{Math.round(score / deck.length * 100)}%</h3>
      <p>{score} out of {deck.length} correct</p>
      <p className="revision-result-message">{score === deck.length ? 'Excellent work. Try another category.' : 'Revisit the relevant modules and try again.'}</p>
      <button type="button" className="revision-primary-button" onClick={restartQuiz}><RefreshCw size={17} /> Try again</button>
    </div>
  );
  const categoryLabel = revisionCategories.find(item => item.id === question.category)?.label ?? question.category;
  const progress = (questionIndex + (answered ? 1 : 0)) / deck.length * 100;
  return (
    <div className="revision-quiz">
      <div className="revision-session-status"><span>{isCharacterChallenge ? 'Challenge' : 'Question'} {questionIndex + 1} of {deck.length}</span><span>Score: {score}</span></div>
      <div className="revision-progress-track" role="progressbar" aria-label="Quiz progress" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
        <div className="revision-progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <article className="revision-question-card">
        <div className="revision-question-meta"><span>{categoryLabel}</span><span>·</span><span>{question.difficulty}</span></div>
        <h3 className="revision-question-title">{question.question}</h3>
        <div className="revision-answer-options">
          {question.options.map((option, index) => {
            const isCorrect = answered && option === question.correctAnswer;
            const isIncorrect = answered && option === selectedAnswer && option !== question.correctAnswer;
            return <button key={option} type="button" disabled={answered} className={`revision-answer-option ${isCorrect ? 'is-correct' : isIncorrect ? 'is-incorrect' : ''}`} onClick={() => chooseAnswer(option)}>
              <span className="revision-option-letter">{String.fromCharCode(65 + index)}</span><span className="revision-option-text">{option}</span>
              {isCorrect && <CheckCircle size={20} />}{isIncorrect && <XCircle size={20} />}
            </button>;
          })}
        </div>
        {answered && <div className="revision-answer-feedback" aria-live="polite">
          <h4 className={selectedAnswer === question.correctAnswer ? 'feedback-correct' : 'feedback-incorrect'}>{selectedAnswer === question.correctAnswer ? 'Correct!' : 'Not quite.'}</h4>
          <p>{question.explanation}</p><RevisionLinks links={question.relatedLinks} />
          <button type="button" className="revision-primary-button" onClick={nextQuestion}>{questionIndex === deck.length - 1 ? 'See results' : isCharacterChallenge ? 'Next challenge' : 'Next question'}<ArrowRight size={17} /></button>
        </div>}
      </article>
    </div>
  );
}
