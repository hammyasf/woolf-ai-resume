import UploadForm from "@/components/upload-form";
import { Particles } from "@/components/magicui/particles";
import type { Metadata } from "next";
import HeroHeading from "@/components/HeroHeading";

export const metadata: Metadata = {
  title: "Upload & Analyze",
  description:
    "Upload a job description and a candidate CV to generate an AI-powered analysis and match score.",
};

export default function Home() {
  return (
    <>
      <div className="relative min-w-screen min-h-screen w-full h-full bg-black flex flex-col">
        <div className="absolute inset-0">
          <Particles />
        </div>
        <main className="min-h-full h-full w-full flex-1 flex items-center justify-center sm:p-12 z-10 container mx-auto">
          <div className="space-y-10 w-full">
            <HeroHeading />
            <div className="w-full">
              <UploadForm />
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
