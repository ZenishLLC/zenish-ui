"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

const looks = {
  scale: { opacity: 0, scale: 0.5, filter: "blur(3px)" },
  roll: { opacity: 0, y: 12 },
  turn: { opacity: 0, rotate: -70, scale: 0.6 },
};

export type IconSwapProps = {
  /** Changes when the icon should change. */
  state: string | number | boolean;
  children: ReactNode;
  effect?: keyof typeof looks;
  className?: string;
};

/** Crossfades between icons in one spot: play and pause, copy and check, menu and close. */
export function IconSwap({ state, children, effect = "scale", className }: IconSwapProps) {
  const reduce = useReducedMotion();
  const from = looks[effect];
  return (
    <span data-slot="icon-swap" className={cn("relative inline-grid place-items-center", className)}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={String(state)}
          className="inline-flex"
          initial={from}
          animate={{ opacity: 1, scale: 1, y: 0, rotate: 0, filter: "blur(0px)" }}
          exit={{ ...from, ...("y" in from ? { y: -12 } : {}), ...("rotate" in from ? { rotate: 70 } : {}) }}
          transition={reduce ? instant : { ...motionPresets.snap, filter: motionPresets.fade, opacity: motionPresets.fade }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
