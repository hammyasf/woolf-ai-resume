"use client";

import React from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ClipboardText,
  DownloadSimple,
  ShareNetwork,
  CopySimple,
  Clipboard,
} from "phosphor-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { useAnalysisStore } from "@/store/analysis";
import { formatAnalysisText, generateShareLink } from "@/lib/analysis";
import type { AnalysisJson } from "@/types/analysis";
import { toast } from "@/components/ui/sonner";
import { TextAnimate } from "@/components/magicui/text-animate";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { useRouter } from "next/navigation";
import { HyperText } from "@/components/magicui/hyper-text";

async function copyText(text: string) {
  await navigator.clipboard.writeText(text);
}

function downloadJson(a: AnalysisJson) {
  const blob = new Blob([JSON.stringify(a, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const aTag = document.createElement("a");
  aTag.href = url;
  aTag.download = "analysis.json";
  document.body.appendChild(aTag);
  aTag.click();
  aTag.remove();
  URL.revokeObjectURL(url);
}

export default function ResultsPanel() {
  const { isAnalyzing, error, analysis, raw, reset } = useAnalysisStore();
  const router = useRouter();

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.12 },
    },
  } as const;

  const cardVariants = {
    hidden: { opacity: 0, y: 16 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
    },
  } as const;

  const chipVariants = {
    hidden: { opacity: 0, y: 6, scale: 0.95 },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
    },
  } as const;

  if (!isAnalyzing && !analysis && !raw && !error) return null;

  return (
    <Card className="overflow-hidden border-0 shadow-xl rounded-2xl bg-transparent">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35 }}
        className="relative p-6 overflow-hidden"
      >
        {analysis && (
          <motion.div
            className="mt-4 flex flex-wrap items-center gap-2"
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >
            <motion.div
              variants={cardVariants}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                type="button"
                variant="outline"
                className="backdrop-blur-xl bg-white/10 border-white/20 text-white hover:bg-white/20"
                onClick={() => copyText(analysis.summary)}
                title="Copy summary"
              >
                <CopySimple size={16} className="mr-2" /> Summary
              </Button>
            </motion.div>
            <motion.div
              variants={cardVariants}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                type="button"
                variant="outline"
                className="backdrop-blur-xl bg-white/10 border-white/20 text-white hover:bg-white/20"
                onClick={async () => {
                  await copyText(formatAnalysisText(analysis));
                  toast.success("Copied full analysis");
                }}
                title="Copy all"
              >
                <ClipboardText size={16} className="mr-2" /> Copy All
              </Button>
            </motion.div>
            <motion.div
              variants={cardVariants}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                type="button"
                variant="outline"
                className="backdrop-blur-xl bg-white/10 border-white/20 text-white hover:bg-white/20"
                onClick={() => {
                  downloadJson(analysis);
                  toast.success("Downloaded analysis.json");
                }}
                title="Download JSON"
              >
                <DownloadSimple size={16} className="mr-2" /> JSON
              </Button>
            </motion.div>
            <motion.div
              variants={cardVariants}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                type="button"
                variant="outline"
                className="backdrop-blur-xl bg-white/10 border-white/20 text-white hover:bg-white/20"
                onClick={async () => {
                  const link = generateShareLink(analysis);
                  if (link) {
                    await navigator.clipboard.writeText(link);
                    toast.success("Share link copied");
                  } else {
                    toast.error("Unable to generate link");
                  }
                }}
                title="Copy shareable link"
              >
                <ShareNetwork size={16} className="mr-2" /> Share link
              </Button>
            </motion.div>
            <motion.div
              className="ml-auto"
              variants={cardVariants}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                type="button"
                variant="outline"
                className="backdrop-blur-xl bg-white/10 border-white/20 text-white hover:bg-white/20"
                onClick={() => {
                  reset();
                  toast("Reset", {
                    description: "Upload new PDFs to analyze.",
                  });
                  router.push("/");
                }}
                title="Start over"
              >
                Reset
              </Button>
            </motion.div>
          </motion.div>
        )}
      </motion.div>

      <CardContent className="p-6 sm:p-8">
        {isAnalyzing ? (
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
        ) : error ? (
          <div>
            <h3 className="text-lg font-semibold">Error</h3>
            <p className="text-red-600">{error}</p>
          </div>
        ) : !analysis ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Raw Response</h3>
              <Button
                type="button"
                variant="secondary"
                className="h-8 px-3"
                onClick={() => navigator.clipboard.writeText(String(raw))}
              >
                <Clipboard className="h-4 w-4 mr-2" /> Copy
              </Button>
            </div>
            <pre className="whitespace-pre-wrap text-sm bg-muted/40 p-4 rounded-xl border">
              {String(raw)}
            </pre>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            <motion.div
              className="grid grid-cols-1 lg:grid-cols-12 gap-4"
              variants={containerVariants}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3, margin: "-10% 0px" }}
            >
              {/* Left: Profile */}
              <motion.div
                className="lg:col-span-3 rounded-2xl border border-white/15 bg-white/5 backdrop-blur-xl p-5 grid gap-2"
                variants={cardVariants}
              >
                <div className="flex items-center gap-2">
                  <div className="text-center w-full">
                    <div>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`https://api.dicebear.com/9.x/micah/svg?seed=${analysis.candidate?.email}`}
                        alt="Candidate avatar"
                        width={128}
                        height={128}
                        className="mx-auto rounded-full bg-white/10 mb-4 border-2 border-white/10"
                      />
                    </div>
                    <HyperText
                      className="py-0 text-lg font-semibold"
                      duration={900}
                      delay={80}
                    >
                      {analysis.candidate?.name ?? "Candidate"}
                    </HyperText>
                    <TextAnimate
                      as="div"
                      className="text-sm text-muted-foreground font-mono font-semibold"
                      by="word"
                      animation="blurInUp"
                      duration={0.5}
                    >
                      {analysis.candidate?.title ?? "Role fit insights"}
                    </TextAnimate>
                    {analysis.candidate?.email && (
                      <div className="text-sm text-muted-foreground mt-1">
                        {analysis.candidate.email}
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <HyperText className="py-0 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                    Top strengths
                  </HyperText>
                  <motion.div
                    className="mt-2 flex flex-wrap gap-2"
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, amount: 0.3 }}
                  >
                    {analysis.strengths && analysis.strengths.length > 0 ? (
                      analysis.strengths.slice(0, 4).map((s, i) => (
                        <motion.span
                          key={i}
                          className="px-3 py-1 rounded text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 w-full"
                          variants={chipVariants}
                          transition={{ delay: 0.02 * i }}
                          whileHover={{ scale: 1.06 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          {s}
                        </motion.span>
                      ))
                    ) : (
                      <div className="w-full text-center text-xs text-muted-foreground py-6 opacity-75">
                        No data available
                      </div>
                    )}
                  </motion.div>
                </div>
                <div>
                  <HyperText className="py-0 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                    Risks
                  </HyperText>
                  <motion.div
                    className="mt-2 flex flex-wrap gap-2"
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, amount: 0.3 }}
                  >
                    {analysis.weaknesses && analysis.weaknesses.length > 0 ? (
                      analysis.weaknesses.slice(0, 3).map((s, i) => (
                        <motion.span
                          key={i}
                          className="px-3 py-1 rounded text-xs bg-rose-500/10 text-rose-400 border border-rose-500/20 w-full"
                          variants={chipVariants}
                          transition={{ delay: 0.02 * i }}
                          whileHover={{ scale: 1.06 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          {s}
                        </motion.span>
                      ))
                    ) : (
                      <div className="w-full text-center text-xs text-muted-foreground py-6 opacity-75">
                        No data available
                      </div>
                    )}
                  </motion.div>
                </div>
              </motion.div>

              {/* Middle: Content */}
              <motion.div
                className="lg:col-span-6 grid gap-4"
                variants={cardVariants}
              >
                <div className="rounded-2xl border border-white/15 bg-white/5 backdrop-blur-xl p-5">
                  <HyperText className="py-0 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                    Summary
                  </HyperText>
                  <motion.p
                    className="mt-3 text-sm leading-6 whitespace-pre-wrap"
                    initial={{ opacity: 0, y: 6 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {analysis.summary && analysis.summary.trim().length > 0 ? (
                      analysis.summary
                    ) : (
                      <span className="block text-center text-muted-foreground opacity-75 py-6">
                        No data available
                      </span>
                    )}
                  </motion.p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/5 backdrop-blur-xl p-0 overflow-hidden">
                  <div className="grid grid-cols-1">
                    <div className="p-5">
                      <HyperText className="py-0 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                        Highlights
                      </HyperText>
                      <motion.ul
                        className="mt-3 grid gap-2"
                        variants={containerVariants}
                      >
                        {analysis.strengths && analysis.strengths.length > 0 ? (
                          analysis.strengths.slice(0, 5).map((s, i) => (
                            <motion.li
                              key={i}
                              className="text-sm flex items-start gap-2"
                              variants={cardVariants}
                            >
                              <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              <span>{s}</span>
                            </motion.li>
                          ))
                        ) : (
                          <li className="text-sm text-center text-muted-foreground opacity-75 py-6">
                            No data available
                          </li>
                        )}
                      </motion.ul>
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/5 backdrop-blur-xl p-5">
                  <HyperText className="py-0 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                    Recommendations
                  </HyperText>
                  <div className="mt-3 grid gap-3">
                    {analysis.recommendations &&
                    analysis.recommendations.length > 0 ? (
                      analysis.recommendations.map((rec, i) => (
                        <motion.div
                          key={i}
                          className="group flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-white/5 p-4 hover:shadow-sm transition"
                          initial={{ opacity: 0, y: 6 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{
                            delay: 0.04 * i,
                            duration: 0.4,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        >
                          <div className="flex items-center justify-center gap-3">
                            <p className="text-sm leading-6">{rec}</p>
                          </div>
                        </motion.div>
                      ))
                    ) : (
                      <div className="text-center text-sm text-muted-foreground opacity-75 py-6">
                        No data available
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* Right: KPIs */}
              <motion.div
                className="lg:col-span-3 rounded-2xl grid gap-6"
                variants={cardVariants}
              >
                {(() => {
                  const score = Math.max(
                    0,
                    Math.min(100, analysis.matchScore ?? 0)
                  );
                  const stats = [
                    { label: "Match Score", value: score, suffix: "%" },
                    {
                      label: "Strength Areas",
                      value: analysis.strengths.length,
                    },
                    {
                      label: "Identified Risks",
                      value: analysis.weaknesses.length,
                    },
                    {
                      label: "Action Items",
                      value: analysis.recommendations.length,
                    },
                  ] as const;
                  return (
                    <motion.div
                      className="grid gap-6"
                      variants={containerVariants}
                    >
                      {stats.map((s, i) => (
                        <motion.div
                          key={i}
                          className="rounded-xl border border-white/10 p-4 flex flex-col items-end justify-end bg-white/5 backdrop-blur-xl"
                          variants={cardVariants}
                          whileHover={{ scale: 1.02 }}
                          transition={{
                            type: "spring",
                            stiffness: 260,
                            damping: 20,
                          }}
                        >
                          <div className="text-7xl font-semibold flex items-baseline gap-1">
                            <NumberTicker value={s.value} />
                            {"suffix" in s && s.suffix ? (
                              <span className="text-3xl">{s.suffix}</span>
                            ) : null}
                          </div>
                          <HyperText className="py-0 text-sm text-muted-foreground mt-1 uppercase font-mono font-bold">
                            {s.label}
                          </HyperText>
                        </motion.div>
                      ))}
                    </motion.div>
                  );
                })()}
              </motion.div>
            </motion.div>
          </AnimatePresence>
        )}
      </CardContent>
    </Card>
  );
}
