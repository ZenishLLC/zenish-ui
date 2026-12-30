"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState, type ReactNode } from "react";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type CoverFlowProps = {
  items: { id: string; title: string; detail?: string; cover: ReactNode }[];
  defaultIndex?: number;
  onSelect?: (id: string) => void;
  /** Cover width in pixels. */
  size?: number;
  className?: string;
  "aria-label": string;
};

/** Covers turn aside to let one face you. Drag, click a cover or use the arrow keys. */
export function CoverFlow({ items, defaultIndex = 0, onSelect, size = 150, className, "aria-label": ariaLabel }: CoverFlowProps) {
  const [at, setAt] = useState(defaultIndex);
  const reduce = useReducedMotion();
  const go = (next: number) => {
    const safe = Math.max(0, Math.min(items.length - 1, next));
    if (safe === at) return;
    setAt(safe);
    onSelect?.(items[safe]!.id);
  };
  const item = items[at];
  return (
    <div data-slot="cover-flow" className={cn("w-full", className)}>
      <motion.div
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-valuemin={1}
        aria-valuemax={items.length}
        aria-valuenow={at + 1}
        aria-valuetext={item?.title}
        onKeyDown={(event) => {
          const next = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: items.length - 1 }[event.key];
          if (next === undefined) return;
          event.preventDefault();
          go(next);
        }}
        onPanEnd={(_, info) => Math.abs(info.offset.x) > 24 && go(at - Math.round(info.offset.x / (size * 0.5) || Math.sign(info.offset.x)))}
        className="relative touch-pan-y overflow-hidden rounded-2xl outline-none [perspective:720px] focus-visible:outline-2 focus-visible:outline-ring"
        style={{ height: size * 1.3 }}
      >
        {items.map((entry, i) => {
          const away = i - at;
          const side = Math.sign(away);
          return (
            <motion.div
              key={entry.id}
              aria-hidden
              onClick={() => go(i)}
              initial={false}
              animate={{ x: side * (size * 0.62) + away * size * 0.3 - size / 2, rotateY: side * -56, z: away ? -size * 0.6 : 0, opacity: Math.abs(away) > 4 ? 0 : 1 }}
              transition={reduce ? instant : motionPresets.settle}
              className="absolute top-[8%] left-1/2 overflow-hidden rounded-xl shadow-lg [&>*]:size-full [&>*]:object-cover"
              style={{ width: size, height: size, zIndex: items.length - Math.abs(away) }}
            >
              {entry.cover}
            </motion.div>
          );
        })}
      </motion.div>
      <div className="mt-1 text-center" role="status">
        <p className="font-medium">{item?.title}</p>
        {item?.detail ? <p className="text-[13px] text-muted-foreground">{item.detail}</p> : null}
      </div>
    </div>
  );
}
