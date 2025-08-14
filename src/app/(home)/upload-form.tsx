"use client";

import { useState } from "react";
import { trpc } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AnalysisJson } from "@/types/analysis";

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
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    if (!jobFile || !cvFile) {
      setError("Please select both PDFs.");
      return;
    }
    const [jobPdfBase64, cvPdfBase64] = await Promise.all([fileToBase64(jobFile), fileToBase64(cvFile)]);
    try {
      const res = await mutation.mutateAsync({ jobPdfBase64, cvPdfBase64 });
      setResult(res.data);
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
          {mutation.isPending ? "Analyzing..." : "Analyze"}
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

      {result && (
        <Card>
          <CardHeader>
            <CardTitle>Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            {typeof result === "string" ? (
              <pre className="whitespace-pre-wrap text-sm">{result}</pre>
            ) : (
              <div className="space-y-3">
                <p>
                  <span className="font-semibold">Match score:</span> {result.matchScore}
                </p>
                <div>
                  <p className="font-semibold">Strengths</p>
                  <ul className="list-disc pl-5 text-sm">
                    {result.strengths.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-semibold">Weaknesses</p>
                  <ul className="list-disc pl-5 text-sm">
                    {result.weaknesses.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-semibold">Summary</p>
                  <p className="text-sm whitespace-pre-wrap">{result.summary}</p>
                </div>
                <div>
                  <p className="font-semibold">Recommendations</p>
                  <ul className="list-disc pl-5 text-sm">
                    {result.recommendations.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
