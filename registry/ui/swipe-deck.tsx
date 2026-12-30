"use client";

import { CheckIcon, UndoIcon, XIcon } from "lucide-react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type SwipeDeckProps<Item> = {
  items: Item[];
  getId: (item: Item) => string;
  getLabel: (item: Item) => string;
  children: (item: Item) => ReactNode;
  onDecide?: (item: Item, kept: boolean) => void;
  keepLabel?: string;
  skipLabel?: string;
  /** Shown when the deck runs out. */
  empty?: ReactNode;
  className?: string;
};

/** Throw a card right to keep it or left to skip it. The buttons do the same. */
export function SwipeDeck<Item>({ items, getId, getLabel, children, onDecide, keepLabel = "Keep", skipLabel = "Skip", empty = "That was the last one.", className }: SwipeDeckProps<Item>) {
  const [at, setAt] = useState(0);
  const [way, setWay] = useState(1);
  const reduce = useReducedMotion();
  const decide = (kept: boolean) => {
    const item = items[at];
    if (!item) return;
    setWay(kept ? 1 : -1);
    setAt(at + 1);
    onDecide?.(item, kept);
  };
  const shown = items.slice(at, at + 3);
  return (
    <div data-slot="swipe-deck" className={cn("flex w-full max-w-72 flex-col items-center gap-6", className)}>
      <div className="relative h-64 w-full">
        {shown.length ? null : <div className="grid h-full place-items-center rounded-3xl border border-dashed border-foreground/20 text-[13px] text-muted-foreground">{empty}</div>}
        <AnimatePresence custom={way}>
          {shown
            .map((item, depth) => (
              <motion.div
                key={getId(item)}
                aria-hidden={depth > 0}
                className="absolute inset-0"
                style={{ zIndex: 3 - depth }}
                initial={{ opacity: 0, scale: 0.88, y: 28 }}
                animate={{ opacity: 1, scale: 1 - depth * 0.05, y: depth * 12 }}
                variants={{ gone: (side: number) => ({ x: side * 380, rotate: side * 16, opacity: 0, transition: reduce ? instant : { duration: 0.35, ease: [0.22, 1, 0.36, 1] } }) }}
                exit="gone"
                transition={reduce ? instant : motionPresets.glide}
              >
                <Card active={depth === 0} onThrow={decide} keepLabel={keepLabel} skipLabel={skipLabel}>
                  {children(item)}
                </Card>
              </motion.div>
            ))
            .reverse()}
        </AnimatePresence>
      </div>
      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon-lg" shape="pill" aria-label={skipLabel} disabled={!shown.length} onClick={() => decide(false)}>
          <XIcon className="text-destructive" />
        </Button>
        <Button variant="ghost" size="icon" shape="pill" aria-label="Bring back the last card" disabled={at === 0} onClick={() => setAt(at - 1)}>
          <UndoIcon />
        </Button>
        <Button variant="outline" size="icon-lg" shape="pill" aria-label={keepLabel} disabled={!shown.length} onClick={() => decide(true)}>
          <CheckIcon className="text-success" />
        </Button>
      </div>
      <span className="sr-only" role="status">
        {shown[0] ? getLabel(shown[0]) : ""}
      </span>
    </div>
  );
}

function Card({ active, onThrow, keepLabel, skipLabel, children }: { active: boolean; onThrow: (kept: boolean) => void; keepLabel: string; skipLabel: string; children: ReactNode }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-180, 180], [-11, 11]);
  const keep = useTransform(x, [20, 90], [0, 1]);
  const skip = useTransform(x, [-90, -20], [1, 0]);
  const stamp = "pointer-events-none absolute top-4 rounded-full px-2.5 py-1 text-xs font-medium shadow-sm";
  return (
    <motion.div
      drag={active ? "x" : false}
      dragSnapToOrigin
      dragElastic={0.9}
      dragConstraints={{ left: 0, right: 0 }}
      style={{ x, rotate }}
      onDragEnd={(_, info) => (Math.abs(info.offset.x) > 90 || Math.abs(info.velocity.x) > 500) && onThrow(info.offset.x > 0)}
      className={cn("relative size-full touch-pan-y overflow-hidden rounded-3xl border border-border bg-card shadow-md select-none", active && "cursor-grab active:cursor-grabbing")}
    >
      {children}
      <motion.span aria-hidden style={{ opacity: keep }} className={cn(stamp, "start-4 bg-success text-success-foreground")}>{keepLabel}</motion.span>
      <motion.span aria-hidden style={{ opacity: skip }} className={cn(stamp, "end-4 bg-destructive text-destructive-foreground")}>{skipLabel}</motion.span>
    </motion.div>
  );
}
