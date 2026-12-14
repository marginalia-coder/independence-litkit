const STORAGE_KEY = 'independence-litkit-progress-v2';

// Default activity statistics

function createActivityProgress() {
  return {
    sessionsCompleted: 0,
    bestScore: 0,
    totalAnswered: 0,
    totalCorrect: 0,
  };
}

// Default progress structure

export function createRevisionProgress() {
  return {
    version: 2,

    quizzes: createActivityProgress(),
    timeline: createActivityProgress(),
    characters: createActivityProgress(),

    flashcards: {
      masteredIds: [],
      reviewedIds: [],
    },

    completedIds: [],
    lastUpdated: null,
  };
}

// Read saved progress

export function readRevisionProgress() {
  const initial = createRevisionProgress();

  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) return initial;

    const saved = JSON.parse(raw);

    if (saved?.version !== 2) return initial;

    return {
      ...initial,
      ...saved,

      quizzes: {
        ...initial.quizzes,
        ...saved.quizzes,
      },

      timeline: {
        ...initial.timeline,
        ...saved.timeline,
      },

      characters: {
        ...initial.characters,
        ...saved.characters,
      },

      flashcards: {
        masteredIds: Array.isArray(
          saved.flashcards?.masteredIds
        )
          ? saved.flashcards.masteredIds
          : [],

        reviewedIds: Array.isArray(
          saved.flashcards?.reviewedIds
        )
          ? saved.flashcards.reviewedIds
          : [],
      },

      completedIds: Array.isArray(saved.completedIds)
        ? saved.completedIds
        : [],
    };
  } catch {
    return initial;
  }
}

// Save progress

export function writeRevisionProgress(progress) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(progress)
    );

    return true;
  } catch {
    return false;
  }
}

// Record a completed exercise

export function recordRevisionAnswer(
  progress,
  activity,
  exerciseId,
  correct
) {
  if (
    !['quizzes', 'timeline', 'characters'].includes(activity)
  ) {
    return progress;
  }

  return {
    ...progress,

    [activity]: {
      ...progress[activity],

      totalAnswered:
        progress[activity].totalAnswered + 1,

      totalCorrect:
        progress[activity].totalCorrect + (correct ? 1 : 0),
    },

    completedIds: [
      ...new Set([
        ...progress.completedIds,
        exerciseId,
      ]),
    ],

    lastUpdated: new Date().toISOString(),
  };
}

// Record a completed session

export function recordRevisionSession(
  progress,
  activity,
  score,
  total
) {
  if (
    !['quizzes', 'timeline', 'characters'].includes(activity) ||
    total <= 0
  ) {
    return progress;
  }

  const percentage = Math.round((score / total) * 100);

  return {
    ...progress,

    [activity]: {
      ...progress[activity],

      sessionsCompleted:
        progress[activity].sessionsCompleted + 1,

      bestScore: Math.max(
        progress[activity].bestScore,
        percentage
      ),
    },

    lastUpdated: new Date().toISOString(),
  };
}

// Record a reviewed flashcard

export function recordFlashcardReview(progress, cardId) {
  return {
    ...progress,

    flashcards: {
      ...progress.flashcards,

      reviewedIds: [
        ...new Set([
          ...progress.flashcards.reviewedIds,
          cardId,
        ]),
      ],
    },

    completedIds: [
      ...new Set([
        ...progress.completedIds,
        cardId,
      ]),
    ],

    lastUpdated: new Date().toISOString(),
  };
}

// Toggle flashcard mastery

export function toggleFlashcardMastery(progress, cardId) {
  const mastered = progress.flashcards.masteredIds;

  return {
    ...progress,

    flashcards: {
      ...progress.flashcards,

      masteredIds: mastered.includes(cardId)
        ? mastered.filter((id) => id !== cardId)
        : [...mastered, cardId],
    },

    lastUpdated: new Date().toISOString(),
  };
}

// Reset saved progress

export function resetRevisionProgress() {
  const initial = createRevisionProgress();

  writeRevisionProgress(initial);

  return initial;
}
