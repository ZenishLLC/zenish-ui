"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";
import { cn } from "@/lib/utils";

const looks = {
  blur: { opacity: 0, filter: "blur(8px)", y: 6 },
  rise: { opacity: 0, y: "0.6em" },
  fade: { opacity: 0 },
};

export type TextRevealProps = {
  children: string;
  by?: "word" | "character";
  effect?: keyof typeof looks;
  /** Seconds between pieces. */
  stagger?: number;
  delay?: number;
  as?: "p" | "h1" | "h2" | "h3" | "span";
  className?: string;
};

/** Reveals once, when it scrolls into view. Screen readers get the plain sentence. */
export function TextReveal({ children, by = "word", effect = "blur", stagger = by === "word" ? 0.05 : 0.018, delay = 0, as: Tag = "p", className }: TextRevealProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();
  let index = 0;
  return (
    <Tag ref={ref} data-slot="text-reveal" className={cn("text-balance", className)}>
      <span className="sr-only">{children}</span>
      <span aria-hidden>
        {children.split(" ").map((word, w) => (
          <span key={w} className="inline-block whitespace-pre">
            {(by === "word" ? [word] : [...word]).map((piece, i) => (
              <motion.span
                key={i}
                className="inline-block"
                initial={looks[effect]}
                animate={seen || reduce ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
                transition={reduce ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: delay + index++ * stagger }}
              >
                {piece}
              </motion.span>
            ))}{" "}
          </span>
        ))}
      </span>
    </Tag>
  );
}
