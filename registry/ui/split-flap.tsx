"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const drum = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.,-+/&$%";
const half = "absolute inset-x-0 h-1/2 overflow-hidden bg-[oklch(0.24_0.004_264)] backface-hidden";
const glyph = "absolute inset-x-0 grid h-[200%] place-items-center";

export type SplitFlapProps = {
  children: string;
  /** Cells in the row. Shorter text is padded. */
  length?: number;
  /** Milliseconds per flap. */
  speed?: number;
  className?: string;
};

/** A departure board. Each cell flips through the drum until it reaches its letter. */
export function SplitFlap({ children, length = children.length, speed = 46, className }: SplitFlapProps) {
  const text = children.toUpperCase().padEnd(length).slice(0, length);
  return (
    <span data-slot="split-flap" className={cn("inline-flex gap-[0.08em] font-mono text-3xl font-medium text-[oklch(0.96_0_0)]", className)}>
      <span className="sr-only">{children}</span>
      {[...text].map((char, i) => (
        <Cell key={i} target={drum.includes(char) ? char : " "} speed={speed} delay={i * 28} />
      ))}
    </span>
  );
}

function Cell({ target, speed, delay }: { target: string; speed: number; delay: number }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState({ now: target, before: target });
  const at = useRef(target);
  useEffect(() => {
    if (at.current === target) return;
    if (reduce) {
      at.current = target;
      setShown({ now: target, before: target });
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      const before = at.current;
      const next = drum[(drum.indexOf(before) + 1) % drum.length]!;
      at.current = next;
      setShown({ now: next, before });
      if (next !== target) timer = setTimeout(step, speed);
    };
    timer = setTimeout(step, delay);
    return () => clearTimeout(timer);
  }, [target, speed, delay, reduce]);
  const { now, before } = shown;
  return (
    <span aria-hidden className="relative inline-block h-[1.5em] w-[0.95em] [perspective:6em]">
      <span className={cn(half, "top-0 rounded-t-[0.14em]")}><span className={cn(glyph, "top-0")}>{now}</span></span>
      <span className={cn(half, "bottom-0 rounded-b-[0.14em]")}><span className={cn(glyph, "bottom-0")}>{before}</span></span>
      {now === before ? null : (
        <span key={now} className="contents">
          <span className={cn(half, "top-0 origin-bottom rounded-t-[0.14em] animate-[flap-top_var(--flap)_ease-in_forwards]")} style={{ "--flap": `${speed / 2}ms` } as React.CSSProperties}><span className={cn(glyph, "top-0")}>{before}</span></span>
          <span className={cn(half, "bottom-0 origin-top rounded-b-[0.14em] animate-[flap-bottom_var(--flap)_ease-out_var(--flap)_forwards] [transform:rotateX(90deg)]")} style={{ "--flap": `${speed / 2}ms` } as React.CSSProperties}><span className={cn(glyph, "bottom-0")}>{now}</span></span>
        </span>
      )}
      <span className="absolute inset-x-0 top-1/2 h-px bg-black/70" />
      <style href="zenish-split-flap" precedence="default">{"@keyframes flap-top{to{transform:rotateX(-90deg)}}@keyframes flap-bottom{to{transform:rotateX(0)}}"}</style>
    </span>
  );
}
