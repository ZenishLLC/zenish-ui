"use client";

import type { ReactNode } from "react";
import { Masonry } from "@/components/ui/masonry";

const tint = (token: string, amount: number, base = "white") => `color-mix(in oklab, var(${token}) ${amount}%, ${base})`;

/** Three drawn material samples, in place of photos. */
const terrazzo = (
  <svg viewBox="0 0 130 84" preserveAspectRatio="xMidYMid slice" className="block h-21 w-full" aria-hidden>
    <rect width="130" height="84" fill={tint("--chart-3", 12)} />
    {Array.from({ length: 34 }, (_, i) => (
      <path key={i} d="M0-4 5-1 3 4-4 3z" transform={`translate(${(i * 47) % 130} ${(i * 29) % 84}) rotate(${i * 53}) scale(${0.7 + (i % 4) * 0.35})`} fill={tint(["--chart-4", "--chart-3", "--chart-1", "--chart-2"][i % 4]!, 48)} />
    ))}
  </svg>
);
const oak = (
  <svg viewBox="0 0 130 96" preserveAspectRatio="xMidYMid slice" className="block h-24 w-full" fill="none" aria-hidden>
    <rect width="130" height="96" fill={tint("--chart-3", 34)} />
    {Array.from({ length: 13 }, (_, i) => (
      <path key={i} d={`M-4 ${i * 8}C40 ${i * 8 - 6} 58 ${i * 8 + (i > 5 ? 9 : -9)} 134 ${i * 8 + 2}`} stroke={tint("--chart-3", 62, "black")} strokeOpacity="0.28" />
    ))}
  </svg>
);
const tile = (
  <svg viewBox="0 0 130 64" preserveAspectRatio="xMidYMid slice" className="block h-16 w-full" aria-hidden>
    <rect width="130" height="64" fill={tint("--chart-2", 16)} />
    {Array.from({ length: 21 }, (_, i) => (
      <path key={i} d="M0 0h19v19a19 19 0 0 1-19-19z" transform={`translate(${(i % 7) * 20} ${Math.floor(i / 7) * 20 + 2}) rotate(${(i % 4) * 90} 9.5 9.5)`} fill={tint("--chart-1", 58)} />
    ))}
  </svg>
);

const notes: { id: string; text: string; sample?: ReactNode }[] = [
  { id: "1", text: "Terrazzo for the hall.", sample: terrazzo },
  { id: "2", text: "Sample arrives Thursday. Check it in daylight before saying yes." },
  { id: "3", text: "Oak, not ash.", sample: oak },
  { id: "4", text: "Window seat: 46 cm deep, storage below, two cushions." },
  { id: "5", text: "Behind the sink?", sample: tile },
  { id: "6", text: "The baker on Pier Street has the lamp we want." },
  { id: "7", text: "Shelf height 32 cm." },
];

export default function MasonryDemo() {
  return (
    <Masonry items={notes} getId={(note) => note.id} columnWidth={130} gap={10} className="max-w-md">
      {(note) => (
        <div className="overflow-hidden rounded-xl border border-border bg-card text-[13px]/5 shadow-xs">
          {note.sample}
          <p className="p-3">{note.text}</p>
        </div>
      )}
    </Masonry>
  );
}
