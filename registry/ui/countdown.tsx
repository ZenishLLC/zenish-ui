"use client";

import { useEffect, useState } from "react";
import { NumberTicker } from "@/components/ui/number-ticker";
import { cn } from "@/lib/utils";

export type CountdownProps = {
  /** When it ends. */
  to: Date | string;
  onEnd?: () => void;
  /** Replaces the clock at zero. */
  endLabel?: string;
  className?: string;
};

const parts = (left: number) => [
  { label: "days", value: Math.floor(left / 86_400_000) },
  { label: "hours", value: Math.floor(left / 3_600_000) % 24 },
  { label: "minutes", value: Math.floor(left / 60_000) % 60 },
  { label: "seconds", value: Math.floor(left / 1000) % 60 },
];

export function Countdown({ to, onEnd, endLabel = "Time is up", className }: CountdownProps) {
  const end = new Date(to).getTime();
  const [left, setLeft] = useState<number>();
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const next = Math.max(0, end - Date.now());
      setLeft(next);
      // Wait for the next whole second, so digits change on time instead of drifting.
      if (next > 0) timer = setTimeout(tick, next % 1000 || 1000);
      else onEnd?.();
    };
    tick();
    return () => clearTimeout(timer);
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [end]);
  if (left === 0) return <p data-slot="countdown" role="status" className={cn("text-lg font-medium", className)}>{endLabel}</p>;
  const shown = parts(left ?? 0);
  return (
    <div data-slot="countdown" role="timer" aria-label={left === undefined ? "Countdown" : shown.slice(0, 3).map((part) => `${part.value} ${part.label}`).join(", ")} className={cn("flex gap-2", className)}>
      {shown.map((part) => (
        <div key={part.label} aria-hidden className={cn("flex min-w-15 flex-col items-center rounded-xl border border-border bg-card px-2 py-2.5 shadow-xs transition-opacity", left === undefined && "opacity-0")}>
          <NumberTicker value={part.value} format={{ minimumIntegerDigits: 2 }} className="text-2xl/7 font-medium" />
          <span className="text-xs text-muted-foreground">{part.label}</span>
        </div>
      ))}
    </div>
  );
}
