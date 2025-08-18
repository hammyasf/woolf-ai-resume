export type AnalysisJson = {
  matchScore: number;
  strengths: string[];
  weaknesses: string[];
  summary: string;
  recommendations: string[];
  candidate?: {
    name?: string;
    email?: string;
    phone?: string;
    location?: string;
    title?: string;
  };
};
