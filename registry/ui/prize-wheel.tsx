"use client";

import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type PrizeWheelProps = {
  prizes: { id: string; label: string }[];
  /** Decide the result on your server and return its id. */
  onSpin: () => Promise<string> | string;
  onResult?: (id: string) => void;
  label?: string;
  className?: string;
};

const colors = ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5"];

/** The wheel lands where `onSpin` says. It never picks the prize itself. */
export function PrizeWheel({ prizes, onSpin, onResult, label = "Spin", className }: PrizeWheelProps) {
  const rotate = useMotionValue(0);
  const reduce = useReducedMotion();
  const [busy, setBusy] = useState(false);
  const [won, setWon] = useState<string>();
  const slice = 360 / prizes.length;
  const point = (radius: number, degrees: number) => `${(100 + radius * Math.sin((degrees * Math.PI) / 180)).toFixed(2)} ${(100 - radius * Math.cos((degrees * Math.PI) / 180)).toFixed(2)}`;
  const spin = async () => {
    setBusy(true);
    setWon(undefined);
    try {
      const id = await onSpin();
      const at = prizes.findIndex((prize) => prize.id === id);
      if (at < 0) return;
      const now = rotate.get();
      const turns = reduce ? 0 : 5;
      const target = now + turns * 360 + ((((-at * slice - now) % 360) + 360) % 360);
      await animate(rotate, target, { duration: reduce ? 0 : 4.2, ease: [0.12, 0.75, 0.1, 1] });
      setWon(prizes[at]!.label);
      onResult?.(id);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div data-slot="prize-wheel" className={cn("flex w-full max-w-64 flex-col items-center gap-4", className)}>
      <div className="relative w-full">
        <motion.svg viewBox="0 0 200 200" role="img" aria-label={`Prizes: ${prizes.map((prize) => prize.label).join(", ")}`} style={{ rotate }} className="w-full rounded-full bg-card p-1.5 shadow-lg ring-1 ring-border">
          {prizes.map((prize, i) => {
            const color = `var(${colors[i % colors.length]})`;
            return (
              <g key={prize.id}>
                <path d={`M100 100L${point(99, i * slice - slice / 2)}A99 99 0 0 1 ${point(99, i * slice + slice / 2)}Z`} fill={`color-mix(in oklab, ${color} ${i % 2 ? 30 : 46}%, white)`} className="stroke-card" strokeWidth="1.5" />
                <text transform={`rotate(${i * slice} 100 100)`} x="100" y="28" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="black">
                  {prize.label}
                </text>
              </g>
            );
          })}
          <circle cx="100" cy="100" r="15" className="fill-card" />
          <circle cx="100" cy="100" r="5" className="fill-foreground" />
        </motion.svg>
        <svg viewBox="0 0 20 24" aria-hidden className="absolute -top-2 left-1/2 w-6 -translate-x-1/2 fill-foreground drop-shadow-md">
          <path d="M3 2h14a2 2 0 0 1 1.800 2.800L11 21a1.200 1.200 0 0 1-2 0L1.200 4.800A2 2 0 0 1 3 2z" />
        </svg>
      </div>
      <Button onClick={() => void spin()} disabled={busy} className="min-w-28">{label}</Button>
      <p role="status" className="h-5 text-sm font-medium">{won}</p>
    </div>
  );
}
