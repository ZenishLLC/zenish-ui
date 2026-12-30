"use client";

import { motion, useReducedMotion } from "motion/react";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type NumberTickerProps = {
  value: number;
  format?: Intl.NumberFormatOptions;
  locale?: string;
  className?: string;
};

const digits = Array.from({ length: 10 }, (_, i) => i);

/** Each digit rolls to its new value. Places are keyed from the right, so growing numbers stay put. */
export function NumberTicker({ value, format, locale = "en-US", className }: NumberTickerProps) {
  const reduce = useReducedMotion();
  const text = new Intl.NumberFormat(locale, format).format(value);
  const chars = [...text];
  return (
    <span data-slot="number-ticker" className={cn("inline-flex tabular-nums", className)}>
      <span className="sr-only">{text}</span>
      {chars.map((char, i) => {
        const key = chars.length - i;
        if (!/\d/.test(char)) {
          return (
            <span key={`${key}${char}`} aria-hidden>
              {char}
            </span>
          );
        }
        return (
          <span key={key} aria-hidden className="relative inline-block h-[1lh] overflow-hidden [mask-image:linear-gradient(transparent,black_12%,black_88%,transparent)]">
            <span className="invisible">0</span>
            <motion.span className="absolute inset-x-0 top-0 flex flex-col text-center" initial={false} animate={{ y: `${-Number(char) * 10}%` }} transition={reduce ? instant : { ...motionPresets.settle, delay: (chars.length - i) * 0.02 }}>
              {digits.map((digit) => (
                <span key={digit} className="h-[1lh]">
                  {digit}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}
