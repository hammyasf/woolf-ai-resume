## AI Resume Analyzer

Upload a job description and a candidate CV to get an AI-powered match score, strengths, weaknesses, and recommendations.

### Tech

- Next.js App Router, TypeScript, Bun
- tRPC v11, React Query, SuperJSON, Zod
- TailwindCSS v4, shadcn-style UI primitives

### Local Setup

1. Create environment file:

```bash
cp .env.example .env.local  # if the example file isn't present, create it manually
```

If you need to create it manually, use:

```bash
cat > .env.local << 'EOF'
NEXT_PUBLIC_SITE_URL=http://localhost:3000
WOOLF_GEMINI_TOKEN=your_token_here
# GEMINI_ENDPOINT=https://your-inference-endpoint/invoke
EOF
```

2. Install dependencies (Bun):

```bash
bun install
```

3. Run the dev server:

```bash
bun run dev
```

4. Visit `http://localhost:3000` and upload two PDFs (Job Description + CV) or paste text.

### Environment Variables

- **NEXT_PUBLIC_SITE_URL** (required): Public base URL used for SEO metadata, robots and sitemap. Example: `https://your-domain.com`.
- **WOOLF_GEMINI_TOKEN** (required): Token used by the server to authenticate with your inference proxy.
- **GEMINI_ENDPOINT** (optional): Set if you want to use a custom inference endpoint. If unset, the app uses its built-in default.

### Rate Limiting

In-process token bucket keyed by IP: 20 requests/min and 300 requests/hour. See `src/server/utils/rateLimiter.ts`.

### Project Structure

- `src/app/layout.tsx`: Global layout and SEO metadata
- `src/app/page.tsx`: Home page, upload UI
- `src/app/results/page.tsx`: Results (noindex); renders `src/app/results/Client.tsx`
- `src/app/robots.ts`, `src/app/sitemap.ts`: SEO robots and sitemap
- `src/app/api/trpc/[trpc]/route.ts`: tRPC HTTP handler
- `src/server/routers/analyze.ts`: Analyze mutation invoking Gemini
- `src/server/ai/gemini.ts`: Request builder to the inference endpoint
- `src/components/upload-form.tsx`, `src/components/ResultsPanel.tsx`: UI components
- `src/trpc/*`: client and provider

### Production

Deploy to your platform of choice (Vercel recommended).

Required environment variables in production:

- `NEXT_PUBLIC_SITE_URL=https://your-domain.com`
- `WOOLF_GEMINI_TOKEN=...`
- Optional: `GEMINI_ENDPOINT=...` if overriding

Other notes:

- The `/results` route is `noindex` via per-page metadata and disallowed in `robots.txt`.
- `robots.txt` and `sitemap.xml` are generated at runtime by `src/app/robots.ts` and `src/app/sitemap.ts`.
- Update DNS and `NEXT_PUBLIC_SITE_URL` to match your canonical domain for correct canonical tags and sitemap URLs.
