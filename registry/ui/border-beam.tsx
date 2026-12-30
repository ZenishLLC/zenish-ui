"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type BorderBeamProps = {
  /** Seconds per lap. */
  duration?: number;
  /** Length of the beam in pixels. */
  size?: number;
  className?: string;
};

/** A light that travels the edge of its positioned, rounded parent. Use it while something is working. */
export function BorderBeam({ duration = 5, size = 120, className }: BorderBeamProps) {
  const reduce = useReducedMotion();
  return (
    <span aria-hidden data-slot="border-beam" className={cn("pointer-events-none absolute -inset-px overflow-hidden rounded-[inherit] p-px [mask-clip:content-box,border-box] [mask-composite:exclude] [mask-image:linear-gradient(black,black),linear-gradient(black,black)]", className)}>
      {reduce ? (
        <span className="absolute inset-0 bg-brand/60" />
      ) : (
        <motion.span
          className="absolute aspect-square bg-[linear-gradient(to_left,var(--brand),color-mix(in_oklab,var(--chart-2)_80%,transparent),transparent)]"
          style={{ width: size, offsetPath: `rect(0 auto auto 0 round ${size}px)` }}
          initial={{ offsetDistance: "0%" }}
          animate={{ offsetDistance: "100%" }}
          transition={{ duration, ease: "linear", repeat: Infinity }}
        />
      )}
    </span>
  );
}
