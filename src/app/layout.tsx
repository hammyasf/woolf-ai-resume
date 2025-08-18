import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "filepond/dist/filepond.min.css";
import { TRPCProvider } from "@/trpc/provider";
import { Toaster } from "@/components/ui/sonner";
import Header from "@/components/Header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Woolf AI Resume Analyzer",
    template: "%s | Woolf AI Resume Analyzer",
  },
  description:
    "Upload a job description and a candidate CV to get an AI-powered match score, strengths, weaknesses, and actionable recommendations.",
  applicationName: "Woolf AI Resume Analyzer",
  openGraph: {
    title: "Woolf AI Resume Analyzer",
    description:
      "Upload a job description and a candidate CV to get an AI-powered match score, strengths, weaknesses, and actionable recommendations.",
    url: "/",
    siteName: "Woolf AI Resume Analyzer",
    images: [
      {
        url: "/logo-b.svg",
        width: 1200,
        height: 630,
        alt: "Woolf AI Resume Analyzer",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Woolf AI Resume Analyzer",
    description:
      "Upload a job description and a candidate CV to get an AI-powered match score, strengths, weaknesses, and actionable recommendations.",
    images: ["/logo-b.svg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-black`}
      >
        <TRPCProvider>
          <Header />
          {children}
          <Toaster
            richColors
            position="top-right"
            closeButton
            expand
            theme="system"
          />
        </TRPCProvider>
      </body>
    </html>
  );
}
