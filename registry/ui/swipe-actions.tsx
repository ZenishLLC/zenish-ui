"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

const tones = { neutral: "bg-foreground/60 text-background", brand: "bg-brand text-brand-foreground", destructive: "bg-destructive text-destructive-foreground" };
export type SwipeAction = { label: string; icon: ReactNode; tone?: keyof typeof tones; onSelect: () => void };
export type SwipeActionsProps = { children: ReactNode; actions: SwipeAction[]; className?: string };

const width = 68;

/** Swipe a row to uncover actions. Tab reaches them too, which opens the row. */
export function SwipeActions({ children, actions, className }: SwipeActionsProps) {
  const x = useMotionValue(0);
  const reduce = useReducedMotion();
  const room = actions.length * width;
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const reveal = useTransform(x, [-room, 0], [1, 0]);
  const set = (next: boolean) => {
    setOpen(next);
    animate(x, next ? -room : 0, reduce ? instant : motionPresets.glide);
  };
  return (
    <div
      ref={root}
      dir="ltr"
      data-slot="swipe-actions"
      className={cn("relative overflow-hidden", className)}
      onBlur={(event) => !root.current?.contains(event.relatedTarget) && open && set(false)}
      onKeyDown={(event) => event.key === "Escape" && set(false)}
    >
      <motion.div className="absolute inset-y-0 right-0 flex" style={{ opacity: reveal }}>
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            onFocus={() => set(true)}
            onClick={() => {
              action.onSelect();
              set(false);
            }}
            style={{ width }}
            className={cn("flex cursor-default flex-col items-center justify-center gap-1 text-xs font-medium outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current [&_svg]:size-4.5", tones[action.tone ?? "neutral"])}
          >
            {action.icon}
            {action.label}
          </button>
        ))}
      </motion.div>
      <motion.div
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: -room, right: 0 }}
        dragElastic={0.08}
        dragMomentum={false}
        style={{ x }}
        onDragEnd={(_, info) => set(info.velocity.x < -200 || (info.velocity.x < 200 && x.get() < -room / 2))}
        className="relative touch-pan-y bg-card"
      >
        {children}
      </motion.div>
    </div>
  );
}
