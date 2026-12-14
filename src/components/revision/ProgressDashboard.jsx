import { Brain, Layers, CalendarDays, Users } from 'lucide-react';

function ProgressBar({ value, label }) {
  return <div className="revision-progress-track" role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
    <div className="revision-progress-fill" style={{ width: `${value}%` }} />
  </div>;
}
function PerformanceCard({ label, icon: Icon, stats, outcome = 'Accuracy' }) {
  const accuracy = stats.totalAnswered > 0 ? Math.round(stats.totalCorrect / stats.totalAnswered * 100) : null;
  return <article className="revision-stat-card">
    <div className="revision-stat-heading"><Icon size={18} strokeWidth={1.6} /><h3>{label}</h3></div>
    <strong className="revision-stat-value">{stats.sessionsCompleted}</strong><p>Completed sessions</p>
    <dl><div><dt>Best session</dt><dd>{stats.sessionsCompleted ? `${stats.bestScore}%` : '—'}</dd></div>
      <div><dt>{outcome}</dt><dd>{accuracy === null ? '—' : `${accuracy}%`}</dd></div></dl>
  </article>;
}
export default function ProgressDashboard({ progress, exercises, flashcards }) {
  const completed = new Set(progress.completedIds);
  const mastered = new Set(progress.flashcards.masteredIds);
  const reviewed = new Set(progress.flashcards.reviewedIds);
  const completedCount = exercises.filter(item => completed.has(item.id)).length;
  const masteredCount = flashcards.filter(item => mastered.has(item.id)).length;
  const reviewedCount = flashcards.filter(item => reviewed.has(item.id)).length;
  const coverage = exercises.length ? completedCount / exercises.length * 100 : 0;
  const mastery = flashcards.length ? masteredCount / flashcards.length * 100 : 0;
  return <section className="revision-dashboard" aria-labelledby="revision-progress-title">
    <div className="revision-dashboard-overview">
      <div><h2 id="revision-progress-title">Your progress</h2><p>Unique exercises attempted or reviewed, across the full question bank.</p></div>
      <strong className="revision-stat-value">{completedCount} / {exercises.length}</strong>
      <div className="revision-dashboard-meter"><ProgressBar value={coverage} label="Overall exercise coverage" /><span>{Math.round(coverage)}%</span></div>
    </div>
    <div className="revision-dashboard-grid">
      <PerformanceCard label="Quizzes" icon={Brain} stats={progress.quizzes} />
      <article className="revision-stat-card">
        <div className="revision-stat-heading"><Layers size={18} strokeWidth={1.6} /><h3>Flashcards</h3></div>
        <strong className="revision-stat-value">{masteredCount} / {flashcards.length}</strong><p>Marked as mastered</p>
        <ProgressBar value={mastery} label="Flashcard mastery" />
        <dl><div><dt>Reviewed</dt><dd>{reviewedCount}</dd></div></dl>
      </article>
      <PerformanceCard label="Timeline" icon={CalendarDays} stats={progress.timeline} outcome="Solved independently" />
      <PerformanceCard label="Characters" icon={Users} stats={progress.characters} />
    </div>
  </section>;
}
