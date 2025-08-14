import UploadForm from "@/app/(home)/upload-form";

export default function Home() {
  return (
    <main className="min-h-screen w-full flex items-start justify-center p-8 sm:p-12">
      <div className="w-full max-w-4xl">
        <h1 className="text-2xl font-semibold mb-2">Woolf AI Resume Analyzer</h1>
        <p className="text-sm text-muted-foreground mb-6">
          Upload a job description and a candidate CV (PDF). The server will analyze match, strengths, and weaknesses using Gemini.
        </p>
        <UploadForm />
      </div>
    </main>
  );
}
