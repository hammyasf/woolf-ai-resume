import { publicProcedure, router } from "@/server/trpc";
import { z } from "zod";
import { checkRateLimit } from "@/server/utils/rateLimiter";
import { invokeGemini } from "@/server/ai/gemini";

const flexibleInput = z
  .object({
    jobPdfBase64: z.string().min(1).optional(),
    jobText: z.string().min(10).optional(),
    cvPdfBase64: z.string().min(1).optional(),
    cvText: z.string().min(10).optional(),
  })
  .superRefine((val, ctx) => {
    // Require one of job fields
    if (!val.jobPdfBase64 && !val.jobText) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Provide either a Job PDF or Job Text",
        path: ["jobPdfBase64"],
      });
    }
    // Require one of cv fields
    if (!val.cvPdfBase64 && !val.cvText) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Provide either a CV PDF or CV Text",
        path: ["cvPdfBase64"],
      });
    }
  });

export const analyzeRouter = router({
  pdfs: publicProcedure
    .input(flexibleInput)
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
        jobText: input.jobText,
        cvText: input.cvText,
        token,
      });

      // Try to parse JSON; if fails, return text as-is
      try {
        const parsed = JSON.parse(raw);
        return { ok: true, data: parsed } as const;
      } catch {
        return { ok: true, data: raw } as const;
      }
    }),
});
