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

    const count = value => Number.isSafeInteger(value) && value >= 0 ? Math.min(value, Number.MAX_SAFE_INTEGER - 1) : 0;
    const activity = value => {
      const totalAnswered = count(value?.totalAnswered);
      return {
        sessionsCompleted: count(value?.sessionsCompleted),
        bestScore: Math.min(100, count(value?.bestScore)),
        totalAnswered,
        totalCorrect: Math.min(totalAnswered, count(value?.totalCorrect)),
      };
    };
    const ids = value => Array.isArray(value)
      ? [...new Set(value.filter(id => typeof id === 'string' && id.trim()))]
      : [];
    return {
      ...initial,
      quizzes: activity(saved.quizzes),
      timeline: activity(saved.timeline),
      characters: activity(saved.characters),
      flashcards: {
        masteredIds: ids(saved.flashcards?.masteredIds),
        reviewedIds: ids(saved.flashcards?.reviewedIds),
      },
      completedIds: ids(saved.completedIds),
      lastUpdated: typeof saved.lastUpdated === 'string' && Number.isFinite(Date.parse(saved.lastUpdated)) ? saved.lastUpdated : null,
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
