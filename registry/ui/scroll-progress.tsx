"use client";

import { motion, useScroll, useSpring } from "motion/react";
import type { RefObject } from "react";
import { cn } from "@/lib/utils";

export type ScrollProgressProps = {
  /** A scrolling element. Defaults to the page. */
  container?: RefObject<HTMLElement | null>;
  className?: string;
};

/** A hairline that fills as the reader moves through the page. */
export function ScrollProgress({ container, className }: ScrollProgressProps) {
  const { scrollYProgress } = useScroll({ container });
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 40, restDelta: 0.001 });
  return <motion.div aria-hidden data-slot="scroll-progress" style={{ scaleX }} className={cn("sticky inset-x-0 top-0 z-40 h-0.5 origin-left bg-control rtl:origin-right", className)} />;
}
