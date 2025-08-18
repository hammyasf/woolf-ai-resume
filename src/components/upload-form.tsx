"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { trpc } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAnalysisStore } from "@/store/analysis";
import { parseAnalysisJson, fileToBase64 } from "@/lib/analysis";
import { FilePond, registerPlugin } from "react-filepond";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";
import "filepond/dist/filepond.min.css";
import { toast } from "@/components/ui/sonner";
import { useRouter } from "next/navigation";
//

registerPlugin(FilePondPluginFileValidateType);
export default function UploadForm() {
  const mutation = trpc.analyze.pdfs.useMutation();
  const { setAnalyzing, setError, setResult } = useAnalysisStore();
  const router = useRouter();
  const [jobFiles, setJobFiles] = useState<File[]>([]);
  const [cvFiles, setCvFiles] = useState<File[]>([]);
  const [mode, setMode] = useState<"pdf" | "text">("pdf");
  const [jobText, setJobText] = useState("");
  const [cvText, setCvText] = useState("");
  const [highlightMissing, setHighlightMissing] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null, null);
    setHighlightMissing(false);

    if (mode === "pdf") {
      if (jobFiles.length === 0 || cvFiles.length === 0) {
        const msg = "Please select both PDFs.";
        setError(msg);
        setHighlightMissing(true);
        toast.error(msg);
        return;
      }
    } else {
      if (jobText.trim().length < 10 || cvText.trim().length < 10) {
        const msg = "Please provide both texts (min 10 chars).";
        setError(msg);
        setHighlightMissing(true);
        toast.error(msg);
        return;
      }
    }

    setAnalyzing(true);
    // Navigate to results page immediately so the loader shows there and URL reflects navigation
    router.push("/results");
    try {
      type AnalyzeInput =
        | { jobPdfBase64: string; cvPdfBase64: string }
        | { jobText: string; cvText: string };
      let payload: AnalyzeInput;
      if (mode === "pdf") {
        const jobFile = jobFiles[0];
        const cvFile = cvFiles[0];
        const [jobPdfBase64, cvPdfBase64] = await Promise.all([
          fileToBase64(jobFile),
          fileToBase64(cvFile),
        ]);
        payload = { jobPdfBase64, cvPdfBase64 };
      } else {
        payload = { jobText, cvText };
      }
      toast.loading("Analyzing…", { id: "analyze" });
      const res = await mutation.mutateAsync(payload);
      const parsed = parseAnalysisJson(res.data as unknown as string);
      setResult(parsed, String(res.data));
      toast.success("Analysis ready", { id: "analyze" });
      if (parsed) {
        const encoded = encodeURIComponent(btoa(JSON.stringify(parsed)));
        // Replace current /results entry with the shareable hash URL
        router.replace(`/results#data=${encoded}`);
      } else {
        // keep user on /results without hash if parsing failed
        router.replace("/results");
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      setError(message);
      toast.error(message, { id: "analyze" });
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <motion.form
      onSubmit={onSubmit}
      className="space-y-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-5 max-w-2xl mx-auto w-full"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <Tabs value={mode} onValueChange={(v) => setMode(v as "pdf" | "text")}>
        <TabsList>
          <TabsTrigger value="pdf">PDFs</TabsTrigger>
          <TabsTrigger value="text">Text</TabsTrigger>
        </TabsList>
        <TabsContent value="pdf" className="mt-3">
          <div className="grid gap-2">
            <Label htmlFor="job">Job description (PDF)</Label>
            <div
              className={
                highlightMissing && jobFiles.length === 0
                  ? "ring-2 ring-rose-500 rounded-lg p-1"
                  : ""
              }
            >
              <FilePond
                name="job"
                allowMultiple={false}
                acceptedFileTypes={["application/pdf"]}
                onupdatefiles={(items) =>
                  setJobFiles(items.map((i) => i.file as File).filter(Boolean))
                }
                labelIdle="Drag & Drop your file or <span class='filepond--label-action'>Browse</span>"
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="cv">Candidate CV (PDF)</Label>
            <div
              className={
                highlightMissing && cvFiles.length === 0
                  ? "ring-2 ring-rose-500 rounded-lg p-1"
                  : ""
              }
            >
              <FilePond
                name="cv"
                allowMultiple={false}
                acceptedFileTypes={["application/pdf"]}
                onupdatefiles={(items) =>
                  setCvFiles(items.map((i) => i.file as File).filter(Boolean))
                }
                labelIdle="Drag & Drop your file or <span class='filepond--label-action'>Browse</span>"
              />
            </div>
          </div>
        </TabsContent>
        <TabsContent value="text" className="mt-3">
          <div className="grid gap-2">
            <Label htmlFor="jobText">Job description (text)</Label>
            <Textarea
              id="jobText"
              value={jobText}
              onChange={(e) => setJobText(e.target.value)}
              className={
                highlightMissing && jobText.trim().length < 10
                  ? "ring-2 ring-rose-500"
                  : ""
              }
              placeholder="Paste job description here..."
              rows={6}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="cvText">Candidate CV (text)</Label>
            <Textarea
              id="cvText"
              value={cvText}
              onChange={(e) => setCvText(e.target.value)}
              className={
                highlightMissing && cvText.trim().length < 10
                  ? "ring-2 ring-rose-500"
                  : ""
              }
              placeholder="Paste candidate CV here..."
              rows={6}
            />
          </div>
        </TabsContent>
      </Tabs>

      <Button
        variant={"secondary"}
        type="submit"
        disabled={mutation.isPending}
        className="w-full mb-2 bg-gradient-to-r from-blue-500 to-purple-500"
      >
        {mutation.isPending ? (
          <span className="inline-flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-current animate-pulse" />
            Analyzing…
          </span>
        ) : (
          "Analyze"
        )}
      </Button>
    </motion.form>
  );
}
