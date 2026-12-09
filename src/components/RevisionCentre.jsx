
import { useState, useEffect } from 'react'
import {
  Layers,
  Brain,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  XCircle,
  Trophy,
  RefreshCw
} from 'lucide-react'
import data from '../data/revision.json'

const STORAGE_KEY = 'independence-litkit-progress-v1'

const categories = [
  'All',
  'Characters',
  'History',
  'Themes',
  'Literary Analysis'
]

function loadProgress() {
  const initial = {
    mastered: [],
    bestScore: 0,
    attempts: 0
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    return saved
      ? { ...initial, ...JSON.parse(saved) }
      : initial
  } catch {
    return initial
  }
}

function shuffle(items) {
  const result = [...items]

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }

  return result
}

function ProgressBar({ value }) {
  return (
    <div
      className="h-2 bg-[#e5d7c0] rounded-full
        overflow-hidden"
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full bg-[#56766b] rounded-full
          transition-all duration-300"
        style={{ width: `${value}%` }}
      />
    </div>
  )
}

export default function RevisionCentre() {
  const [mode, setMode] = useState('flashcards')
  const [category, setCategory] = useState('All')
  const [progress, setProgress] = useState(loadProgress)

  const [cardIndex, setCardIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [cardDeck, setCardDeck] = useState(data.flashcards)

  const [quizDeck, setQuizDeck] = useState(
    () => shuffle(data.quiz)
  )

  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(progress)
      )
    } catch {
      // The session remains usable if storage is unavailable.
    }
  }, [progress])

  const card = cardDeck[cardIndex]
  const question = quizDeck[questionIndex]

  const masteredCount = data.flashcards.filter(
    (item) => progress.mastered.includes(item.id)
  ).length

  const masteryPercentage =
    (masteredCount / data.flashcards.length) * 100

  const isMastered =
    progress.mastered.includes(card?.id)

  function resetQuiz(deck) {
    setQuizDeck(shuffle(deck))
    setQuestionIndex(0)
    setSelectedAnswer(null)
    setScore(0)
    setFinished(false)
  }

  function changeCategory(value) {
    setCategory(value)

    const cards = data.flashcards.filter(
      (item) =>
        value === 'All' || item.category === value
    )

    const questions = data.quiz.filter(
      (item) =>
        value === 'All' || item.category === value
    )

    setCardDeck(cards)
    setCardIndex(0)
    setFlipped(false)
    resetQuiz(questions)
  }

  function moveCard(direction) {
    setCardIndex((previous) =>
      (previous + direction + cardDeck.length)
        % cardDeck.length
    )

    setFlipped(false)
  }

  function toggleMastered() {
    setProgress((previous) => ({
      ...previous,
      mastered: previous.mastered.includes(card.id)
        ? previous.mastered.filter((id) => id !== card.id)
        : [...previous.mastered, card.id]
    }))
  }

  function chooseAnswer(index) {
    if (selectedAnswer !== null || finished) return

    setSelectedAnswer(index)

    if (index === question.correct) {
      setScore((previous) => previous + 1)
    }
  }

  function nextQuestion() {
    if (selectedAnswer === null) return

    if (questionIndex === quizDeck.length - 1) {
      const percentage = Math.round(
        (score / quizDeck.length) * 100
      )

      setFinished(true)

      setProgress((previous) => ({
        ...previous,
        attempts: previous.attempts + 1,
        bestScore: Math.max(
          previous.bestScore,
          percentage
        )
      }))
    } else {
      setQuestionIndex((previous) => previous + 1)
      setSelectedAnswer(null)
    }
  }

  function resetProgress() {
    const confirmed = window.confirm(
      'Reset all saved revision progress?'
    )

    if (!confirmed) return

    setProgress({
      mastered: [],
      bestScore: 0,
      attempts: 0
    })

    setCardIndex(0)
    setFlipped(false)
    resetQuiz(quizDeck)
  }

  return (
    <div className="space-y-8">

      {/* Progress dashboard */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <div className="bg-[#fffaf1] border
          border-[#dfd2bf] rounded-lg p-5">

          <Layers size={22} strokeWidth={1.5} />

          <p className="text-xs uppercase tracking-widest
            text-[#92704b] mt-4">
            Flashcards mastered
          </p>

          <p className="font-serif text-4xl my-3">
            {masteredCount}
            <span className="text-xl text-[#846b50]">
              /{data.flashcards.length}
            </span>
          </p>

          <ProgressBar value={masteryPercentage} />
        </div>

        <div className="bg-[#fffaf1] border
          border-[#dfd2bf] rounded-lg p-5">

          <Trophy size={22} strokeWidth={1.5} />

          <p className="text-xs uppercase tracking-widest
            text-[#92704b] mt-4">
            Personal best
          </p>

          <p className="font-serif text-4xl my-3">
            {progress.bestScore}%
          </p>

          <ProgressBar value={progress.bestScore} />
        </div>

        <div className="bg-[#fffaf1] border
          border-[#dfd2bf] rounded-lg p-5">

          <Brain size={22} strokeWidth={1.5} />

          <p className="text-xs uppercase tracking-widest
            text-[#92704b] mt-4">
            Quizzes completed
          </p>

          <p className="font-serif text-4xl my-3">
            {progress.attempts}
          </p>

          <p className="text-xs text-[#846b50]">
            Keep practising.
          </p>
        </div>
      </div>

      {/* Mode selection */}

      <div className="grid grid-cols-2 gap-3">
        {[
          { id: 'flashcards', label: 'Flashcards', icon: Layers },
          { id: 'quiz', label: 'Quiz', icon: Brain }
        ].map((item) => {
          const Icon = item.icon

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              aria-pressed={mode === item.id}
              className={`cursor-pointer rounded-lg border
                p-4 flex items-center justify-center
                gap-3 transition-colors
                ${
                  mode === item.id
                    ? 'bg-[#493526] text-[#fffaf1] border-[#493526]'
                    : 'bg-[#fffaf1] border-[#dfd2bf] hover:bg-[#eee4d3]'
                }`}
            >
              <Icon size={20} />
              {item.label}
            </button>
          )
        })}
      </div>

      {/* Category selection */}

      <div className="flex flex-wrap gap-2">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => changeCategory(item)}
            aria-pressed={category === item}
            className={`cursor-pointer rounded-full border
              px-4 py-2 text-sm transition-colors
              ${
                category === item
                  ? 'bg-[#e5d7c0] border-[#92704b]'
                  : 'bg-[#fffaf1] border-[#dfd2bf] hover:bg-[#eee4d3]'
              }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Flashcard mode */}

      {mode === 'flashcards' && card && (
        <div className="space-y-5">

          <div className="flex justify-between
            items-center text-sm text-[#846b50]">

            <span>
              Card {cardIndex + 1} of {cardDeck.length}
            </span>

            <button
              type="button"
              onClick={() => {
                setCardDeck(shuffle(cardDeck))
                setCardIndex(0)
                setFlipped(false)
              }}
              className="cursor-pointer inline-flex
                items-center gap-2 hover:underline"
            >
              <RefreshCw size={15} />
              Shuffle
            </button>
          </div>

          <button
            type="button"
            onClick={() => setFlipped(!flipped)}
            className={`w-full cursor-pointer rounded-xl
              border border-[#dfd2bf] min-h-72 p-8
              flex flex-col items-center justify-center
              gap-6 transition-colors
              ${
                flipped
                  ? 'bg-[#eee4d3]'
                  : 'bg-[#fffaf1]'
              }`}
          >
            <span className="text-xs uppercase
              tracking-widest text-[#92704b]">
              {card.category} ·
              {flipped ? ' Answer' : ' Question'}
            </span>

            <span className="font-serif text-2xl
              md:text-3xl leading-relaxed">
              {flipped ? card.answer : card.question}
            </span>

            <span className="flex items-center gap-2
              text-sm text-[#846b50]">
              <RotateCw size={16} />
              Click to flip
            </span>
          </button>

          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={() => moveCard(-1)}
              aria-label="Previous flashcard"
              className="cursor-pointer border
                border-[#dfd2bf] bg-[#fffaf1]
                rounded-md p-3 hover:bg-[#eee4d3]"
            >
              <ChevronLeft size={22} />
            </button>

            <button
              type="button"
              onClick={toggleMastered}
              aria-pressed={isMastered}
              className={`flex-1 cursor-pointer
                rounded-md border p-3 text-sm
                flex justify-center items-center gap-2
                ${
                  isMastered
                    ? 'bg-[#dce8da] border-[#56766b] text-[#56766b]'
                    : 'bg-[#fffaf1] border-[#dfd2bf]'
                }`}
            >
              <CheckCircle size={18} />

              {isMastered
                ? 'Mastered — review again'
                : 'Mark as mastered'}
            </button>

            <button
              type="button"
              onClick={() => moveCard(1)}
              aria-label="Next flashcard"
              className="cursor-pointer border
                border-[#dfd2bf] bg-[#fffaf1]
                rounded-md p-3 hover:bg-[#eee4d3]"
            >
              <ChevronRight size={22} />
            </button>
          </div>

          <ProgressBar
            value={
              ((cardIndex + 1) / cardDeck.length) * 100
            }
          />
        </div>
      )}

      {/* Quiz mode */}

      {mode === 'quiz' && !finished && question && (
        <div className="space-y-5">

          <div className="flex justify-between
            text-sm text-[#846b50]">

            <span>
              Question {questionIndex + 1}
              {' '}of {quizDeck.length}
            </span>

            <span>Score: {score}</span>
          </div>

          <ProgressBar
            value={
              ((questionIndex + 1) / quizDeck.length) * 100
            }
          />

          <article className="bg-[#fffaf1] border
            border-[#dfd2bf] rounded-xl p-6 md:p-8">

            <p className="text-xs uppercase tracking-widest
              text-[#92704b] mb-4">
              {question.category}
            </p>

            <h2 className="font-serif text-2xl
              md:text-3xl leading-relaxed mb-8">
              {question.question}
            </h2>

            <div className="space-y-3">
              {question.options.map((option, index) => {
                const answered = selectedAnswer !== null

                const correct =
                  answered && index === question.correct

                const incorrect =
                  answered &&
                  index === selectedAnswer &&
                  index !== question.correct

                return (
                  <button
                    key={index}
                    type="button"
                    disabled={answered}
                    onClick={() => chooseAnswer(index)}
                    className={`w-full text-left rounded-md
                      border p-4 flex items-center
                      justify-between gap-3 transition-colors
                      ${
                        correct
                          ? 'bg-[#dce8da] border-[#56766b]'
                          : incorrect
                            ? 'bg-[#f1dcd4] border-[#a04d40]'
                            : 'bg-[#f5efe3] border-[#dfd2bf]'
                      }
                      ${
                        !answered
                          ? 'cursor-pointer hover:bg-[#eee4d3]'
                          : 'cursor-default'
                      }`}
                  >
                    <span>
                      <span className="text-[#92704b] mr-3">
                        {String.fromCharCode(65 + index)}.
                      </span>
                      {option}
                    </span>

                    {correct && (
                      <CheckCircle
                        size={20}
                        className="shrink-0 text-[#56766b]"
                      />
                    )}

                    {incorrect && (
                      <XCircle
                        size={20}
                        className="shrink-0 text-[#a04d40]"
                      />
                    )}
                  </button>
                )
              })}
            </div>

            {selectedAnswer !== null && (
              <div className="mt-6 border-t
                border-[#dfd2bf] pt-6">

                <h3
                  className={`font-medium mb-3
                    ${
                      selectedAnswer === question.correct
                        ? 'text-[#56766b]'
                        : 'text-[#a04d40]'
                    }`}
                >
                  {selectedAnswer === question.correct
                    ? 'Correct!'
                    : 'Not quite.'}
                </h3>

                <p className="text-sm leading-relaxed">
                  {question.explanation}
                </p>

                <button
                  type="button"
                  onClick={nextQuestion}
                  className="mt-6 w-full cursor-pointer
                    bg-[#493526] text-[#fffaf1]
                    rounded-md p-3 hover:opacity-90"
                >
                  {questionIndex === quizDeck.length - 1
                    ? 'See results'
                    : 'Next question'}
                </button>
              </div>
            )}
          </article>
        </div>
      )}

      {/* Quiz results */}

      {mode === 'quiz' && finished && (
        <article className="bg-[#fffaf1] border
          border-[#dfd2bf] rounded-xl p-10 text-center">

          <Trophy
            size={48}
            strokeWidth={1.3}
            className="mx-auto mb-6 text-[#92704b]"
          />

          <p className="text-xs uppercase tracking-widest
            text-[#92704b] mb-4">
            Quiz complete
          </p>

          <h2 className="font-serif text-6xl mb-4">
            {Math.round((score / quizDeck.length) * 100)}%
          </h2>

          <p className="text-lg mb-6">
            {score} out of {quizDeck.length} correct
          </p>

          <p className="text-sm text-[#846b50] mb-8">
            {score === quizDeck.length
              ? 'Excellent work. Try another category.'
              : 'Revisit the relevant modules and try again.'}
          </p>

          <button
            type="button"
            onClick={() => resetQuiz(quizDeck)}
            className="cursor-pointer bg-[#493526]
              text-[#fffaf1] rounded-md px-6 py-3"
          >
            Try again
          </button>
        </article>
      )}

      {/* Storage controls */}

      <div className="border-t border-[#d7c8b3]
        pt-6 flex flex-wrap items-center
        justify-between gap-4">

        <p className="text-xs text-[#846b50]">
          Revision progress is saved locally when browser
          storage is available. No account is required.
        </p>

        <button
          type="button"
          onClick={resetProgress}
          className="cursor-pointer text-xs
            text-[#846b50] hover:underline"
        >
          Reset progress
        </button>
      </div>
    </div>
  )
}
