"use client";

import React from "react";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";

export default function LottieLoader({ className = "w-44 h-44", invert = false }) {
  return (
    <div className={`${className} ${invert ? "brightness-0 invert" : ""}`}>
      <DotLottieReact
        src="/lottiefile/Horse%20Run.lottie"
        loop
        autoplay
      />
    </div>
  );
}
