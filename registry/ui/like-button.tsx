"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { NumberTicker } from "@/components/ui/number-ticker";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

const heart = "M12 20.3 4.9 13.4a4.7 4.7 0 0 1 6.6-6.7l.5.5.5-.5a4.7 4.7 0 0 1 6.6 6.7z";
const sparks = Array.from({ length: 7 }, (_, i) => (i / 7) * Math.PI * 2 - Math.PI / 2);

export type LikeButtonProps = {
  /** Likes from other people. */
  count: number;
  value?: boolean;
  defaultValue?: boolean;
  onValueChange?: (liked: boolean) => void;
  label?: string;
  className?: string;
};

export function LikeButton({ count, value, defaultValue = false, onValueChange, label = "Like", className }: LikeButtonProps) {
  const reduce = useReducedMotion();
  const [inner, setInner] = useState(defaultValue);
  const [bursts, setBursts] = useState(0);
  const liked = value ?? inner;
  const total = count + (liked ? 1 : 0);
  return (
    <button
      type="button"
      data-slot="like-button"
      aria-pressed={liked}
      aria-label={`${label}, ${total.toLocaleString("en-US")}`}
      onClick={() => {
        if (!liked) setBursts(bursts + 1);
        setInner(!liked);
        onValueChange?.(!liked);
      }}
      className={cn(
        "inline-flex h-8 cursor-default items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium transition-[background-color,color,scale] duration-150 ease-out outline-none select-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring active:scale-95",
        liked ? "text-destructive" : "text-muted-foreground",
        className,
      )}
    >
      <span className="relative grid size-5 place-items-center" aria-hidden>
        <motion.svg key={liked ? `on${bursts}` : "off"} viewBox="0 0 24 24" className="size-5" initial={liked && bursts && !reduce ? { scale: 0.4 } : false} animate={{ scale: 1 }} transition={reduce ? instant : motionPresets.bounce}>
          <path d={heart} strokeWidth="1.8" strokeLinejoin="round" className={cn("stroke-current transition-[fill] duration-150", liked ? "fill-current" : "fill-transparent")} />
        </motion.svg>
        {bursts && liked && !reduce
          ? sparks.map((angle) => (
              <motion.span
                key={`${bursts}${angle}`}
                className="absolute size-1 rounded-full bg-current"
                initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                animate={{ x: Math.cos(angle) * 17, y: Math.sin(angle) * 17, scale: 0, opacity: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              />
            ))
          : null}
      </span>
      <NumberTicker value={total} />
    </button>
  );
}
