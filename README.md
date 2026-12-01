# Smart Study AI

An AI-powered study assistant built with React, Tailwind CSS, Express, and the Google Gemini API (`@google/genai`). Upload PDF or TXT study notes, paste text directly, or try built-in sample notes to generate plain-English summaries, interactive multiple-choice quizzes (5, 10, or 20 questions), and flippable Q&A flashcards.

## Features

- **Upload & Notes Workspace**: Upload `.pdf` or `.txt` files, extract text automatically, edit notes in place, or load sample notes (Biology, Computer Science, Economics).
- **AI Notes Summarizer**: Generates a topic title, plain-English overview, numbered key points, simplified explanations of complex concepts, and study tips.
- **AI Quiz Generator & Interactive Quiz**: Creates 5, 10, or 20 multiple-choice questions, displays one question at a time, scores your submission, and provides answer-by-answer explanations.
- **Flashcard Generator**: Generates active-recall Q&A flashcards with 3D flip animation, Previous/Next buttons, keyboard navigation (`Space`, `←`, `→`), and mastery tracking.
- **Study Dashboard**: Displays total quizzes completed, latest quiz score, average accuracy, flashcards mastered, study progress, and quiz review history.

## Environment Variables

Copy `.env.example` to `.env` (or configure secrets in your hosting platform):

```bash
GEMINI_API_KEY="your_gemini_api_key"
APP_URL="http://localhost:3000"
```

The Gemini API key is used strictly on the backend Express server (`server.ts`) and is never exposed to browser code.

## Running Locally

```bash
npm install
npm run dev
```

The app runs on `http://localhost:3000`.

## Building & Deploying

```bash
npm run build
npm start
```

- `npm run build` bundles the Vite React frontend into `dist/` and compiles `server.ts` into `server.js`.
- `npm start` starts the production Node.js server (`NODE_ENV=production node server.js`) serving both `/api/*` endpoints and the built frontend on port `3000` (or `process.env.PORT`).
