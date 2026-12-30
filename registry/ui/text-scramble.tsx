"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const glyphs = "abcdefghijklmnopqrstuvwxyz0123456789#%&/<>+=";

export type TextScrambleProps = {
  children: string;
  /** Milliseconds to settle. */
  duration?: number;
  /** Plays again on hover. */
  replayOnHover?: boolean;
  className?: string;
};

/** Letters settle from left to right. Best in a monospace face, where the width holds still. */
export function TextScramble({ children, duration = 900, replayOnHover = true, className }: TextScrambleProps) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(children);
  const frame = useRef(0);
  const play = () => {
    cancelAnimationFrame(frame.current);
    if (reduce) return setShown(children);
    const start = performance.now();
    let last = 0;
    const tick = (now: number) => {
      const settled = Math.floor(((now - start) / duration) * children.length);
      if (settled >= children.length) return setShown(children);
      if (now - last > 38) {
        last = now;
        setShown([...children].map((char, i) => (i < settled || /\s/.test(char) ? char : glyphs[Math.floor(Math.random() * glyphs.length)])).join(""));
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };
  useEffect(() => {
    play();
    return () => cancelAnimationFrame(frame.current);
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [children, duration, reduce]);
  return (
    <span data-slot="text-scramble" onPointerEnter={replayOnHover ? play : undefined} className={cn("font-mono", className)}>
      <span className="sr-only">{children}</span>
      <span aria-hidden>{shown}</span>
    </span>
  );
}
