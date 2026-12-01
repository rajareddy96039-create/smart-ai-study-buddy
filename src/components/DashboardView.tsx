import React from 'react';
import {
  FileUp,
  BookOpenText,
  CheckCircle2,
  Layers,
  ArrowRight,
  RotateCcw,
  Award,
  TrendingUp,
} from 'lucide-react';
import { ActiveView, QuizSessionResult, StudyProgressStats } from '../types';
import { SAMPLE_NOTES, SampleNote } from '../data/sampleNotes';

interface DashboardViewProps {
  stats: StudyProgressStats;
  quizHistory: QuizSessionResult[];
  hasNotes: boolean;
  hasSummary: boolean;
  hasQuiz: boolean;
  hasFlashcards: boolean;
  noteTitle: string;
  onNavigate: (view: ActiveView) => void;
  onSelectSample: (sample: SampleNote) => void;
  onReviewQuizResult: (result: QuizSessionResult) => void;
  onResetProgress: () => void;
}

export function DashboardView({
  stats,
  quizHistory,
  hasNotes,
  hasSummary,
  hasQuiz,
  hasFlashcards,
  noteTitle,
  onNavigate,
  onSelectSample,
  onReviewQuizResult,
  onResetProgress,
}: DashboardViewProps) {
  const milestones = [
    { label: 'Study Notes Loaded', done: hasNotes, target: 'notes' as ActiveView },
    { label: 'AI Summary Generated', done: hasSummary, target: 'summary' as ActiveView },
    { label: 'Quiz Completed', done: stats.totalQuizzesCompleted > 0, target: 'quiz' as ActiveView },
    { label: 'Flashcards Studied', done: stats.totalFlashcardsStudied > 0, target: 'flashcards' as ActiveView },
  ];
  const completedSteps = milestones.filter((m) => m.done).length;
  const progressPercent = Math.round((completedSteps / milestones.length) * 100);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Study Dashboard
          </h1>
          <p className="mt-1 text-sm sm:text-base text-slate-600">
            Track your quiz performance, study progress, and active learning materials.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('notes')}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <FileUp className="h-4 w-4" aria-hidden="true" />
            <span>{hasNotes ? 'Update Notes' : 'Upload Study Notes'}</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Strip */}
      <section aria-label="Study metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-sky-100 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Quizzes Completed</span>
            <CheckCircle2 className="h-4 w-4 text-sky-600" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {stats.totalQuizzesCompleted}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.totalQuizzesCompleted === 0
              ? 'Complete a quiz to log results'
              : 'Submitted across your study sessions'}
          </p>
        </div>

        <div className="rounded-2xl border border-sky-100 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Latest Quiz Score</span>
            <Award className="h-4 w-4 text-sky-600" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {stats.latestQuizScore !== null ? `${stats.latestQuizScore}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {stats.latestQuizCorrect !== null && stats.latestQuizTotal !== null
              ? `${stats.latestQuizCorrect} of ${stats.latestQuizTotal} correct answers`
              : 'No quiz completed yet'}
          </p>
        </div>

        <div className="rounded-2xl border border-sky-100 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Average Accuracy</span>
            <TrendingUp className="h-4 w-4 text-sky-600" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {stats.averageScore !== null ? `${stats.averageScore}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.averageScore !== null
              ? stats.averageScore >= 80
                ? 'Strong mastery across topics'
                : 'Keep practicing weak concepts'
              : 'Calculated after your first quiz'}
          </p>
        </div>

        <div className="rounded-2xl border border-sky-100 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Flashcards Mastered</span>
            <Layers className="h-4 w-4 text-sky-600" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {stats.flashcardsMasteredCount}
            {stats.totalFlashcardsStudied > 0 ? (
              <span className="text-lg font-medium text-slate-400">
                {' '}
                / {stats.totalFlashcardsStudied}
              </span>
            ) : null}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.totalFlashcardsStudied > 0
              ? 'Cards marked as mastered'
              : 'Flip flashcards to track recall'}
          </p>
        </div>
      </section>

      {/* Study Progress & Quick Workflow */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-sky-100 bg-white p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Session Study Progress
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                {hasNotes
                  ? `Working on: ${noteTitle || 'Uploaded Study Notes'}`
                  : 'Complete each step to turn your notes into active recall.'}
              </p>
            </div>
            <span className="font-mono text-sm font-semibold text-sky-700 tabular-nums">
              {progressPercent}%
            </span>
          </div>

          <div
            className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-sky-100"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Study session completion progress"
          >
            <div
              className="h-full rounded-full bg-sky-600 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="mt-6 divide-y divide-slate-100">
            {milestones.map((step, index) => (
              <div key={step.label} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-semibold tabular-nums ${
                      step.done
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-sky-50 text-sky-700 border border-sky-100'
                    }`}
                  >
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-slate-900">{step.label}</p>
                    <p className="text-xs text-slate-500">
                      {step.done ? 'Completed' : 'Pending'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(step.target)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                >
                  <span>{step.done ? 'Open' : 'Start'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Tools / Sample Notes */}
        <div className="lg:col-span-5 rounded-2xl border border-sky-100 bg-white p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {hasNotes ? 'Study Tools' : 'Try Sample Study Notes'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {hasNotes
                ? 'Jump straight into summarizing, quizzing, or reviewing flashcards for your current notes.'
                : 'No notes uploaded yet? Load a curated sample note set to test all AI study tools right away.'}
            </p>

            {hasNotes ? (
              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('summary')}
                  className="w-full flex items-center justify-between rounded-xl border border-sky-100 bg-sky-50/50 px-4 py-3 text-left hover:bg-sky-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                >
                  <span className="flex items-center gap-3">
                    <BookOpenText className="h-4 w-4 text-sky-600 shrink-0" aria-hidden="true" />
                    <span className="text-sm font-semibold text-slate-900">
                      {hasSummary ? 'View AI Summary' : 'Generate AI Summary'}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('quiz')}
                  className="w-full flex items-center justify-between rounded-xl border border-sky-100 bg-sky-50/50 px-4 py-3 text-left hover:bg-sky-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                >
                  <span className="flex items-center gap-3">
                    <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0" aria-hidden="true" />
                    <span className="text-sm font-semibold text-slate-900">
                      {hasQuiz ? 'Open Practice Quiz' : 'Create Practice Quiz'}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('flashcards')}
                  className="w-full flex items-center justify-between rounded-xl border border-sky-100 bg-sky-50/50 px-4 py-3 text-left hover:bg-sky-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                >
                  <span className="flex items-center gap-3">
                    <Layers className="h-4 w-4 text-sky-600 shrink-0" aria-hidden="true" />
                    <span className="text-sm font-semibold text-slate-900">
                      {hasFlashcards ? 'Study Flashcards' : 'Generate Flashcards'}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-2.5">
                {SAMPLE_NOTES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => onSelectSample(sample)}
                    className="w-full flex items-center justify-between rounded-xl border border-sky-100 bg-sky-50/40 px-4 py-3 text-left hover:bg-sky-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="text-xs font-medium text-sky-700">{sample.subject}</p>
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {sample.title}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-sky-600 shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quiz History */}
      <section className="rounded-2xl border border-sky-100 bg-white p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Recent Quiz History
            </h2>
            <p className="text-sm text-slate-500">
              Review past quiz scores, answers, and AI explanations.
            </p>
          </div>
          {quizHistory.length > 0 && (
            <button
              type="button"
              onClick={onResetProgress}
              className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear History</span>
            </button>
          )}
        </div>

        {quizHistory.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-sky-200 bg-sky-50/40 px-6 py-10 text-center">
            <p className="text-sm font-semibold text-slate-900">No completed quizzes yet</p>
            <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
              Upload your notes or choose a sample topic, then generate a 5, 10, or 20 question quiz to see your scores here.
            </p>
            <button
              type="button"
              onClick={() => onNavigate(hasNotes ? 'quiz' : 'notes')}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{hasNotes ? 'Start First Quiz' : 'Add Study Notes'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-4">Study Topic</th>
                  <th className="py-2.5 px-4">Questions</th>
                  <th className="py-2.5 px-4">Score</th>
                  <th className="py-2.5 px-4">Completed</th>
                  <th className="py-2.5 pl-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {quizHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-sky-50/40 transition-colors">
                    <td className="py-3 pr-4 font-medium text-slate-900 max-w-xs truncate">
                      {item.noteTitle}
                    </td>
                    <td className="py-3 px-4 text-slate-600 tabular-nums">
                      {item.correctCount} / {item.questionCount}
                    </td>
                    <td className="py-3 px-4 font-semibold tabular-nums">
                      <span
                        className={
                          item.scorePercent >= 75
                            ? 'text-emerald-700'
                            : item.scorePercent >= 50
                              ? 'text-amber-700'
                              : 'text-rose-700'
                        }
                      >
                        {item.scorePercent}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap tabular-nums">
                      {new Date(item.completedAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 pl-4 text-right">
                      <button
                        type="button"
                        onClick={() => onReviewQuizResult(item)}
                        className="text-xs font-semibold text-sky-700 hover:text-sky-900 hover:underline whitespace-nowrap shrink-0"
                      >
                        Review Answers
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
