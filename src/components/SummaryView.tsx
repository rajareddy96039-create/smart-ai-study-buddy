import React from 'react';
import {
  BookOpenText,
  RefreshCw,
  CheckCircle2,
  Layers,
  AlertCircle,
  Lightbulb,
  FileUp,
} from 'lucide-react';
import { ActiveView, StudySummary } from '../types';

interface SummaryViewProps {
  summary: StudySummary | null;
  hasNotes: boolean;
  isLoading: boolean;
  error: string | null;
  onRegenerate: () => Promise<void>;
  onNavigate: (view: ActiveView) => void;
  onStartQuiz: () => Promise<void>;
  onStartFlashcards: () => Promise<void>;
}

export function SummaryView({
  summary,
  hasNotes,
  isLoading,
  error,
  onRegenerate,
  onNavigate,
  onStartQuiz,
  onStartFlashcards,
}: SummaryViewProps) {
  if (!hasNotes && !summary) {
    return (
      <div className="rounded-2xl border border-sky-100 bg-white p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
          <BookOpenText className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-xl font-bold text-slate-900">
          No Study Notes Loaded Yet
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
          Upload a PDF or TXT file, paste your notes, or choose a sample topic to generate a structured AI summary.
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            {summary ? summary.title : 'AI Notes Summary'}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500">
            <span>Easy-to-understand overview, key points, and simple explanations</span>
            {summary?.generatedAt && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Updated{' '}
                  {new Date(summary.generatedAt).toLocaleTimeString(undefined, {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={isLoading || !hasNotes}
            onClick={() => void onRegenerate()}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{isLoading ? 'Generating...' : summary ? 'Regenerate Summary' : 'Generate Summary'}</span>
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
            onClick={() => void onRegenerate()}
            className="text-xs font-semibold text-rose-900 underline whitespace-nowrap shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {isLoading && (
        <div className="space-y-4" aria-busy="true" aria-label="Generating AI summary">
          <div className="rounded-2xl border border-sky-100 bg-white p-6 space-y-3 animate-pulse">
            <div className="h-5 w-44 rounded bg-sky-100" />
            <div className="h-4 w-full rounded bg-slate-100" />
            <div className="h-4 w-5/6 rounded bg-slate-100" />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-sky-100 bg-white p-6 h-48 animate-pulse" />
            <div className="rounded-2xl border border-sky-100 bg-white p-6 h-48 animate-pulse" />
          </div>
        </div>
      )}

      {!isLoading && !summary && hasNotes && !error && (
        <div className="rounded-2xl border border-sky-100 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">Ready to summarize your notes</p>
          <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
            Click Generate Summary to extract key points and plain-English explanations from your loaded study material.
          </p>
          <button
            type="button"
            onClick={() => void onRegenerate()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors"
          >
            <BookOpenText className="h-4 w-4" aria-hidden="true" />
            <span>Generate AI Summary</span>
          </button>
        </div>
      )}

      {!isLoading && summary && (
        <div className="space-y-6">
          {/* Plain-English Overview */}
          <section className="rounded-2xl border border-sky-100 bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              In Simple Terms
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-slate-700 max-w-[75ch]">
              {summary.overview}
            </p>
          </section>

          {/* Key Points */}
          <section className="rounded-2xl border border-sky-100 bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Important Key Points
            </h2>
            <ol className="mt-4 divide-y divide-slate-100">
              {summary.keyPoints.map((point, index) => (
                <li key={index} className="flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0">
                  <span className="font-mono text-xs font-semibold text-sky-700 bg-sky-50 border border-sky-100 rounded-lg px-2 py-1 tabular-nums shrink-0 mt-0.5">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <p className="text-sm sm:text-base leading-relaxed text-slate-700">{point}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Difficult Topics Explained Simply */}
          <section className="space-y-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Difficult Topics Explained Simply
              </h2>
              <p className="text-sm text-slate-500">
                Complex terms broken down into everyday language.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {summary.simpleExplanations.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-sky-100 bg-white p-5 flex flex-col justify-between"
                >
                  <div>
                    <h3 className="font-display text-base font-semibold text-sky-900">
                      {item.concept}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.simpleExplanation}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Study Tips + Next Actions */}
          <section className="rounded-2xl border border-sky-200 bg-sky-50/70 p-6 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex items-center gap-2 text-sm font-semibold text-sky-900">
                <Lightbulb className="h-4 w-4 text-sky-600 shrink-0" aria-hidden="true" />
                <span>Recommended Study Focus</span>
              </div>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {summary.studyTips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-sky-600 font-semibold" aria-hidden="true">
                      •
                    </span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => void onStartQuiz()}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Take Quiz</span>
              </button>
              <button
                type="button"
                onClick={() => void onStartFlashcards()}
                className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-white px-4 py-2.5 text-sm font-semibold text-sky-800 hover:bg-sky-50 transition-colors whitespace-nowrap shrink-0"
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>Practice Flashcards</span>
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
