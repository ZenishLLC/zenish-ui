"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState, type ReactNode } from "react";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type CardStackProps = {
  /** The text in `content` names each card. */
  items: { id: string; content: ReactNode }[];
  /** Height of one card in pixels. */
  height?: number;
  /** Pixels of each card that show while closed. */
  peek?: number;
  className?: string;
};

/** Cards rest in a pile like a wallet. Pick one and it slides out while the rest tuck below. */
export function CardStack({ items, height = 172, peek = 46, className }: CardStackProps) {
  const [picked, setPicked] = useState<string>();
  const reduce = useReducedMotion();
  const full = height + (items.length - 1) * peek;
  let below = 0;
  return (
    <div data-slot="card-stack" className={cn("relative w-full max-w-72", className)} style={{ height: full }} onKeyDown={(event) => event.key === "Escape" && setPicked(undefined)}>
      {items.map((item, i) => {
        const on = item.id === picked;
        const y = !picked ? i * peek : on ? 0 : full - 30 + below++ * 10;
        return (
          <motion.button
            key={item.id}
            type="button"
            aria-pressed={on}
            onClick={() => setPicked(on || picked ? undefined : item.id)}
            initial={false}
            animate={{ y, scale: picked && !on ? 0.94 : 1 }}
            whileHover={picked || reduce ? undefined : { y: y - 8 }}
            transition={reduce ? instant : motionPresets.settle}
            style={{ height, zIndex: i }}
            className="absolute inset-x-0 top-0 cursor-default overflow-hidden rounded-3xl text-start shadow-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {item.content}
          </motion.button>
        );
      })}
    </div>
  );
}
