## Woolf Assessment: Full-Stack Engineer

This repository implements the brief:

- Next.js app with TailwindCSS v4 and shadcn-style components
- tRPC server with a single endpoint that accepts two PDFs (Job Description and CV)
- Uses Gemini 1.5 Flash via `https://intertest.woolf.engineering/invoke` to analyze strengths, weaknesses, and match
- React UI to upload the PDFs and display results

### Tech
- Next.js App Router, TypeScript, Bun
- tRPC v11, React Query
- Tailwind v4 (PostCSS plugin) + minimal shadcn-style UI primitives
- Zod, SuperJSON

### Setup
1. Copy env vars:
```bash
cp .env.example .env.local
```
2. Paste your `WOOLF_GEMINI_TOKEN` from the assessment email into `.env.local`.
3. Install deps (Bun):
```bash
bun install
```
4. Run dev server:
```bash
bun dev
```
5. Open `http://localhost:3000` and upload two PDFs.

### Notes
- Rate limits enforced in-process: 20/min and 300/hr keyed by IP.
- Request body follows `GenerateContentRequest` shape from VertexAI Types.
- The AI response is expected to be JSON; if parsing fails, the raw text is shown.

### Project Structure
- `src/app/api/trpc/[trpc]/route.ts`: tRPC API endpoint
- `src/server/routers/analyze.ts`: analyze mutation calling Gemini
- `src/server/ai/gemini.ts`: request builder and fetch to Gemini endpoint
- `src/app/(home)/upload-form.tsx`: UI to upload PDFs and show results
- `src/trpc/*`: client and provider
- `src/components/ui/*`: small UI primitives

### Submission
1. Push to a public repo.
2. Record a ~5 min Loom overview.
3. Email links to `recruiting@woolf.university`, CC `Angela@woolf.university` with subject “Assessment Submission for Full-Stack Engineer - Your Name”.
