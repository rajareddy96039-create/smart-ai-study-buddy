export type ActiveView = 'dashboard' | 'notes' | 'summary' | 'quiz' | 'flashcards';

export interface SimpleExplanation {
  concept: string;
  simpleExplanation: string;
}

export interface StudySummary {
  title: string;
  overview: string;
  keyPoints: string[];
  simpleExplanations: SimpleExplanation[];
  studyTips: string[];
  generatedAt: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic: string;
}

export interface QuizSessionResult {
  id: string;
  noteTitle: string;
  questionCount: number;
  correctCount: number;
  scorePercent: number;
  completedAt: string;
  questions: QuizQuestion[];
  userAnswers: number[];
}

export interface Flashcard {
  id: number;
  front: string;
  back: string;
  topic: string;
}

export interface StudyProgressStats {
  totalQuizzesCompleted: number;
  latestQuizScore: number | null;
  latestQuizCorrect: number | null;
  latestQuizTotal: number | null;
  averageScore: number | null;
  flashcardsMasteredCount: number;
  totalFlashcardsStudied: number;
}
