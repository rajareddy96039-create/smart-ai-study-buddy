import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { extractText } from 'unpdf';

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';
const MAX_NOTES_LENGTH = 100000;
const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw Object.assign(
      new Error(
        'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.'
      ),
      { statusCode: 500 }
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 0;
      const msg = err instanceof Error ? err.message : String(err);
      const isRetryable =
        status === 429 ||
        status === 503 ||
        status === 500 ||
        msg.includes('"code":503') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('"code":429');
      if (!isRetryable || attempt === maxRetries) {
        throw err;
      }
      const delayMs = 800 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

function extractReadableMessage(rawMsg: string): string {
  const trimmed = rawMsg.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed?.error?.message) return String(parsed.error.message);
      if (parsed?.message) return String(parsed.message);
    } catch {
      // Fall back to raw message
    }
  }
  return trimmed;
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  if (
    typeof err === 'object' &&
    err !== null &&
    'statusCode' in err &&
    typeof (err as { statusCode?: number }).statusCode === 'number'
  ) {
    return {
      status: (err as { statusCode: number }).statusCode,
      message: err instanceof Error ? err.message : 'Server configuration error.',
    };
  }

  const rawMsg = err instanceof Error ? err.message : String(err);
  const readableMsg = extractReadableMessage(rawMsg);
  const status =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: number }).status)
      : 500;

  if (status === 403 || rawMsg.includes('PERMISSION_DENIED') || rawMsg.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message:
        'Your Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (status === 429 || rawMsg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'AI request rate limit reached. Please wait a moment and try again, or check your API quota in Settings > Secrets.',
    };
  }
  if (status === 503 || rawMsg.includes('UNAVAILABLE')) {
    return {
      status: 503,
      message:
        'The AI service is experiencing temporary high demand. Please try again in a few seconds.',
    };
  }
  if (status === 404 || rawMsg.includes('NOT_FOUND')) {
    return {
      status: 502,
      message: 'The configured AI model could not be reached. Please try again shortly.',
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: readableMsg || 'An unexpected error occurred while processing your study notes.',
  };
}

function sanitizeNotesInput(notes: unknown): string {
  if (typeof notes !== 'string') {
    throw Object.assign(new Error('Study notes must be provided as text.'), { statusCode: 400 });
  }
  const trimmed = notes.trim();
  if (trimmed.length < 20) {
    throw Object.assign(
      new Error('Please provide at least 20 characters of study notes to analyze.'),
      { statusCode: 400 }
    );
  }
  if (trimmed.length > MAX_NOTES_LENGTH) {
    return trimmed.slice(0, MAX_NOTES_LENGTH);
  }
  return trimmed;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Extract text from uploaded PDF
  app.post('/api/extract-pdf', async (req: Request, res: Response) => {
    try {
      const { filename, base64Data } = req.body ?? {};
      if (typeof base64Data !== 'string' || base64Data.length === 0) {
        res.status(400).json({ error: 'Missing PDF file data.' });
        return;
      }

      const cleanBase64 = base64Data.replace(/^data:application\/pdf;base64,/i, '');
      const buffer = Buffer.from(cleanBase64, 'base64');

      if (buffer.byteLength === 0) {
        res.status(400).json({ error: 'Uploaded PDF file is empty.' });
        return;
      }
      if (buffer.byteLength > MAX_PDF_BYTES) {
        res.status(413).json({ error: 'PDF file exceeds the 10 MB size limit.' });
        return;
      }

      const header = buffer.subarray(0, 5).toString('ascii');
      if (!header.startsWith('%PDF-')) {
        res.status(400).json({ error: 'The uploaded file is not a valid PDF document.' });
        return;
      }

      let extractedText = '';
      let totalPages = 0;

      try {
        const result = await extractText(new Uint8Array(buffer), { mergePages: true });
        totalPages = result.totalPages ?? 0;
        extractedText = typeof result.text === 'string' ? result.text.trim() : '';
      } catch {
        extractedText = '';
      }

      // If standard text extraction yields little/no text (e.g., scanned PDF), use Gemini PDF reading
      if (extractedText.length < 20) {
        const ai = getGeminiClient();
        const response = await withRetry(() =>
          ai.models.generateContent({
            model: MODEL_NAME,
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType: 'application/pdf',
                    data: cleanBase64,
                  },
                },
                {
                  text: 'Extract all readable study notes, headings, bullet points, and formulas from this PDF document cleanly as plain text. Preserve structure without adding commentary.',
                },
              ],
            },
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          })
        );
        extractedText = (response.text ?? '').trim();
      }

      if (!extractedText) {
        res.status(422).json({
          error:
            'Could not extract readable text from this PDF. Please try a text-based PDF or paste your notes directly.',
        });
        return;
      }

      res.json({
        filename: typeof filename === 'string' ? filename : 'uploaded.pdf',
        pageCount: totalPages || undefined,
        text: extractedText,
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // AI Notes Summarizer
  app.post('/api/summarize', async (req: Request, res: Response) => {
    try {
      const notes = sanitizeNotesInput(req.body?.notes);
      const ai = getGeminiClient();

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Analyze the following student study notes and produce a clear, well-structured study guide:\n\n---\n${notes}\n---`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction:
              'You are Smart Study AI, a clear and encouraging academic tutor. Convert the provided study notes into: (1) a concise topic title, (2) a crisp, easy-to-understand overview in plain English (2-4 sentences), (3) 5-8 high-impact key points highlighting important facts and relationships, (4) 3-5 difficult concepts or technical terms explained in simple everyday English with helpful analogies where appropriate, and (5) 2-3 practical study tips tailored to mastering this material. Ground every detail strictly in the provided notes.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: {
                  type: Type.STRING,
                  description: 'A clear, concise study topic title derived from the notes.',
                },
                overview: {
                  type: Type.STRING,
                  description: 'An easy-to-understand summary of the core material in 2-4 sentences.',
                },
                keyPoints: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '5 to 8 key takeaways and important points from the notes.',
                },
                simpleExplanations: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      concept: {
                        type: Type.STRING,
                        description: 'The difficult term, mechanism, or concept from the notes.',
                      },
                      simpleExplanation: {
                        type: Type.STRING,
                        description: 'An explanation of the concept in simple, everyday English.',
                      },
                    },
                    required: ['concept', 'simpleExplanation'],
                  },
                  description: '3 to 5 difficult topics explained in simple English.',
                },
                studyTips: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '2 to 3 actionable tips for remembering or testing this material.',
                },
              },
              required: ['title', 'overview', 'keyPoints', 'simpleExplanations', 'studyTips'],
            },
          },
        })
      );

      const raw = (response.text ?? '').trim();
      const parsed = JSON.parse(raw);

      res.json({
        title: parsed.title || 'Study Notes Summary',
        overview: parsed.overview || '',
        keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [],
        simpleExplanations: Array.isArray(parsed.simpleExplanations) ? parsed.simpleExplanations : [],
        studyTips: Array.isArray(parsed.studyTips) ? parsed.studyTips : [],
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // AI Quiz Generator (5, 10, or 20 questions)
  app.post('/api/quiz', async (req: Request, res: Response) => {
    try {
      const notes = sanitizeNotesInput(req.body?.notes);
      const requestedCount = Number(req.body?.questionCount);
      const questionCount = [5, 10, 20].includes(requestedCount) ? requestedCount : 5;

      const ai = getGeminiClient();

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Create a multiple-choice quiz with EXACTLY ${questionCount} distinct questions based strictly on the following study notes:\n\n---\n${notes}\n---`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction: `You are Smart Study AI, an expert educator creating fair, conceptual multiple-choice assessments. Generate EXACTLY ${questionCount} unique questions covering the breadth of the student's notes. Every question MUST have exactly 4 plausible answer options (index 0 to 3), one unambiguous correctIndex (0, 1, 2, or 3), a short topic label, and a clear, helpful explanation describing why the correct answer is right and why the other options are incorrect.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                quizTitle: {
                  type: Type.STRING,
                  description: 'Concise quiz title matching the notes.',
                },
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      question: {
                        type: Type.STRING,
                        description: 'The multiple-choice question prompt.',
                      },
                      options: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: 'Exactly 4 answer choices.',
                      },
                      correctIndex: {
                        type: Type.INTEGER,
                        description: 'Zero-based index (0-3) of the correct option.',
                      },
                      explanation: {
                        type: Type.STRING,
                        description: 'Clear explanation of why the answer is correct.',
                      },
                      topic: {
                        type: Type.STRING,
                        description: 'Short 1-3 word subtopic label.',
                      },
                    },
                    required: ['question', 'options', 'correctIndex', 'explanation', 'topic'],
                  },
                },
              },
              required: ['quizTitle', 'questions'],
            },
          },
        })
      );

      const raw = (response.text ?? '').trim();
      const parsed = JSON.parse(raw);
      const rawQuestions = Array.isArray(parsed.questions) ? parsed.questions : [];

      const normalizedQuestions = rawQuestions
        .slice(0, questionCount)
        .map(
          (
            q: {
              question?: string;
              options?: string[];
              correctIndex?: number;
              explanation?: string;
              topic?: string;
            },
            idx: number
          ) => {
            const opts = Array.isArray(q.options) ? q.options.slice(0, 4) : [];
            while (opts.length < 4) {
              opts.push(`Option ${opts.length + 1}`);
            }
            const safeIndex =
              typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex <= 3
                ? Math.floor(q.correctIndex)
                : 0;
            return {
              id: idx + 1,
              question: String(q.question ?? 'Question'),
              options: opts.map((o) => String(o)),
              correctIndex: safeIndex,
              explanation: String(q.explanation ?? 'Review the study notes for details.'),
              topic: String(q.topic ?? 'Core Concept'),
            };
          }
        );

      if (normalizedQuestions.length === 0) {
        res.status(502).json({ error: 'Failed to generate quiz questions. Please try again.' });
        return;
      }

      res.json({
        quizTitle: String(parsed.quizTitle || 'Practice Quiz'),
        questions: normalizedQuestions,
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // AI Flashcard Generator
  app.post('/api/flashcards', async (req: Request, res: Response) => {
    try {
      const notes = sanitizeNotesInput(req.body?.notes);
      const ai = getGeminiClient();

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Create a deck of 10 high-yield question-and-answer flashcards from these study notes:\n\n---\n${notes}\n---`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction:
              'You are Smart Study AI. Create 10 focused active-recall flashcards from the provided notes. Each card must have a clear, specific question or prompt on the front and a concise, accurate answer on the back (1-3 sentences), plus a short 1-3 word topic label.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                deckTitle: {
                  type: Type.STRING,
                  description: 'Concise title for the flashcard deck.',
                },
                flashcards: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      front: {
                        type: Type.STRING,
                        description: 'The question or concept prompt on the front of the card.',
                      },
                      back: {
                        type: Type.STRING,
                        description: 'The clear answer or explanation on the back of the card.',
                      },
                      topic: {
                        type: Type.STRING,
                        description: 'Short 1-3 word subtopic label.',
                      },
                    },
                    required: ['front', 'back', 'topic'],
                  },
                },
              },
              required: ['deckTitle', 'flashcards'],
            },
          },
        })
      );

      const raw = (response.text ?? '').trim();
      const parsed = JSON.parse(raw);
      const rawCards = Array.isArray(parsed.flashcards) ? parsed.flashcards : [];

      const flashcards = rawCards.map(
        (c: { front?: string; back?: string; topic?: string }, idx: number) => ({
          id: idx + 1,
          front: String(c.front ?? ''),
          back: String(c.back ?? ''),
          topic: String(c.topic ?? 'Concept'),
        })
      );

      if (flashcards.length === 0) {
        res.status(502).json({ error: 'Failed to generate flashcards. Please try again.' });
        return;
      }

      res.json({
        deckTitle: String(parsed.deckTitle || 'Study Flashcards'),
        flashcards,
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Vite middleware in dev, static serving in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Study AI server running at http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start Smart Study AI server:', err);
  process.exit(1);
});
