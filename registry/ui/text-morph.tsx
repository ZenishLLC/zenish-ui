"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Letters shared by the old and new text slide to their new place. The rest fade. */
export function TextMorph({ children, className }: { children: string; className?: string }) {
  const id = useId();
  const reduce = useReducedMotion();
  const seen = new Map<string, number>();
  const letters = [...children].map((char) => {
    const count = seen.get(char) ?? 0;
    seen.set(char, count + 1);
    return { char, key: `${id}${char}${count}` };
  });
  return (
    <span data-slot="text-morph" className={cn("inline-flex", className)}>
      <span className="sr-only">{children}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        {letters.map(({ char, key }) => (
          <motion.span
            key={key}
            aria-hidden
            layout={reduce ? false : "position"}
            initial={{ opacity: 0, filter: "blur(3px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(3px)" }}
            transition={reduce ? instant : { layout: motionPresets.glide, default: motionPresets.fade }}
            className="inline-block whitespace-pre"
          >
            {char}
          </motion.span>
        ))}
      </AnimatePresence>
    </span>
  );
}
