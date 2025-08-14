import { router } from "@/server/trpc";
import { analyzeRouter } from "@/server/routers/analyze";

export const appRouter = router({
  analyze: analyzeRouter,
});

export type AppRouter = typeof appRouter;
