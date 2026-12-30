"use client";

import { ImageCompare } from "@/components/ui/image-compare";

const houses = [
  { x: 14, width: 62, height: 128, tone: 34 },
  { x: 80, width: 54, height: 164, tone: 52 },
  { x: 138, width: 72, height: 112, tone: 26 },
  { x: 214, width: 50, height: 176, tone: 44 },
  { x: 268, width: 78, height: 136, tone: 60 },
];

/** The same street at noon and at ten in the evening. */
function Street({ night = false }: { night?: boolean }) {
  const wall = (tone: number) => (night ? `color-mix(in oklab, var(--chart-1) ${tone * 0.45}%, oklch(0.2 0.02 262))` : `color-mix(in oklab, var(--chart-4) ${tone}%, oklch(0.97 0.02 80))`);
  return (
    <svg viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice" className="size-full" aria-hidden>
      <rect width="360" height="240" fill={night ? "oklch(0.26 0.04 262)" : "oklch(0.92 0.035 225)"} />
      {houses.map((house, h) => (
        <g key={house.x} transform={`translate(${house.x} ${214 - house.height})`}>
          <rect width={house.width} height={house.height} fill={wall(house.tone)} />
          <path d={`M-3 0 ${house.width / 2} -18 ${house.width + 3} 0z`} fill={wall(house.tone + 26)} />
          {Array.from({ length: Math.floor((house.height - 40) / 28) * 2 }, (_, i) => {
            const lit = (i * 5 + h * 3) % 4 !== 0;
            return <rect key={i} x={i % 2 ? house.width - 24 : 10} y={14 + Math.floor(i / 2) * 28} width="14" height="18" fill={night ? (lit ? "oklch(0.86 0.12 85)" : "oklch(0.3 0.03 262)") : "oklch(0.99 0.005 90)"} />;
          })}
          <rect x={house.width / 2 - 7} y={house.height - 26} width="14" height="26" fill={wall(house.tone + 34)} />
        </g>
      ))}
      <rect y="214" width="360" height="26" fill={night ? "oklch(0.2 0.02 262)" : "oklch(0.86 0.012 80)"} />
    </svg>
  );
}

export default function ImageCompareDemo() {
  return <ImageCompare className="max-w-96" beforeLabel="Noon" afterLabel="10 pm" before={<Street />} after={<Street night />} defaultValue={52} />;
}
