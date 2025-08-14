import { initTRPC } from "@trpc/server";
import superjson from "superjson";

export type TRPCContext = {
  ipAddress: string | null;
};

export function createTRPCContext(opts: { req: Request }): TRPCContext {
  const forwardedFor = opts.req.headers.get("x-forwarded-for");
  const remoteAddr = forwardedFor?.split(",")[0]?.trim() ?? null;
  return { ipAddress: remoteAddr };
}

const t = initTRPC.context<TRPCContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;
