import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  RefreshCw,
  AlertCircle,
  FileUp,
  Award,
} from 'lucide-react';
import { ActiveView, QuizQuestion, QuizSessionResult } from '../types';

interface QuizViewProps {
  quizTitle: string;
  questions: QuizQuestion[];
  questionCount: 5 | 10 | 20;
  hasNotes: boolean;
  isLoading: boolean;
  error: string | null;
  reviewResult: QuizSessionResult | null;
  onChangeQuestionCount: (count: 5 | 10 | 20) => void;
  onGenerateQuiz: (count: 5 | 10 | 20) => Promise<void>;
  onCompleteQuiz: (result: Omit<QuizSessionResult, 'id' | 'completedAt'>) => void;
  onClearReview: () => void;
  onNavigate: (view: ActiveView) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function QuizView({
  quizTitle,
  questions,
  questionCount,
  hasNotes,
  isLoading,
  error,
  reviewResult,
  onChangeQuestionCount,
  onGenerateQuiz,
  onCompleteQuiz,
  onClearReview,
  onNavigate,
}: QuizViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);

  // Reset local quiz progress when a new set of questions loads
  useEffect(() => {
    setCurrentIndex(0);
    setSelectedAnswers(new Array(questions.length).fill(-1));
    setSubmitted(false);
  }, [questions]);

  // If reviewing a historical quiz result from Dashboard
  if (reviewResult) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              type="button"
              onClick={() => {
                onClearReview();
                onNavigate('dashboard');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 mb-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Dashboard</span>
            </button>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {reviewResult.noteTitle}
            </h1>
            <p className="mt-1 text-sm text-slate-500 tabular-nums">
              Completed{' '}
              {new Date(reviewResult.completedAt).toLocaleString(undefined, {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={onClearReview}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>Open Current Quiz</span>
          </button>
        </div>

        <ResultsBreakdown
          title={reviewResult.noteTitle}
          questions={reviewResult.questions}
          userAnswers={reviewResult.userAnswers}
          correctCount={reviewResult.correctCount}
          scorePercent={reviewResult.scorePercent}
        />
      </div>
    );
  }

  if (!hasNotes && questions.length === 0) {
    return (
      <div className="rounded-2xl border border-sky-100 bg-white p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-xl font-bold text-slate-900">
          No Study Notes Loaded Yet
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
          Add your study notes or load a sample topic first, then generate a 5, 10, or 20 question interactive quiz.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('notes')}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
        >
          <FileUp className="h-4 w-4" aria-hidden="true" />
          <span>Go to Upload &amp; Notes</span>
        </button>
      </div>
    );
  }

  const answeredCount = selectedAnswers.filter((ans) => ans !== -1).length;
  const allAnswered = questions.length > 0 && answeredCount === questions.length;
  const currentQuestion = questions[currentIndex];

  const handleSelectOption = (optionIndex: number) => {
    if (submitted) return;
    setSelectedAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = optionIndex;
      return next;
    });
  };

  const handleSubmitQuiz = () => {
    if (!allAnswered || submitted) return;
    const correctCount = questions.reduce(
      (acc, q, idx) => (selectedAnswers[idx] === q.correctIndex ? acc + 1 : acc),
      0
    );
    const scorePercent = Math.round((correctCount / questions.length) * 100);
    setSubmitted(true);
    onCompleteQuiz({
      noteTitle: quizTitle || 'Practice Quiz',
      questionCount: questions.length,
      correctCount,
      scorePercent,
      questions,
      userAnswers: selectedAnswers,
    });
  };

  const handleRetake = () => {
    setSelectedAnswers(new Array(questions.length).fill(-1));
    setCurrentIndex(0);
    setSubmitted(false);
  };

  const correctCount = submitted
    ? questions.reduce(
        (acc, q, idx) => (selectedAnswers[idx] === q.correctIndex ? acc + 1 : acc),
        0
      )
    : 0;
  const scorePercent =
    submitted && questions.length > 0
      ? Math.round((correctCount / questions.length) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Quiz Top Controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            {questions.length > 0 ? quizTitle : 'Interactive Quiz'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Answer one question at a time and submit to view your score and explanations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div
            className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1"
            role="group"
            aria-label="Select number of quiz questions"
          >
            {([5, 10, 20] as const).map((count) => (
              <button
                key={count}
                type="button"
                disabled={isLoading}
                onClick={() => onChangeQuestionCount(count)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                  questionCount === count
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 hover:bg-sky-50 hover:text-slate-900'
                }`}
              >
                {count} Questions
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={isLoading || !hasNotes}
            onClick={() => void onGenerateQuiz(questionCount)}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>
              {isLoading
                ? 'Generating Quiz...'
                : questions.length > 0
                  ? 'New Quiz'
                  : 'Generate Quiz'}
            </span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 text-rose-600 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => void onGenerateQuiz(questionCount)}
            className="text-xs font-semibold text-rose-900 underline whitespace-nowrap shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {isLoading && (
        <div className="rounded-2xl border border-sky-100 bg-white p-8 space-y-5 animate-pulse" aria-busy="true">
          <div className="flex items-center justify-between">
            <div className="h-4 w-32 rounded bg-sky-100" />
            <div className="h-4 w-24 rounded bg-slate-100" />
          </div>
          <div className="h-6 w-3/4 rounded bg-slate-100" />
          <div className="space-y-3 pt-2">
            <div className="h-14 w-full rounded-xl bg-sky-50" />
            <div className="h-14 w-full rounded-xl bg-sky-50" />
            <div className="h-14 w-full rounded-xl bg-sky-50" />
            <div className="h-14 w-full rounded-xl bg-sky-50" />
          </div>
        </div>
      )}

      {!isLoading && questions.length === 0 && !error && hasNotes && (
        <div className="rounded-2xl border border-sky-100 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">Ready to test your knowledge</p>
          <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
            Choose 5, 10, or 20 questions above and click Generate Quiz to start your practice session.
          </p>
          <button
            type="button"
            onClick={() => void onGenerateQuiz(questionCount)}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Generate {questionCount}-Question Quiz</span>
          </button>
        </div>
      )}

      {/* Active One-Question-at-a-Time Stage */}
      {!isLoading && questions.length > 0 && !submitted && currentQuestion && (
        <div className="space-y-5">
          {/* Progress & Question Navigator */}
          <div className="rounded-2xl border border-sky-100 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500">
              <span className="font-mono text-sky-800 font-semibold tabular-nums">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <div className="flex items-center gap-2">
                <span>{currentQuestion.topic}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {answeredCount} of {questions.length} answered
                </span>
              </div>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-sky-100">
              <div
                className="h-full rounded-full bg-sky-600 transition-all duration-200"
                style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
              />
            </div>

            {/* Question Step Buttons */}
            <div className="mt-4 flex flex-wrap gap-1.5" role="navigation" aria-label="Question navigator">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const isAnswered = selectedAnswers[idx] !== -1;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Go to question ${idx + 1}${isAnswered ? ', answered' : ''}`}
                    className={`h-8 min-w-8 px-2 rounded-lg font-mono text-xs font-semibold tabular-nums transition-colors ${
                      isCurrent
                        ? 'bg-sky-600 text-white'
                        : isAnswered
                          ? 'bg-sky-100 text-sky-900 hover:bg-sky-200'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Single Question Card */}
          <div className="rounded-2xl border border-sky-100 bg-white p-6 sm:p-8">
            <h2 className="font-display text-lg sm:text-xl font-semibold leading-snug text-slate-900">
              {currentQuestion.question}
            </h2>

            <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answer options">
              {currentQuestion.options.map((option, optIdx) => {
                const isSelected = selectedAnswers[currentIndex] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`w-full flex items-center gap-4 rounded-xl border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                      isSelected
                        ? 'border-sky-600 bg-sky-50/80 ring-1 ring-sky-600'
                        : 'border-slate-200 bg-white hover:border-sky-300 hover:bg-sky-50/30'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                        isSelected
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {OPTION_LETTERS[optIdx]}
                    </span>
                    <span className="text-sm sm:text-base text-slate-800 leading-snug">
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Navigation Footer */}
            <div className="mt-8 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </button>

              <div className="flex items-center gap-3">
                {currentIndex < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Next Question</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (!allAnswered) {
                        const firstMissing = selectedAnswers.findIndex((a) => a === -1);
                        if (firstMissing !== -1) setCurrentIndex(firstMissing);
                        return;
                      }
                      handleSubmitQuiz();
                    }}
                    className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 ${
                      allAnswered
                        ? 'bg-emerald-600 hover:bg-emerald-700 shadow-sm'
                        : 'bg-sky-600 hover:bg-sky-700'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {allAnswered
                        ? 'Submit Quiz'
                        : `Jump to Unanswered (${questions.length - answeredCount} left)`}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Submitted Results & Explanations */}
      {!isLoading && questions.length > 0 && submitted && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-white px-4 py-2.5 text-sm font-semibold text-sky-800 hover:bg-sky-50 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Retake This Quiz</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <span>View Dashboard</span>
              </button>
            </div>
          </div>

          <ResultsBreakdown
            title={quizTitle}
            questions={questions}
            userAnswers={selectedAnswers}
            correctCount={correctCount}
            scorePercent={scorePercent}
          />
        </div>
      )}
    </div>
  );
}

interface ResultsBreakdownProps {
  title: string;
  questions: QuizQuestion[];
  userAnswers: number[];
  correctCount: number;
  scorePercent: number;
}

function ResultsBreakdown({
  questions,
  userAnswers,
  correctCount,
  scorePercent,
}: ResultsBreakdownProps) {
  const feedbackMessage =
    scorePercent >= 85
      ? 'Excellent mastery of your study notes.'
      : scorePercent >= 65
        ? 'Solid understanding. Review the highlighted explanations below.'
        : 'Good effort. Read through the explanations and try a quick flashcard review.';

  return (
    <div className="space-y-6">
      {/* Score Summary Card */}
      <div className="rounded-2xl border border-sky-200 bg-white p-6 sm:p-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <Award className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Final Quiz Score</p>
            <h2 className="mt-1 font-display text-3xl font-bold text-slate-900 tabular-nums">
              {scorePercent}%{' '}
              <span className="text-lg font-medium text-slate-500">
                ({correctCount} of {questions.length} correct)
              </span>
            </h2>
            <p className="mt-1 text-sm text-slate-600">{feedbackMessage}</p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-sm tabular-nums shrink-0">
          <div>
            <p className="text-xs text-slate-500">Correct</p>
            <p className="font-display text-xl font-bold text-emerald-700">{correctCount}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Incorrect</p>
            <p className="font-display text-xl font-bold text-rose-700">
              {questions.length - correctCount}
            </p>
          </div>
        </div>
      </div>

      {/* Answer Review List */}
      <div className="space-y-4">
        <h3 className="font-display text-lg font-semibold text-slate-900">
          Answer Review &amp; Explanations
        </h3>

        {questions.map((q, idx) => {
          const userChoice = userAnswers[idx];
          const isCorrect = userChoice === q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-2xl border border-sky-100 bg-white p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-slate-700 tabular-nums">
                    Question {idx + 1}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{q.topic}</span>
                </div>

                <div
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                    isCorrect ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Correct</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Incorrect</span>
                    </>
                  )}
                </div>
              </div>

              <p className="font-display text-base font-semibold text-slate-900">
                {q.question}
              </p>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const isThisCorrect = optIdx === q.correctIndex;
                  const isThisUserChoice = optIdx === userChoice;

                  let styleClass = 'border-slate-200 bg-slate-50/40 text-slate-700';
                  let statusLabel = '';

                  if (isThisCorrect) {
                    styleClass = 'border-emerald-300 bg-emerald-50 text-emerald-950 font-medium';
                    statusLabel = 'Correct answer';
                  } else if (isThisUserChoice && !isThisCorrect) {
                    styleClass = 'border-rose-300 bg-rose-50 text-rose-950';
                    statusLabel = 'Your answer';
                  }

                  return (
                    <div
                      key={optIdx}
                      className={`rounded-xl border px-3.5 py-2.5 text-sm flex items-start justify-between gap-2 ${styleClass}`}
                    >
                      <span>
                        <span className="font-mono font-semibold mr-2">
                          {OPTION_LETTERS[optIdx]}.
                        </span>
                        {opt}
                      </span>
                      {statusLabel && (
                        <span className="text-xs font-semibold whitespace-nowrap shrink-0">
                          {statusLabel}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="rounded-xl bg-sky-50/70 border border-sky-100 px-4 py-3 text-sm text-slate-700">
                <span className="font-semibold text-sky-900">Explanation: </span>
                {q.explanation}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
