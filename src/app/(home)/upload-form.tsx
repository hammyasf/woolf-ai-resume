"use client";

import { useState } from "react";
import { trpc } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, XCircle, Sparkles, ArrowRight, Clipboard } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { AnalysisJson } from "@/types/analysis";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";

function parseAnalysisJson(input: AnalysisJson | string): AnalysisJson | null {
  try {
    if (typeof input === "object" && input !== null) {
      const maybe = input as AnalysisJson;
      if (
        typeof maybe.matchScore === "number" &&
        Array.isArray(maybe.strengths) &&
        Array.isArray(maybe.weaknesses) &&
        typeof maybe.summary === "string" &&
        Array.isArray(maybe.recommendations)
      )
        return maybe;
    }
    if (typeof input !== "string") return null;
    let text = input.trim();
    if (text.startsWith("```")) {
      text = text.replace(/^```[a-zA-Z]*\n?/, "").replace(/```\s*$/, "").trim();
    }
    const first = text.indexOf("{");
    const last = text.lastIndexOf("}");
    if (first !== -1 && last !== -1 && last > first) {
      text = text.slice(first, last + 1);
    }
    const parsedUnknown = JSON.parse(text) as unknown;
    if (typeof parsedUnknown !== "object" || parsedUnknown === null) return null;
    const parsedObj = parsedUnknown as Record<string, unknown>;
    const matchScoreRaw = parsedObj.matchScore;
    const strengthsRaw = parsedObj.strengths;
    const weaknessesRaw = parsedObj.weaknesses;
    const summaryRaw = parsedObj.summary;
    const recommendationsRaw = parsedObj.recommendations;

    const matchScore = typeof matchScoreRaw === "number" ? matchScoreRaw : Number((matchScoreRaw as unknown) ?? 0);
    const strengths = Array.isArray(strengthsRaw) ? strengthsRaw.map((v) => String(v)) : [];
    const weaknesses = Array.isArray(weaknessesRaw) ? weaknessesRaw.map((v) => String(v)) : [];
    const summary = typeof summaryRaw === "string" ? summaryRaw : String(summaryRaw ?? "");
    const recommendations = Array.isArray(recommendationsRaw) ? recommendationsRaw.map((v) => String(v)) : [];
    if (Number.isFinite(matchScore)) {
      return { matchScore, strengths, weaknesses, summary, recommendations };
    }
    return null;
  } catch {
    return null;
  }
}

async function fileToBase64(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  // Convert to base64
  let binary = "";
  const bytes = new Uint8Array(arrayBuffer);
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, Array.from(chunk));
  }
  return btoa(binary);
}

export default function UploadForm() {
  const mutation = trpc.analyze.pdfs.useMutation();
  const [jobFile, setJobFile] = useState<File | null>(null);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [result, setResult] = useState<AnalysisJson | string | null>(null);
  const [parsed, setParsed] = useState<AnalysisJson | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setParsed(null);
    if (!jobFile || !cvFile) {
      setError("Please select both PDFs.");
      return;
    }
    const [jobPdfBase64, cvPdfBase64] = await Promise.all([fileToBase64(jobFile), fileToBase64(cvFile)]);
    try {
      const res = await mutation.mutateAsync({ jobPdfBase64, cvPdfBase64 });
      setResult(res.data);
      setParsed(parseAnalysisJson(res.data as AnalysisJson | string));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      setError(message);
    }
  };

  return (
    <div className="w-full max-w-3xl space-y-6">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-2">
          <Label htmlFor="job">Job description (PDF)</Label>
          <Input id="job" type="file" accept="application/pdf" onChange={(e) => setJobFile(e.target.files?.[0] ?? null)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="cv">Candidate CV (PDF)</Label>
          <Input id="cv" type="file" accept="application/pdf" onChange={(e) => setCvFile(e.target.files?.[0] ?? null)} />
        </div>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? (
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-current animate-pulse" />
              Analyzing…
            </span>
          ) : (
            "Analyze"
          )}
        </Button>
      </form>

      {error && (
        <Card>
          <CardHeader>
            <CardTitle>Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-600">{error}</p>
          </CardContent>
        </Card>
      )}

      {(mutation.isPending || result) && (
        <Card className="overflow-hidden border-0 shadow-xl rounded-2xl">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }} className="bg-gradient-to-r from-pink-500 via-fuchsia-500 to-indigo-500 p-6">
            <div className="flex items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 text-white/90">
                  <motion.span initial={{ rotate: -10, scale: 0.9 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 16 }}>
                    <Sparkles className="h-5 w-5" />
                  </motion.span>
                  <span className="uppercase tracking-widest text-xs">AI Analysis</span>
                </div>
                <h2 className="text-white text-2xl sm:text-3xl font-semibold mt-2">Candidate ↔ Role Fit</h2>
                {parsed && (
                  <p className="text-white/80 text-sm mt-1">A concise snapshot of strengths, risks, and next steps</p>
                )}
              </div>
              {parsed && (
                <div className="relative flex items-center justify-center">
                  {(() => {
                    const score = Math.max(0, Math.min(100, parsed.matchScore ?? 0));
                    const angle = (score / 100) * 360;
                    return (
                      <motion.div className="grid place-items-center" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", damping: 14 }}>
                        <div className="h-24 w-24 rounded-full" style={{ background: `conic-gradient(white ${angle}deg, rgb(255 255 255 / 0.25) ${angle}deg)` }}>
                          <div className="h-24 w-24 rounded-full grid place-items-center">
                            <motion.div className="h-20 w-20 rounded-full bg-white/15 backdrop-blur-sm grid place-items-center text-white" initial={{ rotate: -6 }} animate={{ rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 18 }}>
                              <div className="text-center">
                                <div className="text-2xl font-semibold leading-none">{score}</div>
                                <div className="text-xs uppercase tracking-widest opacity-80 mt-1">Match</div>
                              </div>
                            </motion.div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })()}
                </div>
              )}
            </div>
          </motion.div>

          <CardContent className="p-6 sm:p-8">
            {mutation.isPending ? (
              <div className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-3">
                    <Skeleton className="h-5 w-28" />
                    <div className="rounded-2xl border bg-gradient-to-br from-white to-muted/30 p-5">
                      <SkeletonText lines={6} />
                    </div>
                  </div>
                  <div className="lg:col-span-1 space-y-3">
                    <Skeleton className="h-5 w-20" />
                    <div className="rounded-2xl border p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-10" />
                      </div>
                      <Skeleton className="h-2 w-full" />
                      <Skeleton className="h-3 w-40" />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="rounded-2xl border p-5 space-y-3">
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-5 w-28" />
                    </div>
                    <div className="space-y-2">
                      <Skeleton className="h-3 w-11/12" />
                      <Skeleton className="h-3 w-10/12" />
                      <Skeleton className="h-3 w-9/12" />
                    </div>
                  </div>
                  <div className="rounded-2xl border p-5 space-y-3">
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-5 w-36" />
                    </div>
                    <div className="space-y-2">
                      <Skeleton className="h-3 w-11/12" />
                      <Skeleton className="h-3 w-10/12" />
                      <Skeleton className="h-3 w-9/12" />
                    </div>
                  </div>
                </div>
                <div>
                  <Skeleton className="h-5 w-40" />
                  <div className="mt-3 grid gap-3">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-5/6" />
                  </div>
                </div>
              </div>
            ) : !parsed ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Raw Response</h3>
                  <Button
                    type="button"
                    variant="secondary"
                    className="h-8 px-3"
                    onClick={() => navigator.clipboard.writeText(String(result))}
                  >
                    <Clipboard className="h-4 w-4 mr-2" /> Copy
                  </Button>
                </div>
                <pre className="whitespace-pre-wrap text-sm bg-muted/40 p-4 rounded-xl border">{String(result)}</pre>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                <motion.div className="space-y-8" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Summary</h3>
                      <motion.div className="mt-3 rounded-2xl border bg-gradient-to-br from-white to-muted/30 p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }}>
                        <p className="text-sm leading-6 whitespace-pre-wrap">{parsed.summary}</p>
                      </motion.div>
                  </div>
                  <div className="lg:col-span-1">
                    <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Overall</h3>
                      <motion.div className="mt-3 rounded-2xl border p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
                        {(() => {
                          const score = Math.max(0, Math.min(100, parsed.matchScore ?? 0));
                          return (
                            <div>
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Match Score</span>
                                <span className="text-sm font-semibold">{score}%</span>
                              </div>
                              <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
                                <motion.div
                                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-lime-400 to-amber-400"
                                  initial={{ width: 0 }}
                                  animate={{ width: `${score}%` }}
                                  transition={{ type: "spring", stiffness: 120, damping: 20 }}
                                />
                              </div>
                              <p className="text-xs text-muted-foreground mt-2">Higher is better. Consider strengths vs. risks below.</p>
                            </div>
                          );
                        })()}
                      </motion.div>
                  </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <motion.div className="rounded-2xl border p-5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      <h4 className="font-semibold">Strengths</h4>
                    </div>
                      <ul className="mt-3 grid gap-2">
                        {parsed.strengths.map((s, i) => (
                          <li key={i} className="text-sm flex items-start gap-2">
                            <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                    <motion.div className="rounded-2xl border p-5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                    <div className="flex items-center gap-2">
                      <XCircle className="h-5 w-5 text-rose-600" />
                      <h4 className="font-semibold">Weaknesses / Risks</h4>
                    </div>
                      <ul className="mt-3 grid gap-2">
                        {parsed.weaknesses.map((s, i) => (
                          <li key={i} className="text-sm flex items-start gap-2">
                            <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-rose-500" />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  </div>

                  <div>
                  <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Recommendations</h3>
                    <div className="mt-3 grid gap-3">
                      {parsed.recommendations.map((rec, i) => (
                        <motion.div key={i} className="group flex items-start justify-between gap-4 rounded-2xl border p-4 hover:shadow-sm transition" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
                        <div className="flex items-start gap-3">
                          <div className="grid place-items-center h-8 w-8 rounded-full bg-gradient-to-br from-fuchsia-500 to-indigo-500 text-white text-sm font-semibold">
                            {i + 1}
                          </div>
                          <p className="text-sm leading-6">{rec}</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-0.5 transition" />
                        </motion.div>
                    ))}
                  </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
