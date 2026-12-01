import React from 'react';
import {
  LayoutDashboard,
  FileUp,
  BookOpenText,
  CheckCircle2,
  Layers,
  GraduationCap,
  X,
} from 'lucide-react';
import { ActiveView } from '../types';

interface SidebarProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  noteTitle: string;
  wordCount: number;
  hasSummary: boolean;
  hasQuiz: boolean;
  hasFlashcards: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: ActiveView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Study Dashboard', icon: LayoutDashboard },
  { id: 'notes', label: 'Upload & Notes', icon: FileUp },
  { id: 'summary', label: 'AI Summary', icon: BookOpenText },
  { id: 'quiz', label: 'Interactive Quiz', icon: CheckCircle2 },
  { id: 'flashcards', label: 'Flashcards', icon: Layers },
];

export function Sidebar({
  activeView,
  onNavigate,
  noteTitle,
  wordCount,
  hasSummary,
  hasQuiz,
  hasFlashcards,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (view: ActiveView) => {
    onNavigate(view);
    onCloseMobile();
  };

  const readinessMap: Record<ActiveView, string | null> = {
    dashboard: null,
    notes: wordCount > 0 ? `${wordCount.toLocaleString()} words` : null,
    summary: hasSummary ? 'Ready' : null,
    quiz: hasQuiz ? 'Ready' : null,
    flashcards: hasFlashcards ? 'Ready' : null,
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-sky-100 px-4 py-5">
      <div>
        <div className="flex items-center justify-between px-2 pb-6 border-b border-sky-100">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              Smart Study AI
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-sky-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-6 space-y-1.5" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            const statusText = readinessMap[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                  isActive
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-sky-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${isActive ? 'text-sky-100' : 'text-sky-600'}`}
                    aria-hidden="true"
                  />
                  <span className="truncate whitespace-nowrap">{item.label}</span>
                </span>
                {statusText && (
                  <span
                    className={`text-xs tabular-nums whitespace-nowrap shrink-0 ${
                      isActive ? 'text-sky-100' : 'text-slate-400'
                    }`}
                  >
                    {statusText}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="rounded-xl border border-sky-100 bg-sky-50/60 p-3.5">
        <p className="text-xs font-medium text-slate-500">Active Study Material</p>
        <p className="mt-1 text-sm font-semibold text-slate-900 truncate">
          {wordCount > 0 ? noteTitle || 'Untitled Study Notes' : 'No notes loaded yet'}
        </p>
        <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
          {wordCount > 0
            ? `${wordCount.toLocaleString()} words ready`
            : 'Upload PDF, TXT, or paste text'}
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile & tablet drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
