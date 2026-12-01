import React, { useRef, useState } from 'react';
import {
  FileUp,
  FileText,
  BookOpenText,
  CheckCircle2,
  Layers,
  Trash2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { SAMPLE_NOTES, SampleNote } from '../data/sampleNotes';

interface NotesViewProps {
  noteTitle: string;
  notesText: string;
  onChangeTitle: (title: string) => void;
  onChangeNotes: (text: string) => void;
  onSelectSample: (sample: SampleNote) => void;
  onGenerateSummary: () => Promise<void>;
  onGenerateQuiz: (count: 5 | 10 | 20) => Promise<void>;
  onGenerateFlashcards: () => Promise<void>;
  isGeneratingSummary: boolean;
  isGeneratingQuiz: boolean;
  isGeneratingFlashcards: boolean;
  quizQuestionCount: 5 | 10 | 20;
  onChangeQuizCount: (count: 5 | 10 | 20) => void;
}

export function NotesView({
  noteTitle,
  notesText,
  onChangeTitle,
  onChangeNotes,
  onSelectSample,
  onGenerateSummary,
  onGenerateQuiz,
  onGenerateFlashcards,
  isGeneratingSummary,
  isGeneratingQuiz,
  isGeneratingFlashcards,
  quizQuestionCount,
  onChangeQuizCount,
}: NotesViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isExtractingFile, setIsExtractingFile] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const trimmedNotes = notesText.trim();
  const wordCount = trimmedNotes ? trimmedNotes.split(/\s+/).length : 0;
  const charCount = notesText.length;
  const canProcess = trimmedNotes.length >= 20;
  const anyBusy = isExtractingFile || isGeneratingSummary || isGeneratingQuiz || isGeneratingFlashcards;

  const readFileAsBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        resolve(base64);
      };
      reader.onerror = () => reject(new Error('Could not read the selected file.'));
      reader.readAsDataURL(file);
    });

  const handleFile = async (file: File) => {
    setUploadError(null);
    setUploadStatus(null);

    const lowerName = file.name.toLowerCase();
    const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
    const isTxt = file.type === 'text/plain' || lowerName.endsWith('.txt');

    if (!isPdf && !isTxt) {
      setUploadError('Unsupported file format. Please upload a .PDF or .TXT study notes file.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File is too large. Please upload a PDF or TXT file under 10 MB.');
      return;
    }

    const baseTitle = file.name.replace(/\.(pdf|txt)$/i, '').replace(/[_-]+/g, ' ');

    if (isTxt) {
      try {
        setIsExtractingFile(true);
        const text = await file.text();
        if (!text.trim()) {
          setUploadError('The uploaded text file is empty.');
          return;
        }
        onChangeTitle(baseTitle);
        onChangeNotes(text.trim());
        setUploadStatus(`Loaded "${file.name}" (${text.trim().split(/\s+/).length.toLocaleString()} words).`);
      } catch {
        setUploadError('Failed to read the uploaded text file.');
      } finally {
        setIsExtractingFile(false);
      }
      return;
    }

    // PDF extraction via server
    try {
      setIsExtractingFile(true);
      const base64Data = await readFileAsBase64(file);
      const response = await fetch('/api/extract-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          base64Data,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not extract text from this PDF.');
      }
      onChangeTitle(baseTitle);
      onChangeNotes(data.text);
      const pageLabel = data.pageCount ? ` across ${data.pageCount} pages` : '';
      setUploadStatus(`Extracted text from "${file.name}"${pageLabel}.`);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Failed to extract content from the PDF.'
      );
    } finally {
      setIsExtractingFile(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Upload &amp; Study Notes
          </h1>
          <p className="mt-1 text-sm sm:text-base text-slate-600">
            Upload a PDF or TXT file, paste your notes manually, or load sample notes to get started.
          </p>
        </div>
        {notesText && (
          <button
            type="button"
            disabled={anyBusy}
            onClick={() => {
              onChangeTitle('');
              onChangeNotes('');
              setUploadStatus(null);
              setUploadError(null);
            }}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear Notes</span>
          </button>
        )}
      </div>

      {/* Upload + Sample Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`lg:col-span-7 rounded-2xl border-2 border-dashed p-6 transition-colors flex flex-col items-center justify-center text-center ${
            isDragging
              ? 'border-sky-500 bg-sky-50'
              : 'border-sky-200 bg-white hover:border-sky-300'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,application/pdf,text/plain"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Upload PDF or TXT study notes file"
          />

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            {isExtractingFile ? (
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
            ) : (
              <FileUp className="h-6 w-6" aria-hidden="true" />
            )}
          </div>

          <h2 className="mt-3 font-display text-base font-semibold text-slate-900">
            {isExtractingFile ? 'Extracting document text...' : 'Upload PDF or TXT Notes'}
          </h2>
          <p className="mt-1 text-sm text-slate-500 max-w-sm">
            Drag and drop your lecture slides, handouts, or text notes here, or browse from your device.
          </p>

          <button
            type="button"
            disabled={isExtractingFile}
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>{isExtractingFile ? 'Processing File...' : 'Choose PDF or TXT File'}</span>
          </button>

          <p className="mt-3 text-xs text-slate-400">Supports .pdf and .txt up to 10 MB</p>
        </div>

        {/* Sample Notes Card */}
        <div className="lg:col-span-5 rounded-2xl border border-sky-100 bg-white p-5">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Sample Study Notes
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Load ready-made notes to test summaries, quizzes, and flashcards immediately.
          </p>
          <div className="mt-4 space-y-2">
            {SAMPLE_NOTES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                disabled={anyBusy}
                onClick={() => {
                  setUploadError(null);
                  setUploadStatus(`Loaded sample notes: ${sample.title}`);
                  onSelectSample(sample);
                }}
                className="w-full rounded-xl border border-sky-100 bg-sky-50/40 px-3.5 py-2.5 text-left hover:bg-sky-50 hover:border-sky-200 disabled:opacity-60 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 truncate">
                    {sample.title}
                  </span>
                  <span className="text-xs font-medium text-sky-700 whitespace-nowrap shrink-0">
                    Load
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">{sample.subject}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Feedback alerts */}
      {uploadError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle className="h-4 w-4 text-rose-600 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{uploadError}</span>
        </div>
      )}

      {uploadStatus && !uploadError && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm text-sky-900"
        >
          <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0" aria-hidden="true" />
          <span>{uploadStatus}</span>
        </div>
      )}

      {/* Note Title & Textarea Editor */}
      <div className="rounded-2xl border border-sky-100 bg-white p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 max-w-lg">
            <label htmlFor="note-title-input" className="block text-xs font-medium text-slate-500">
              Topic or Note Title
            </label>
            <input
              id="note-title-input"
              type="text"
              value={noteTitle}
              onChange={(e) => onChangeTitle(e.target.value)}
              placeholder="e.g., Biology Chapter 7: Cellular Respiration"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            />
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums self-start sm:self-end pb-1">
            <span>{wordCount.toLocaleString()} words</span>
            <span aria-hidden="true">·</span>
            <span>{charCount.toLocaleString()} characters</span>
          </div>
        </div>

        <div>
          <label htmlFor="study-notes-textarea" className="block text-xs font-medium text-slate-500">
            Study Notes Content
          </label>
          <textarea
            id="study-notes-textarea"
            rows={12}
            value={notesText}
            onChange={(e) => onChangeNotes(e.target.value)}
            placeholder="Paste your lecture notes, textbook excerpts, or definitions here (at least 20 characters)..."
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/40 p-4 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
          />
          {!canProcess && notesText.length > 0 && (
            <p className="mt-1.5 text-xs text-amber-700">
              Add at least {20 - trimmedNotes.length} more characters to enable AI generation.
            </p>
          )}
        </div>

        {/* AI Generation Action Bar */}
        <div className="pt-2 border-t border-slate-100 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!canProcess || anyBusy}
              onClick={() => void onGenerateSummary()}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-700 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              {isGeneratingSummary ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <BookOpenText className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{isGeneratingSummary ? 'Summarizing...' : 'Summarize Notes'}</span>
            </button>

            <button
              type="button"
              disabled={!canProcess || anyBusy}
              onClick={() => void onGenerateFlashcards()}
              className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-semibold text-sky-800 hover:bg-sky-100 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              {isGeneratingFlashcards ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Layers className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{isGeneratingFlashcards ? 'Building Cards...' : 'Create Flashcards'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1"
              role="group"
              aria-label="Quiz question count"
            >
              {([5, 10, 20] as const).map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => onChangeQuizCount(count)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                    quizQuestionCount === count
                      ? 'bg-white text-sky-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {count} Qs
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={!canProcess || anyBusy}
              onClick={() => void onGenerateQuiz(quizQuestionCount)}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              {isGeneratingQuiz ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {isGeneratingQuiz ? 'Building Quiz...' : `Generate ${quizQuestionCount}-Question Quiz`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
