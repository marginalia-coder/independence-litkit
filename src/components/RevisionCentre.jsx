import { useState, useEffect } from 'react';
import { Brain, Layers, CalendarDays, Users, ShieldCheck, Eye } from 'lucide-react';
import {
  revisionActivityTypes, revisionCategories, revisionDifficulties,
  getRevisionCount, getRevisionExercises, revisionExercises, revisionFlashcards,
} from '../data/revision/index.js';
import { readShowSpoilers, writeShowSpoilers } from '../utils/plotNavigation.js';
import {
  readRevisionProgress, writeRevisionProgress, createRevisionProgress,
  recordRevisionAnswer, recordRevisionSession, recordFlashcardReview,
  toggleFlashcardMastery,
} from '../utils/revisionProgress.js';
import FilterDropdown from './FilterDropdown.jsx';
import QuizActivity from './revision/QuizActivity.jsx';
import FlashcardActivity from './revision/FlashcardActivity.jsx';
import TimelineActivity from './revision/TimelineActivity.jsx';
import CharacterActivity from './revision/CharacterActivity.jsx';
import ProgressDashboard from './revision/ProgressDashboard.jsx';
import { requestMascotReaction } from './mascotActions.js';
import './RevisionCentre.css';
import './revision/ProgressDashboard.css';

const activityIcons = { quizzes: Brain, flashcards: Layers, timeline: CalendarDays, characters: Users };
const activityDescriptions = {
  quizzes: 'Test your understanding of the novel and its wider contexts.',
  flashcards: 'Recall key details, concepts and connections at your own pace.',
  timeline: 'Arrange narrative events and historical milestones in order.',
  characters: 'Identify characters through clues, relationships and experiences.',
};

export default function RevisionCentre() {
  const [activity, setActivity] = useState('quizzes');
  const [category, setCategory] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [showSpoilers, setShowSpoilers] = useState(readShowSpoilers);
  const [progress, setProgress] = useState(readRevisionProgress);
  const [resetVersion, setResetVersion] = useState(0);
  useEffect(() => { writeRevisionProgress(progress); }, [progress]);

  const activeActivity = revisionActivityTypes.find(item => item.id === activity);
  const ActiveIcon = activityIcons[activity];
  const availableCategories = revisionCategories.filter(item => item.id === 'all' ||
    getRevisionCount({ activity, category: item.id, showSpoilers: true }) > 0);
  const exercises = getRevisionExercises({ activity, category, difficulty, showSpoilers });
  const activityKey = `${activity}-${category}-${difficulty}-${showSpoilers}-${resetVersion}`;
  const activityProps = {
    exercises,
    onAnswer: (id, correct) => {
      setProgress(previous => recordRevisionAnswer(previous, activity, id, correct));
      // A revealed timeline answer is not a new incorrect attempt.
      if (correct || activity !== 'timeline') requestMascotReaction(correct ? 'correctAnswer' : 'wrongAnswer');
    },
    onRetry: () => requestMascotReaction('wrongAnswer'),
    onSession: (score, total) => setProgress(previous => recordRevisionSession(previous, activity, score, total)),
  };

  function toggleSpoilers() {
    const next = !showSpoilers;
    writeShowSpoilers(next);
    setShowSpoilers(next);
  }
  function changeActivity(value) {
    if (value === activity) return;
    setActivity(value);
    setCategory(value === 'characters' ? 'characters' : 'all');
    setDifficulty('all');
  }
  function resetProgress() {
    if (!window.confirm('Reset all saved Test Yourself progress? This also restarts the current session.')) return;
    setProgress(createRevisionProgress());
    setResetVersion(previous => previous + 1);
  }

  return (
    <div className="revision-centre">
      <ProgressDashboard progress={progress} exercises={revisionExercises} flashcards={revisionFlashcards} />
      <nav className="revision-tabs" aria-label="Revision activities">
        {revisionActivityTypes.map(item => {
          const Icon = activityIcons[item.id];
          const isActive = activity === item.id;
          return (
            <button key={item.id} type="button" className={`revision-tab ${isActive ? 'is-active' : ''}`}
              aria-pressed={isActive} onClick={() => changeActivity(item.id)}>
              <Icon size={20} strokeWidth={1.6} />
              <span className="revision-tab-label">{item.label}</span>
              <span className="revision-tab-count">{getRevisionCount({ activity: item.id, showSpoilers: true })}</span>
            </button>
          );
        })}
      </nav>
      <section className="revision-activity-panel" aria-labelledby="revision-activity-title">
        <header className="revision-activity-header">
          <div className="revision-activity-icon"><ActiveIcon size={26} strokeWidth={1.5} /></div>
          <div><h2 id="revision-activity-title">{activeActivity.label}</h2><p>{activityDescriptions[activity]}</p></div>
        </header>
        <div className="revision-filters">
          {activity !== 'characters' && <FilterDropdown className="revision-filter" label="Category"
            value={category} options={availableCategories.map(item => ({ value: item.id, label: item.label }))}
            onChange={setCategory} />}
          <FilterDropdown className="revision-filter" label="Difficulty"
            value={difficulty} options={revisionDifficulties.map(item => ({ value: item.id, label: item.label }))}
            onChange={setDifficulty} />
        </div>
        <div className="revision-availability" aria-live="polite">
          <span>{exercises.length} {exercises.length === 1 ? 'exercise' : 'exercises'} available</span>
          <button type="button" className={`revision-spoiler-toggle ${!showSpoilers ? 'is-protected' : ''}`}
            aria-pressed={!showSpoilers} onClick={toggleSpoilers}>
            {showSpoilers ? <Eye size={16} /> : <ShieldCheck size={16} />}
            {showSpoilers ? 'Spoilers visible' : 'Spoilers hidden'}
          </button>
        </div>
        {exercises.length === 0 ? <div className="revision-placeholder"><p>No exercises match these filters. Try another category or difficulty.</p></div>
          : activity === 'quizzes' ? <QuizActivity key={activityKey} {...activityProps} />
            : activity === 'flashcards' ? <FlashcardActivity key={activityKey} exercises={exercises}
              masteredIds={progress.flashcards.masteredIds}
              onReview={id => setProgress(previous => recordFlashcardReview(previous, id))}
              onToggleMastery={id => {
                setProgress(previous => toggleFlashcardMastery(previous, id));
              }} />
              : activity === 'timeline' ? <TimelineActivity key={activityKey} {...activityProps} />
                : <CharacterActivity key={activityKey} {...activityProps} />}
      </section>
      <footer className="revision-storage-controls">
        <button
          type="button"
          className="revision-secondary-button"
          onClick={resetProgress}
          style={{ marginLeft: 'auto' }}
        >
          Reset progress
        </button>
      </footer>
    </div>
  );
}
