"use client";

import { ArrowDownIcon } from "lucide-react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type PullToRefreshProps = {
  children: ReactNode;
  onRefresh: () => Promise<unknown>;
  /** Pixels to pull before it refreshes. */
  distance?: number;
  className?: string;
  "aria-label": string;
};

/** A scroll area that refreshes when pulled past its top. Keyboard users get a button. */
export function PullToRefresh({ children, onRefresh, distance = 64, className, "aria-label": ariaLabel }: PullToRefreshProps) {
  const y = useMotionValue(0);
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"rest" | "ready" | "busy">("rest");
  const turn = useTransform(y, [distance * 0.5, distance], [0, 180]);
  const fade = useTransform(y, [10, distance * 0.7], [0, 1]);
  const spring = reduce ? instant : motionPresets.glide;
  useMotionValueEvent(y, "change", (value) => state !== "busy" && setState(value >= distance ? "ready" : "rest"));
  const refresh = async () => {
    setState("busy");
    animate(y, distance * 0.8, spring);
    try {
      await onRefresh();
    } finally {
      setState("rest");
      animate(y, 0, spring);
    }
  };
  const latest = useRef({ refresh, state });
  useEffect(() => {
    latest.current = { refresh, state };
  });
  useEffect(() => {
    const node = box.current;
    if (!node) return;
    let from: number | undefined;
    const start = (event: TouchEvent) => {
      from = node.scrollTop <= 0 && latest.current.state !== "busy" ? event.touches[0]!.clientY : undefined;
    };
    const move = (event: TouchEvent) => {
      if (from === undefined) return;
      const pull = event.touches[0]!.clientY - from;
      if (pull <= 0) return y.set(0);
      event.preventDefault();
      // Resistance grows with distance, like a spring.
      y.set(distance * 1.9 * (1 - Math.exp(-pull / (distance * 2.6))));
    };
    const end = () => {
      if (from === undefined) return;
      from = undefined;
      if (y.get() >= distance) void latest.current.refresh();
      else animate(y, 0, spring);
    };
    node.addEventListener("touchstart", start, { passive: true });
    node.addEventListener("touchmove", move, { passive: false });
    node.addEventListener("touchend", end);
    node.addEventListener("touchcancel", end);
    return () => {
      node.removeEventListener("touchstart", start);
      node.removeEventListener("touchmove", move);
      node.removeEventListener("touchend", end);
      node.removeEventListener("touchcancel", end);
    };
  }, [distance, y, spring]);
  return (
    <div data-slot="pull-to-refresh" className={cn("group/pull relative overflow-hidden", className)}>
      <motion.div style={{ opacity: state === "busy" ? 1 : fade, height: distance * 0.8 }} className="absolute inset-x-0 top-0 grid place-items-center text-muted-foreground">
        {state === "busy" ? <Spinner label="Refreshing" /> : <motion.span aria-hidden style={{ rotate: turn }}><ArrowDownIcon className={cn("size-4.5 transition-colors", state === "ready" && "text-brand")} /></motion.span>}
      </motion.div>
      <Button size="xs" variant="secondary" disabled={state === "busy"} onClick={() => void refresh()} className="absolute end-2 top-2 z-1 opacity-0 focus-visible:opacity-100 pointer-fine:group-hover/pull:opacity-100">
        Refresh
      </Button>
      <motion.div ref={box} style={{ y }} role="region" aria-label={ariaLabel} aria-busy={state === "busy"} tabIndex={0} className="size-full overflow-y-auto overscroll-contain bg-card outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
        {children}
      </motion.div>
    </div>
  );
}
