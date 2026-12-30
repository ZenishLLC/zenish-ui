"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Glides to its content's height whenever that changes, so panels never jump. */
export function AutoHeight({ children, className }: { children: ReactNode; className?: string }) {
  const inner = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [height, setHeight] = useState<number>();
  useEffect(() => {
    if (!inner.current) return;
    const observer = new ResizeObserver(([entry]) => entry && setHeight(entry.borderBoxSize[0]?.blockSize));
    observer.observe(inner.current);
    return () => observer.disconnect();
  }, []);
  return (
    <motion.div data-slot="auto-height" initial={false} animate={{ height: height ?? "auto" }} transition={reduce ? instant : motionPresets.glide} className={cn("overflow-hidden", className)}>
      <div ref={inner}>{children}</div>
    </motion.div>
  );
}
