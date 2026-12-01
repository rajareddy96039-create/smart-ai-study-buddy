import React, { useEffect, useState } from 'react';
import {
  Layers,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  RefreshCw,
  Check,
  RotateCcw,
  AlertCircle,
  FileUp,
} from 'lucide-react';
import { ActiveView, Flashcard } from '../types';

interface FlashcardsViewProps {
  deckTitle: string;
  flashcards: Flashcard[];
  masteredIds: number[];
  hasNotes: boolean;
  isLoading: boolean;
  error: string | null;
  onGenerateFlashcards: () => Promise<void>;
  onToggleMastered: (cardId: number, mastered: boolean) => void;
  onNavigate: (view: ActiveView) => void;
}

export function FlashcardsView({
  deckTitle,
  flashcards,
  masteredIds,
  hasNotes,
  isLoading,
  error,
  onGenerateFlashcards,
  onToggleMastered,
  onNavigate,
}: FlashcardsViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [flashcards]);

  useEffect(() => {
    if (flashcards.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.key === 'ArrowRight') {
        setIsFlipped(false);
        setCurrentIndex((prev) => Math.min(flashcards.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setIsFlipped(false);
        setCurrentIndex((prev) => Math.max(0, prev - 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [flashcards.length]);

  if (!hasNotes && flashcards.length === 0) {
    return (
      <div className="rounded-2xl border border-sky-100 bg-white p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
          <Layers className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-xl font-bold text-slate-900">
          No Study Notes Loaded Yet
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
          Upload a PDF or TXT file, paste your notes, or choose a sample topic to generate active-recall flashcards.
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

  const currentCard = flashcards[currentIndex];
  const isCurrentMastered = currentCard ? masteredIds.includes(currentCard.id) : false;

  const goPrev = () => {
    if (currentIndex === 0) return;
    setIsFlipped(false);
    setCurrentIndex((i) => i - 1);
  };

  const goNext = () => {
    if (currentIndex >= flashcards.length - 1) return;
    setIsFlipped(false);
    setCurrentIndex((i) => i + 1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            {flashcards.length > 0 ? deckTitle : 'Flashcards'}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <span>Click a card or press Space to flip</span>
            {flashcards.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {masteredIds.length} of {flashcards.length} mastered
                </span>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          disabled={isLoading || !hasNotes}
          onClick={() => void onGenerateFlashcards()}
          className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>
            {isLoading
              ? 'Generating Cards...'
              : flashcards.length > 0
                ? 'Regenerate Deck'
                : 'Generate Flashcards'}
          </span>
        </button>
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
            onClick={() => void onGenerateFlashcards()}
            className="text-xs font-semibold text-rose-900 underline whitespace-nowrap shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {isLoading && (
        <div className="rounded-2xl border border-sky-100 bg-white p-10 h-80 animate-pulse flex flex-col items-center justify-center gap-4">
          <div className="h-4 w-28 rounded bg-sky-100" />
          <div className="h-6 w-2/3 rounded bg-slate-100" />
          <div className="h-4 w-40 rounded bg-slate-100" />
        </div>
      )}

      {!isLoading && flashcards.length === 0 && !error && hasNotes && (
        <div className="rounded-2xl border border-sky-100 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">Ready to build your flashcard deck</p>
          <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
            Generate question-and-answer flashcards from your loaded notes for quick active recall practice.
          </p>
          <button
            type="button"
            onClick={() => void onGenerateFlashcards()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors"
          >
            <Layers className="h-4 w-4" aria-hidden="true" />
            <span>Generate Flashcards</span>
          </button>
        </div>
      )}

      {!isLoading && currentCard && (
        <div className="mx-auto max-w-3xl space-y-5">
          {/* Card Progress Bar */}
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 tabular-nums">
            <span className="font-mono font-semibold text-sky-800">
              Card {currentIndex + 1} of {flashcards.length}
            </span>
            <span>{currentCard.topic}</span>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-sky-100">
            <div
              className="h-full rounded-full bg-sky-600 transition-all duration-200"
              style={{ width: `${((currentIndex + 1) / flashcards.length) * 100}%` }}
            />
          </div>

          {/* 3D Flip Card */}
          <div className="flashcard-scene h-80 sm:h-96">
            <button
              type="button"
              onClick={() => setIsFlipped((prev) => !prev)}
              aria-label={isFlipped ? 'Flashcard answer side, click to show question' : 'Flashcard question side, click to reveal answer'}
              className={`flashcard-inner block w-full h-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 rounded-2xl ${
                isFlipped ? 'is-flipped' : ''
              }`}
            >
              {/* Front Face */}
              <div className="flashcard-face rounded-2xl border border-sky-200 bg-white p-8 sm:p-10 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-sky-700">Question</span>
                  <span>{isCurrentMastered ? 'Mastered' : 'Click to flip'}</span>
                </div>

                <div className="my-auto py-4 text-center">
                  <p className="font-display text-xl sm:text-2xl font-semibold leading-snug text-slate-900">
                    {currentCard.front}
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2 text-xs font-medium text-slate-400">
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tap card or press Space to reveal answer</span>
                </div>
              </div>

              {/* Back Face */}
              <div className="flashcard-face flashcard-face-back rounded-2xl border border-sky-300 bg-sky-50 p-8 sm:p-10 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-sky-800">
                  <span className="font-semibold">Answer</span>
                  <span>{currentCard.topic}</span>
                </div>

                <div className="my-auto py-4 text-center">
                  <p className="text-base sm:text-lg leading-relaxed font-medium text-slate-900 max-w-xl mx-auto">
                    {currentCard.back}
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2 text-xs font-medium text-sky-700">
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tap card to flip back to question</span>
                </div>
              </div>
            </button>
          </div>

          {/* Navigation & Self-Assessment Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={goPrev}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                onClick={() => setIsFlipped((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-semibold text-sky-800 hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCw className="h-4 w-4" aria-hidden="true" />
                <span>Flip Card</span>
              </button>

              <button
                type="button"
                disabled={currentIndex >= flashcards.length - 1}
                onClick={goNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onToggleMastered(currentCard.id, false);
                  if (currentIndex < flashcards.length - 1) goNext();
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  !isCurrentMastered
                    ? 'border-slate-300 bg-white text-slate-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Needs Review</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onToggleMastered(currentCard.id, true);
                  if (currentIndex < flashcards.length - 1) goNext();
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isCurrentMastered
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50'
                }`}
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isCurrentMastered ? 'Mastered' : 'Got It'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
