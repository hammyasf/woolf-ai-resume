import { publicProcedure, router } from "@/server/trpc";
import { z } from "zod";
import { checkRateLimit } from "@/server/utils/rateLimiter";
import { invokeGemini } from "@/server/ai/gemini";

export const analyzeRouter = router({
  pdfs: publicProcedure
    .input(
      z.object({
        jobPdfBase64: z.string().min(1, "Job PDF is required"),
        cvPdfBase64: z.string().min(1, "CV PDF is required"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const key = ctx.ipAddress ?? "anon";
      const rl = checkRateLimit(`gemini:${key}`);
      if (!rl.ok) {
        throw new Error(`Rate limit exceeded. Retry later.`);
      }

      const token = process.env.WOOLF_GEMINI_TOKEN;
      if (!token) {
        throw new Error("Missing WOOLF_GEMINI_TOKEN env var");
      }

      const raw = await invokeGemini({
        jobPdfBase64: input.jobPdfBase64,
        cvPdfBase64: input.cvPdfBase64,
        token,
      });

      // Try to parse JSON; if fails, return text as-is
      try {
        const parsed = JSON.parse(raw);
        return { ok: true, data: parsed } as const;
      } catch (err) {
        return { ok: true, data: raw } as const;
      }
    }),
});
