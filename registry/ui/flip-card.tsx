"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState, type ReactNode } from "react";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type FlipCardProps = {
  front: ReactNode;
  back: ReactNode;
  flipped?: boolean;
  defaultFlipped?: boolean;
  onFlippedChange?: (flipped: boolean) => void;
  className?: string;
  /** Says what turning it over shows, such as "Show the answer". */
  "aria-label": string;
};

/** Text only on both sides: the whole card is one button. */
export function FlipCard({ front, back, flipped: controlled, defaultFlipped = false, onFlippedChange, className, "aria-label": ariaLabel }: FlipCardProps) {
  const [inner, setInner] = useState(defaultFlipped);
  const flipped = controlled ?? inner;
  const reduce = useReducedMotion();
  const face = "absolute inset-0 flex flex-col overflow-hidden rounded-3xl border border-border bg-card p-6 text-start shadow-md backface-hidden";
  return (
    <div data-slot="flip-card" className={cn("relative aspect-[4/3] w-full max-w-76 [perspective:1100px]", className)}>
      <motion.div className="size-full transform-3d" initial={false} animate={{ rotateY: flipped ? 180 : 0 }} transition={reduce ? instant : motionPresets.settle}>
        <div className={face} aria-hidden={flipped}>{front}</div>
        <div className={cn(face, "[transform:rotateY(180deg)]")} aria-hidden={!flipped}>{back}</div>
      </motion.div>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-pressed={flipped}
        onClick={() => {
          setInner(!flipped);
          onFlippedChange?.(!flipped);
        }}
        className="absolute inset-0 cursor-default rounded-3xl outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      />
    </div>
  );
}
