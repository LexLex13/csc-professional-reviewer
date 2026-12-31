# CSC Ready — Professional Level Reviewer

A mobile-friendly Next.js starter for an original Civil Service Exam Professional Level practice reviewer.

## Current contents
- Start page with subject, difficulty, question-count, Tips & Tricks, and answer-checking options.
- Practice session UI and scoring.
- Exact subject/category structure requested for the reviewer.
- 26 original starter questions across the supplied categories.
- Server-side Gemini tutor endpoint. The API key is never placed in browser code.
- Supabase dependency and environment-variable placeholders for the next integration step.

## Important status
This is the first working project foundation, **not the finished 500-question bank**. It currently contains 26 starter questions. The 150-question option is a session-size setting and does not mean 150 unique questions are currently loaded. Expand and verify the question bank before treating it as a full mock-exam product.

Questions are original practice materials, not official or leaked CSC exam questions.

## Run locally (optional)
1. Install Node.js 20.9 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in keys.
4. Run `npm run dev`.

Local setup is optional for the GitHub + Vercel workflow.

## Vercel environment variables
- `GEMINI_API_KEY` — Google AI Studio API key (keep private)
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon/public key

Do not commit real API keys to GitHub.
