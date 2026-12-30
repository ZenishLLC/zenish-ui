"use client";

import { TiltCard } from "@/components/ui/tilt-card";

export default function TiltCardDemo() {
  return (
    <TiltCard className="flex aspect-[1.586] w-full max-w-80 flex-col justify-between bg-[linear-gradient(135deg,oklch(0.34_0.03_264),oklch(0.19_0.015_264))] p-5 text-white shadow-xl">
      <div className="flex items-start justify-between">
        <span className="font-medium">Northwind</span>
        <svg viewBox="0 0 36 28" className="w-9" aria-hidden>
          <rect width="36" height="28" rx="6" fill="oklch(0.84 0.07 85)" />
          <path d="M0 10h11v8H0M36 10H25v8h11M11 0v28M25 0v28" fill="none" stroke="oklch(0.6 0.07 80)" />
        </svg>
      </div>
      <div>
        <p className="font-mono text-base tracking-[0.12em]">•••• •••• •••• 8204</p>
        <div className="mt-2 flex justify-between text-xs text-white/80">
          <span>Ada Okafor</span>
          <span className="tabular-nums">09/29</span>
        </div>
      </div>
    </TiltCard>
  );
}
