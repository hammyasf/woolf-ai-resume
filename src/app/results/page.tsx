import ResultsClient from "./Client";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Results",
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "/results",
  },
};

export default function ResultsPage() {
  return <ResultsClient />;
}
