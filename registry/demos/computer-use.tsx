"use client";
import { ComputerUse } from "@/components/ai/computer-use";
export default function ComputerUseDemo() {
  return (
    <ComputerUse location="trails.example.org" action="Checking campsite availability" pointer={{ x: 0.85, y: 0.81 }}>
      <svg viewBox="0 0 440 136" className="w-full bg-card dark:bg-foreground" aria-hidden>
        <rect width="440" height="136" className="fill-chart-2/15" />
        <circle cx="322" cy="48" r="26" className="fill-chart-3" />
        <path d="M0 92 70 49 103 69 166 14 249 78 267 63 325 82 400 46 440 74V136H0Z" className="fill-chart-1/45" />
        <path d="m124 51 42-37 46 35-30-11-9 8-13-9Z" className="fill-card dark:fill-foreground" />
        <path d="M0 42Q90 60 196 119Q280 132 440 51V136H0Z" className="fill-chart-1/70" />
        <path d="M0 76Q138 100 232 136H0M440 74Q339 91 257 136H440" className="fill-chart-1" />
      </svg>
      <div className="flex items-center justify-between gap-2 p-5">
        <div>
          <strong className="font-medium">Valley Loop</strong>
          <p className="text-xs text-muted-foreground">June 12 to 14</p>
        </div>
        <span className="rounded-lg bg-primary px-3 py-2 text-xs text-primary-foreground">Check dates</span>
      </div>
    </ComputerUse>
  );
}
