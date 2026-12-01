import React, { useEffect, useMemo, useState } from 'react';
import { Menu, GraduationCap } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ActiveView,
  Flashcard,
  QuizQuestion,
  QuizSessionResult,
  StudyProgressStats,
  StudySummary,
} from './types';
import { SampleNote } from './data/sampleNotes';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { NotesView } from './components/NotesView';
import { SummaryView } from './components/SummaryView';
import { QuizView } from './components/QuizView';
import { FlashcardsView } from './components/FlashcardsView';

const STORAGE_KEYS = {
  NOTE_TITLE: 'smart_study_ai_note_title',
  NOTES_TEXT: 'smart_study_ai_notes_text',
  QUIZ_HISTORY: 'smart_study_ai_quiz_history',
  SUMMARY: 'smart_study_ai_summary',
  FLASHCARDS: 'smart_study_ai_flashcards',
  FLASHCARD_TITLE: 'smart_study_ai_flashcard_title',
  MASTERED_CARDS: 'smart_study_ai_mastered_cards',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Study notes state
  const [noteTitle, setNoteTitle] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.NOTE_TITLE, '')
  );
  const [notesText, setNotesText] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.NOTES_TEXT, '')
  );

  // Summary state
  const [summary, setSummary] = useState<StudySummary | null>(() =>
    readStorage<StudySummary | null>(STORAGE_KEYS.SUMMARY, null)
  );
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  // Quiz state
  const [quizQuestionCount, setQuizQuestionCount] = useState<5 | 10 | 20>(5);
  const [quizTitle, setQuizTitle] = useState<string>('Practice Quiz');
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [quizHistory, setQuizHistory] = useState<QuizSessionResult[]>(() =>
    readStorage<QuizSessionResult[]>(STORAGE_KEYS.QUIZ_HISTORY, [])
  );
  const [reviewQuizResult, setReviewQuizResult] = useState<QuizSessionResult | null>(null);

  // Flashcards state
  const [flashcardTitle, setFlashcardTitle] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.FLASHCARD_TITLE, 'Study Flashcards')
  );
  const [flashcards, setFlashcards] = useState<Flashcard[]>(() =>
    readStorage<Flashcard[]>(STORAGE_KEYS.FLASHCARDS, [])
  );
  const [masteredCardIds, setMasteredCardIds] = useState<number[]>(() =>
    readStorage<number[]>(STORAGE_KEYS.MASTERED_CARDS, [])
  );
  const [isLoadingFlashcards, setIsLoadingFlashcards] = useState(false);
  const [flashcardsError, setFlashcardsError] = useState<string | null>(null);

  // Sync persistence
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.NOTE_TITLE, JSON.stringify(noteTitle));
      localStorage.setItem(STORAGE_KEYS.NOTES_TEXT, JSON.stringify(notesText));
    } catch {
      // Ignore storage quota errors
    }
  }, [noteTitle, notesText]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SUMMARY, JSON.stringify(summary));
    } catch {
      // Ignore storage quota errors
    }
  }, [summary]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.QUIZ_HISTORY, JSON.stringify(quizHistory));
    } catch {
      // Ignore storage quota errors
    }
  }, [quizHistory]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FLASHCARD_TITLE, JSON.stringify(flashcardTitle));
      localStorage.setItem(STORAGE_KEYS.FLASHCARDS, JSON.stringify(flashcards));
      localStorage.setItem(STORAGE_KEYS.MASTERED_CARDS, JSON.stringify(masteredCardIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [flashcardTitle, flashcards, masteredCardIds]);

  const trimmedNotes = notesText.trim();
  const hasNotes = trimmedNotes.length >= 20;
  const wordCount = trimmedNotes ? trimmedNotes.split(/\s+/).length : 0;

  const stats: StudyProgressStats = useMemo(() => {
    const totalQuizzesCompleted = quizHistory.length;
    const latest = quizHistory[0] ?? null;
    const averageScore =
      totalQuizzesCompleted > 0
        ? Math.round(
            quizHistory.reduce((acc, q) => acc + q.scorePercent, 0) / totalQuizzesCompleted
          )
        : null;
    return {
      totalQuizzesCompleted,
      latestQuizScore: latest ? latest.scorePercent : null,
      latestQuizCorrect: latest ? latest.correctCount : null,
      latestQuizTotal: latest ? latest.questionCount : null,
      averageScore,
      flashcardsMasteredCount: masteredCardIds.length,
      totalFlashcardsStudied: flashcards.length,
    };
  }, [quizHistory, masteredCardIds.length, flashcards.length]);

  const handleSelectSample = (sample: SampleNote) => {
    setNoteTitle(sample.title);
    setNotesText(sample.content);
    setSummary(null);
    setSummaryError(null);
    setQuizQuestions([]);
    setQuizError(null);
    setFlashcards([]);
    setMasteredCardIds([]);
    setFlashcardsError(null);
    setActiveView('notes');
  };

  const handleGenerateSummary = async () => {
    if (!hasNotes) return;
    setActiveView('summary');
    setIsLoadingSummary(true);
    setSummaryError(null);

    try {
      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: trimmedNotes }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate AI summary.');
      }
      setSummary(data as StudySummary);
      if (!noteTitle.trim() && data.title) {
        setNoteTitle(data.title);
      }
    } catch (err) {
      setSummaryError(
        err instanceof Error ? err.message : 'Unable to summarize notes right now.'
      );
    } finally {
      setIsLoadingSummary(false);
    }
  };

  const handleGenerateQuiz = async (count: 5 | 10 | 20) => {
    if (!hasNotes) return;
    setReviewQuizResult(null);
    setQuizQuestionCount(count);
    setActiveView('quiz');
    setIsLoadingQuiz(true);
    setQuizError(null);

    try {
      const response = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: trimmedNotes, questionCount: count }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate quiz questions.');
      }
      setQuizTitle(noteTitle.trim() || data.quizTitle || 'Practice Quiz');
      setQuizQuestions(Array.isArray(data.questions) ? data.questions : []);
    } catch (err) {
      setQuizError(err instanceof Error ? err.message : 'Unable to generate quiz right now.');
    } finally {
      setIsLoadingQuiz(false);
    }
  };

  const handleGenerateFlashcards = async () => {
    if (!hasNotes) return;
    setActiveView('flashcards');
    setIsLoadingFlashcards(true);
    setFlashcardsError(null);

    try {
      const response = await fetch('/api/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: trimmedNotes }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate flashcards.');
      }
      setFlashcardTitle(noteTitle.trim() || data.deckTitle || 'Study Flashcards');
      setFlashcards(Array.isArray(data.flashcards) ? data.flashcards : []);
      setMasteredCardIds([]);
    } catch (err) {
      setFlashcardsError(
        err instanceof Error ? err.message : 'Unable to create flashcards right now.'
      );
    } finally {
      setIsLoadingFlashcards(false);
    }
  };

  const handleCompleteQuiz = (result: Omit<QuizSessionResult, 'id' | 'completedAt'>) => {
    const newEntry: QuizSessionResult = {
      ...result,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      completedAt: new Date().toISOString(),
    };
    setQuizHistory((prev) => [newEntry, ...prev].slice(0, 25));
  };

  const handleToggleMastered = (cardId: number, mastered: boolean) => {
    setMasteredCardIds((prev) => {
      if (mastered) {
        return prev.includes(cardId) ? prev : [...prev, cardId];
      }
      return prev.filter((id) => id !== cardId);
    });
  };

  const handleReviewQuizResult = (result: QuizSessionResult) => {
    setReviewQuizResult(result);
    setActiveView('quiz');
  };

  const handleResetProgress = () => {
    setQuizHistory([]);
    setMasteredCardIds([]);
  };

  return (
    <div className="min-h-screen bg-[#F4F8FD] text-slate-900 flex flex-col lg:flex-row">
      <Sidebar
        activeView={activeView}
        onNavigate={(view) => {
          if (view !== 'quiz') setReviewQuizResult(null);
          setActiveView(view);
        }}
        noteTitle={noteTitle}
        wordCount={wordCount}
        hasSummary={Boolean(summary)}
        hasQuiz={quizQuestions.length > 0}
        hasFlashcards={flashcards.length > 0}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile & Tablet Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between bg-white/95 backdrop-blur border-b border-sky-100 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-white">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="font-display text-base font-bold text-slate-900 whitespace-nowrap shrink-0">
              Smart Study AI
            </span>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sky-100 bg-sky-50 text-sky-800 hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeView === 'dashboard' && (
                <DashboardView
                  stats={stats}
                  quizHistory={quizHistory}
                  hasNotes={hasNotes}
                  hasSummary={Boolean(summary)}
                  hasQuiz={quizQuestions.length > 0}
                  hasFlashcards={flashcards.length > 0}
                  noteTitle={noteTitle}
                  onNavigate={setActiveView}
                  onSelectSample={handleSelectSample}
                  onReviewQuizResult={handleReviewQuizResult}
                  onResetProgress={handleResetProgress}
                />
              )}

              {activeView === 'notes' && (
                <NotesView
                  noteTitle={noteTitle}
                  notesText={notesText}
                  onChangeTitle={setNoteTitle}
                  onChangeNotes={setNotesText}
                  onSelectSample={handleSelectSample}
                  onGenerateSummary={handleGenerateSummary}
                  onGenerateQuiz={handleGenerateQuiz}
                  onGenerateFlashcards={handleGenerateFlashcards}
                  isGeneratingSummary={isLoadingSummary}
                  isGeneratingQuiz={isLoadingQuiz}
                  isGeneratingFlashcards={isLoadingFlashcards}
                  quizQuestionCount={quizQuestionCount}
                  onChangeQuizCount={setQuizQuestionCount}
                />
              )}

              {activeView === 'summary' && (
                <SummaryView
                  summary={summary}
                  hasNotes={hasNotes}
                  isLoading={isLoadingSummary}
                  error={summaryError}
                  onRegenerate={handleGenerateSummary}
                  onNavigate={setActiveView}
                  onStartQuiz={() => handleGenerateQuiz(quizQuestionCount)}
                  onStartFlashcards={handleGenerateFlashcards}
                />
              )}

              {activeView === 'quiz' && (
                <QuizView
                  quizTitle={quizTitle}
                  questions={quizQuestions}
                  questionCount={quizQuestionCount}
                  hasNotes={hasNotes}
                  isLoading={isLoadingQuiz}
                  error={quizError}
                  reviewResult={reviewQuizResult}
                  onChangeQuestionCount={setQuizQuestionCount}
                  onGenerateQuiz={handleGenerateQuiz}
                  onCompleteQuiz={handleCompleteQuiz}
                  onClearReview={() => setReviewQuizResult(null)}
                  onNavigate={setActiveView}
                />
              )}

              {activeView === 'flashcards' && (
                <FlashcardsView
                  deckTitle={flashcardTitle}
                  flashcards={flashcards}
                  masteredIds={masteredCardIds}
                  hasNotes={hasNotes}
                  isLoading={isLoadingFlashcards}
                  error={flashcardsError}
                  onGenerateFlashcards={handleGenerateFlashcards}
                  onToggleMastered={handleToggleMastered}
                  onNavigate={setActiveView}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
