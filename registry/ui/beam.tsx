"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useState, type RefObject } from "react";
import { cn } from "@/lib/utils";

export type BeamProps = {
  /** Positioned parent that holds both ends. */
  container: RefObject<HTMLElement | null>;
  from: RefObject<HTMLElement | null>;
  to: RefObject<HTMLElement | null>;
  /** Pixels the line bends. */
  curve?: number;
  /** Seconds per pulse. */
  duration?: number;
  delay?: number;
  reverse?: boolean;
  className?: string;
};

/** A line between two elements with a pulse of light moving along it. Follows layout changes. */
export function Beam({ container, from, to, curve = 0, duration = 2.6, delay = 0, reverse, className }: BeamProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [line, setLine] = useState<{ d: string; width: number; height: number; ends: number[] }>();
  useEffect(() => {
    const read = () => {
      if (!container.current || !from.current || !to.current) return;
      const box = container.current.getBoundingClientRect();
      const middle = (node: HTMLElement) => {
        const at = node.getBoundingClientRect();
        return [at.left - box.left + at.width / 2, at.top - box.top + at.height / 2] as const;
      };
      const [x1, y1] = middle(from.current);
      const [x2, y2] = middle(to.current);
      setLine({ d: `M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - curve} ${x2} ${y2}`, width: box.width, height: box.height, ends: [x1, y1, x2, y2] });
    };
    read();
    const observer = new ResizeObserver(read);
    [container, from, to].forEach((ref) => ref.current && observer.observe(ref.current));
    return () => observer.disconnect();
  }, [container, from, to, curve]);
  if (!line) return null;
  const [x1 = 0, y1 = 0, x2 = 0, y2 = 0] = line.ends;
  const start = reverse ? 1 : -0.3;
  const end = reverse ? -0.3 : 1;
  const at = (t: number) => ({ x1: x1 + (x2 - x1) * t, y1: y1 + (y2 - y1) * t, x2: x1 + (x2 - x1) * (t + 0.3), y2: y1 + (y2 - y1) * (t + 0.3) });
  const a = at(start);
  const b = at(end);
  return (
    <svg aria-hidden data-slot="beam" width={line.width} height={line.height} className={cn("pointer-events-none absolute inset-0 overflow-visible", className)} fill="none">
      <path d={line.d} className="stroke-border" strokeWidth="1.5" />
      {reduce ? null : (
        <>
          <path d={line.d} stroke={`url(#${id})`} strokeWidth="2" strokeLinecap="round" />
          <motion.linearGradient id={id} gradientUnits="userSpaceOnUse" initial={a} animate={{ x1: [a.x1, b.x1], y1: [a.y1, b.y1], x2: [a.x2, b.x2], y2: [a.y2, b.y2] }} transition={{ duration, delay, repeat: Infinity, repeatDelay: 0.5, ease: [0.5, 0, 0.3, 1] }}>
            <stop stopColor="var(--brand)" stopOpacity="0" />
            <stop offset="0.5" stopColor="var(--brand)" />
            <stop offset="1" stopColor="var(--chart-2)" stopOpacity="0" />
          </motion.linearGradient>
        </>
      )}
    </svg>
  );
}
