"use client";

import ResultsPanel from "@/components/ResultsPanel";
import ShareHydrator from "@/components/ShareHydrator";
import { useAnalysisStore } from "@/store/analysis";
import LoadingScreen from "@/components/LoadingScreen";

export default function ResultsClient() {
  const { isAnalyzing } = useAnalysisStore();
  return (
    <div className="min-h-screen bg-black">
      <ShareHydrator />
      {isAnalyzing && <LoadingScreen />}
      <main className="container mx-auto py-8 px-4">
        <ResultsPanel />
      </main>
    </div>
  );
}
