import { create } from "zustand";
import type { AnalysisJson } from "@/types/analysis";

type UploadState = {
  isAnalyzing: boolean;
  error: string | null;
  analysis: AnalysisJson | null;
  raw: string | null;
  hasResult: boolean;
  setAnalyzing: (val: boolean) => void;
  setError: (msg: string | null) => void;
  setResult: (parsed: AnalysisJson | null, raw: string | null) => void;
  reset: () => void;
};

export const useAnalysisStore = create<UploadState>((set) => ({
  isAnalyzing: false,
  error: null,
  analysis: null,
  raw: null,
  hasResult: false,
  setAnalyzing: (val) => set({ isAnalyzing: val }),
  setError: (msg) => set({ error: msg }),
  setResult: (parsed, raw) =>
    set({ analysis: parsed, raw, hasResult: Boolean(parsed || raw) }),
  reset: () =>
    set({
      isAnalyzing: false,
      error: null,
      analysis: null,
      raw: null,
      hasResult: false,
    }),
}));
