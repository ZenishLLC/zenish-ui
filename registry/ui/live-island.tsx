"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState, type ReactNode } from "react";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type LiveIslandProps = {
  /** One line shown while small. */
  compact: ReactNode;
  /** Details and controls shown while open. */
  children: ReactNode;
  /** Changes when the activity changes, so its content crossfades. */
  activity: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  "aria-label": string;
};

/** A dark pill for one ongoing thing, such as a call or a timer, that opens in place. */
export function LiveIsland({ compact, children, activity, open: controlled, defaultOpen = false, onOpenChange, className, "aria-label": ariaLabel }: LiveIslandProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = controlled ?? inner;
  const reduce = useReducedMotion();
  const set = (next: boolean) => {
    setInner(next);
    onOpenChange?.(next);
  };
  const fade = { initial: { opacity: 0, filter: "blur(4px)", scale: 0.96 }, animate: { opacity: 1, filter: "blur(0px)", scale: 1 }, exit: { opacity: 0, filter: "blur(4px)", scale: 0.96 }, transition: reduce ? instant : motionPresets.fade };
  return (
    <motion.section
      layout={!reduce}
      aria-label={ariaLabel}
      data-slot="live-island"
      onKeyDown={(event) => event.key === "Escape" && open && set(false)}
      transition={reduce ? instant : { type: "spring", stiffness: 380, damping: 30, mass: 0.9 }}
      style={{ borderRadius: open ? 28 : 22 }}
      className={cn("dark w-fit max-w-full overflow-hidden bg-[oklch(0.16_0.004_264)] text-foreground shadow-xl ring-1 ring-white/10", className)}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {open ? (
          <motion.div key={`${activity}-open`} layout={reduce ? false : "position"} {...fade} className="p-4">
            {children}
          </motion.div>
        ) : (
          <motion.button
            key={`${activity}-small`}
            layout={reduce ? false : "position"}
            {...fade}
            type="button"
            aria-expanded={false}
            onClick={() => set(true)}
            className="flex h-11 cursor-default items-center gap-3 rounded-full px-4 text-[13px] font-medium outline-none focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-ring"
          >
            {compact}
          </motion.button>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
