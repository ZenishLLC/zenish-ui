"use client";

import { ImageTrail } from "@/components/ui/image-trail";

const prints = [
  ["--chart-1", "M0 70q25-18 50 0t50 0v50H0z"],
  ["--chart-3", "M50 30a28 28 0 1 1 0 56 28 28 0 0 1 0-56z"],
  ["--chart-4", "M10 100 50 24l40 76z"],
  ["--chart-2", "M20 20h24v80H20zM56 44h24v56H56z"],
  ["--chart-5", "M50 20 86 60 50 100 14 60z"],
] as const;

export default function ImageTrailDemo() {
  return (
    <ImageTrail
      className="grid h-80 w-full max-w-md place-items-center rounded-3xl border border-border bg-card shadow-sm"
      images={prints.map(([hue, d]) => (
        <svg key={hue} viewBox="0 0 100 120" aria-hidden>
          <rect width="100" height="120" fill={`color-mix(in oklab, var(${hue}) 26%, white)`} />
          <path d={d} fill={`var(${hue})`} />
        </svg>
      ))}
    >
      <p className="pointer-events-none text-3xl font-medium tracking-tight">Prints, 2019 to 2027</p>
    </ImageTrail>
  );
}
