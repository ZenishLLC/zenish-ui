"use client";
import { type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type VoiceOrbProps = Omit<ComponentProps<"span">, keyof VoiceOrbData> & VoiceOrbData;
type VoiceOrbData = { level: number; state: "listening" | "speaking" | "muted" };
export function VoiceOrb({ level, state, className, ...props }: VoiceOrbProps) {
  const energy = state === "muted" ? 0 : Math.max(0, Math.min(1, level));
  return (
    <span data-slot="voice-orb" className={cn("inline-flex size-32", className)} {...props}>
      <svg
        viewBox="0 0 100 100"
        role="img"
        aria-label={state}
        className={cn(
          "size-full fill-none stroke-current",
          state === "muted" ? "text-muted-foreground" : state === "speaking" ? "text-brand" : "text-foreground",
        )}
      >
        {Array.from({ length: 14 }, (_, i) => (
          <ellipse
            key={i}
            cx="50"
            cy="50"
            rx={42 - i * 0.72}
            ry={38 - energy * 19 - i * 0.72}
            strokeWidth="1.1"
            opacity={0.25 + i * 0.046}
            transform={"rotate(" + (i * 12 + energy * 45) + " 50 50)"}
            className="transition-all duration-150"
          />
        ))}
      </svg>
    </span>
  );
}
