import plotQuizzes from './plot-quizzes.json';
import plotFlashcards from './plot-flashcards.json';

import characterQuizzes from './character-quizzes.json';
import characterFlashcards from './character-flashcards.json';
import characterChallenges from './character-challenges.json';

import historyQuizzes from './history-quizzes.json';
import historyFlashcards from './history-flashcards.json';

import themeQuizzes from './theme-quizzes.json';
import themeFlashcards from './theme-flashcards.json';

import contextQuizzes from './context-quizzes.json';
import contextFlashcards from './context-flashcards.json';

import timelineChallenges from './timeline-challenges.json';

// Consolidated datasets

export const revisionQuizzes = [
  ...plotQuizzes,
  ...characterQuizzes,
  ...historyQuizzes,
  ...themeQuizzes,
  ...contextQuizzes,
];

export const revisionFlashcards = [
  ...plotFlashcards,
  ...characterFlashcards,
  ...historyFlashcards,
  ...themeFlashcards,
  ...contextFlashcards,
];

export { characterChallenges, timelineChallenges };

// All exercises

export const revisionExercises = [
  ...revisionQuizzes,
  ...revisionFlashcards,
  ...characterChallenges,
  ...timelineChallenges,
];

// Exercise lookup

export const revisionById = Object.fromEntries(
  revisionExercises.map((exercise) => [exercise.id, exercise])
);

export const getRevisionById = (id) => revisionById[id];

// Revision categories

export const revisionCategories = [
  { id: 'all', label: 'Mixed' },
  { id: 'plot', label: 'Plot' },
  { id: 'characters', label: 'Characters' },
  { id: 'history', label: 'History' },
  { id: 'themes', label: 'Themes' },
  { id: 'context', label: 'Context' },
];

// Difficulty levels

export const revisionDifficulties = [
  { id: 'all', label: 'All difficulties' },
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
];

// Activity types

export const revisionActivityTypes = [
  { id: 'quizzes', label: 'Quizzes' },
  { id: 'flashcards', label: 'Flashcards' },
  { id: 'timeline', label: 'Timeline Challenge' },
  { id: 'characters', label: 'Character Challenge' },
];

// Activity datasets

const revisionDatasets = {
  quizzes: revisionQuizzes,
  flashcards: revisionFlashcards,
  timeline: timelineChallenges,
  characters: characterChallenges,
};

// Shared exercise filtering

export function getRevisionExercises({
  activity = 'all',
  category = 'all',
  difficulty = 'all',
  showSpoilers = false,
} = {}) {
  const exercises =
    activity === 'all'
      ? revisionExercises
      : revisionDatasets[activity] ?? [];

  return exercises.filter((exercise) => {
    const matchesCategory =
      category === 'all' || exercise.category === category;

    const matchesDifficulty =
      difficulty === 'all' || exercise.difficulty === difficulty;

    const matchesSpoilerPreference =
      showSpoilers || exercise.spoiler === false;

    return (
      matchesCategory &&
      matchesDifficulty &&
      matchesSpoilerPreference
    );
  });
}

// Filtered exercise count

export function getRevisionCount(filters = {}) {
  return getRevisionExercises(filters).length;
}

// Randomised exercise order (Fisher–Yates shuffle)

export function shuffleRevisionExercises(exercises) {
  const shuffled = [...exercises];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}