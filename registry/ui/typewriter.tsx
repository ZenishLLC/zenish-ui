"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type TypewriterProps = {
  /** Typed, held, erased and replaced in turn. */
  words: string[];
  /** Milliseconds per letter. */
  speed?: number;
  /** Milliseconds a finished word stays. */
  hold?: number;
  className?: string;
};

export function Typewriter({ words, speed = 62, hold = 1700, className }: TypewriterProps) {
  const reduce = useReducedMotion();
  const [at, setAt] = useState({ word: 0, length: words[0]?.length ?? 0, erasing: false });
  const word = words[at.word % words.length] ?? "";
  useEffect(() => {
    if (words.length < 2) return;
    const full = at.length >= word.length && !at.erasing;
    const wait = reduce ? hold + 900 : full ? hold : at.erasing ? speed / 2 : speed;
    const timer = setTimeout(() => {
      const next = (at.word + 1) % words.length;
      if (reduce) setAt({ word: next, length: words[next]!.length, erasing: false });
      else if (full) setAt({ ...at, erasing: true });
      else if (at.erasing && at.length === 0) setAt({ word: next, length: 1, erasing: false });
      else setAt({ ...at, length: at.length + (at.erasing ? -1 : 1) });
    }, wait);
    return () => clearTimeout(timer);
  }, [at, word, words, speed, hold, reduce]);
  return (
    <span data-slot="typewriter" className={cn("inline-grid", className)}>
      <span className="sr-only">{words.join(", ")}</span>
      {words.map((option) => (
        <span key={option} aria-hidden className="invisible col-start-1 row-start-1 pe-[0.12em]">
          {option}
        </span>
      ))}
      <span aria-hidden className="col-start-1 row-start-1">
        {word.slice(0, at.length)}
        <span className="ms-[0.06em] inline-block h-[1em] w-[0.07em] translate-y-[0.14em] animate-caret rounded-full bg-brand" />
      </span>
    </span>
  );
}
