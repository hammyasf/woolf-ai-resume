"use client";

import { useEffect } from "react";
import { useAnalysisStore } from "@/store/analysis";
import { parseAnalysisJson } from "@/lib/analysis";

export default function ShareHydrator() {
  const { setResult, setError } = useAnalysisStore();

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const hash = window.location.hash;
      const prefix = "#data=";
      if (!hash.startsWith(prefix)) return;
      const encoded = hash.slice(prefix.length);
      const json = atob(decodeURIComponent(encoded));
      const parsed = parseAnalysisJson(json);
      if (parsed) {
        setResult(parsed, json);
      } else {
        setError("Invalid shared data");
      }
    } catch {
      // ignore invalid
    }
  }, [setResult, setError]);

  return null;
}
