import type { AnalysisJson } from "@/types/analysis";

export function parseAnalysisJson(
  input: AnalysisJson | string
): AnalysisJson | null {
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
      text = text
        .replace(/^```[a-zA-Z]*\n?/, "")
        .replace(/```\s*$/, "")
        .trim();
    }
    const first = text.indexOf("{");
    const last = text.lastIndexOf("}");
    if (first !== -1 && last !== -1 && last > first) {
      text = text.slice(first, last + 1);
    }
    const parsedUnknown = JSON.parse(text) as unknown;
    if (typeof parsedUnknown !== "object" || parsedUnknown === null)
      return null;
    const parsedObj = parsedUnknown as Record<string, unknown>;
    const matchScoreRaw = parsedObj.matchScore;
    const strengthsRaw = parsedObj.strengths;
    const weaknessesRaw = parsedObj.weaknesses;
    const summaryRaw = parsedObj.summary;
    const recommendationsRaw = parsedObj.recommendations;
    const candidateRaw = parsedObj.candidate as
      | Record<string, unknown>
      | undefined;

    const matchScore =
      typeof matchScoreRaw === "number"
        ? matchScoreRaw
        : Number((matchScoreRaw as unknown) ?? 0);
    const strengths = Array.isArray(strengthsRaw)
      ? strengthsRaw.map((v) => String(v))
      : [];
    const weaknesses = Array.isArray(weaknessesRaw)
      ? weaknessesRaw.map((v) => String(v))
      : [];
    const summary =
      typeof summaryRaw === "string" ? summaryRaw : String(summaryRaw ?? "");
    const recommendations = Array.isArray(recommendationsRaw)
      ? recommendationsRaw.map((v) => String(v))
      : [];
    const candidate = candidateRaw
      ? {
          name:
            typeof candidateRaw.name === "string"
              ? candidateRaw.name
              : undefined,
          email:
            typeof candidateRaw.email === "string"
              ? candidateRaw.email
              : undefined,
          phone:
            typeof candidateRaw.phone === "string"
              ? candidateRaw.phone
              : undefined,
          location:
            typeof candidateRaw.location === "string"
              ? candidateRaw.location
              : undefined,
          title:
            typeof candidateRaw.title === "string"
              ? candidateRaw.title
              : undefined,
        }
      : undefined;
    if (Number.isFinite(matchScore)) {
      return {
        matchScore,
        strengths,
        weaknesses,
        summary,
        recommendations,
        candidate,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function formatAnalysisText(a: AnalysisJson): string {
  return [
    `Match Score: ${Math.round(a.matchScore)}%`,
    "",
    "Summary:",
    a.summary,
    "",
    "Strengths:",
    ...a.strengths.map((s) => `- ${s}`),
    "",
    "Weaknesses:",
    ...a.weaknesses.map((s) => `- ${s}`),
    "",
    "Recommendations:",
    ...a.recommendations.map((s) => `- ${s}`),
  ].join("\n");
}

export async function fileToBase64(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  let binary = "";
  const bytes = new Uint8Array(arrayBuffer);
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, Array.from(chunk));
  }
  return btoa(binary);
}

export function generateShareLink(analysis: AnalysisJson): string | null {
  if (typeof window === "undefined") return null;
  try {
    const encoded = encodeURIComponent(btoa(JSON.stringify(analysis)));
    return `${window.location.origin}/results#data=${encoded}`;
  } catch {
    return null;
  }
}
