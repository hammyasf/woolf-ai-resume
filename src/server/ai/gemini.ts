type GenerateContentRequest = {
  contents: Array<{
    role?: string;
    parts: Array<
      { text: string } | { inline_data: { mime_type: string; data: string } }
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

type PdfMode = { jobPdfBase64?: string; cvPdfBase64?: string };
type TextMode = { jobText?: string; cvText?: string };

export async function invokeGemini({
  token,
  endpoint = process.env.GEMINI_ENDPOINT ?? DEFAULT_ENDPOINT,
  ...rest
}: PdfMode & TextMode & { token: string; endpoint?: string }) {
  const systemPrompt = `You are a talent assessment analyst. Given a job description PDF and a candidate CV PDF, analyze and return a concise JSON with the following shape:
{
  "matchScore": number, // 0-100
  "strengths": string[],
  "weaknesses": string[],
  "summary": string,
  "recommendations": string[],
  "candidate": {
    "name"?: string,
    "email"?: string,
    "phone"?: string,
    "location"?: string,
    "title"?: string
  }
}
Ensure strict JSON with no extra commentary.`;

  const parts: GenerateContentRequest["contents"][number]["parts"] = [
    { text: systemPrompt },
  ];

  if (rest.jobPdfBase64 && rest.cvPdfBase64) {
    parts.push(
      {
        inline_data: { mime_type: "application/pdf", data: rest.jobPdfBase64 },
      },
      { inline_data: { mime_type: "application/pdf", data: rest.cvPdfBase64 } }
    );
  } else if (rest.jobText && rest.cvText) {
    parts.push(
      { text: `Job Description:\n${rest.jobText}` },
      { text: `Candidate CV:\n${rest.cvText}` }
    );
  } else {
    throw new Error("Invalid input: expected either PDFs or text for both");
  }

  const requestBody: GenerateContentRequest = {
    contents: [
      {
        role: "user",
        parts,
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
    throw new Error(
      `Gemini request failed: ${res.status} ${res.statusText} - ${text}`
    );
  }

  const data = (await res.json()) as GenerateContentResponse;
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  return text;
}
