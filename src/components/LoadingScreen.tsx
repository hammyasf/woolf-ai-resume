"use client";

import Lottie from "lottie-react";
import animationData from "@/animations/loading.json";

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-background/80 backdrop-blur-xl">
      <div className="w-64 h-64">
        <Lottie
          animationData={animationData}
          loop
          autoplay
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </div>
  );
}
