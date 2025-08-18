"use client";

import { LineShadowText } from "@/components/magicui/line-shadow-text";

export default function HeroHeading() {
  const shadowColor = "white"; // site runs dark by default
  return (
    <div className="mx-auto max-w-3xl text-center space-y-4">
      <h1 className="text-balance font-semibold leading-tight tracking-tighter text-4xl sm:text-5xl md:text-6xl lg:text-7xl">
        AI Resume{" "}
        <LineShadowText className="italic" shadowColor={shadowColor}>
          Matching
        </LineShadowText>
      </h1>
      <p className="text-pretty text-white/70 text-base sm:text-lg">
        Upload a job description and a candidate CV. Get a concise match score,
        strengths, weaknesses, and actionable recommendations—instantly.
      </p>
    </div>
  );
}
