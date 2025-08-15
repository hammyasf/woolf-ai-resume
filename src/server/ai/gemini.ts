type GenerateContentRequest = {
  contents: Array<{
    role?: string;
    parts: Array<
      | { text: string }
      | { inline_data: { mime_type: string; data: string } }
    >;
  }>;
  generationConfig?: {
    temperature?: number;
    topP?: number;
    topK?: number;
    maxOutputTokens?: number;
  };
  safetySettings?: unknown[];
};

type CandidatePart = { text?: string };

type GenerateContentResponse = {
  candidates?: Array<{
    content?: { parts?: CandidatePart[] };
  }>;
};

const DEFAULT_ENDPOINT = "https://intertest.woolf.engineering/invoke";

export async function invokeGemini({
  jobPdfBase64,
  cvPdfBase64,
  token,
  endpoint = process.env.GEMINI_ENDPOINT ?? DEFAULT_ENDPOINT,
}: {
  jobPdfBase64: string;
  cvPdfBase64: string;
  token: string;
  endpoint?: string;
}) {
  const systemPrompt = `You are a talent assessment analyst. Given a job description PDF and a candidate CV PDF, analyze and return a concise JSON with the following shape:
{
  "matchScore": number, // 0-100
  "strengths": string[],
  "weaknesses": string[],
  "summary": string,
  "recommendations": string[]
}
Ensure strict JSON with no extra commentary.`;

  const requestBody: GenerateContentRequest = {
    contents: [
      {
        role: "user",
        parts: [
          { text: systemPrompt },
          { inline_data: { mime_type: "application/pdf", data: jobPdfBase64 } },
          { inline_data: { mime_type: "application/pdf", data: cvPdfBase64 } },
        ],
      },
    ],
    generationConfig: { temperature: 0.2, maxOutputTokens: 1024 },
  };

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // The proxy expects the token directly in Authorization (no scheme)
      Authorization: `${token.trim()}`,
    },
    body: JSON.stringify(requestBody),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gemini request failed: ${res.status} ${res.statusText} - ${text}`);
  }

  const data = (await res.json()) as GenerateContentResponse;
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  return text;
}
