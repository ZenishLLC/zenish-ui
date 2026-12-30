import { ProgressiveBlur } from "@/components/ui/progressive-blur";

const lemons = [
  { x: 82, y: 60, turn: -24 },
  { x: 196, y: 92, turn: 32 },
  { x: 92, y: 164, turn: 14 },
  { x: 222, y: 222, turn: -40 },
];

export default function ProgressiveBlurDemo() {
  return (
    <figure className="relative isolate h-72 w-full max-w-72 overflow-hidden rounded-2xl shadow-lg">
      <svg viewBox="0 0 280 288" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
        <rect width="280" height="288" fill="oklch(0.46 0.06 165)" />
        {lemons.map((lemon) => (
          <g key={lemon.x} transform={`translate(${lemon.x} ${lemon.y}) rotate(${lemon.turn})`}>
            <path d="M-8-34C-40-62-66-52-78-40c22 20 48 22 70 6z" fill="oklch(0.6 0.09 155)" />
            <path d="M0-52c5 0 6 8 12 12 18 8 28 22 28 40S30 32 12 40c-6 4-7 11-12 11s-6-7-12-11c-18-8-28-22-28-40s10-32 28-40c6-4 7-12 12-12z" fill="oklch(0.87 0.14 95)" />
          </g>
        ))}
      </svg>
      <ProgressiveBlur className="h-1/2" />
      <figcaption className="absolute inset-x-0 bottom-0 z-2 p-5 text-white [text-shadow:0_1px_12px_rgb(0_0_0/0.5)]">
        <span className="block font-medium">Lemons, after lunch</span>
        <span className="text-[13px]">Cut paper, 40 by 50 cm</span>
      </figcaption>
    </figure>
  );
}
