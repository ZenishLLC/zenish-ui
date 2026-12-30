"use client";

import { CheckIcon, RotateCwIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { instant, motionPresets } from "@/lib/motion";

type State = "idle" | "busy" | "done" | "failed";
export type StatusButtonProps = Omit<ButtonProps, "onClick" | "loading" | "children"> & {
  /** A rejected promise shows the failed label. */
  action: () => Promise<unknown>;
  children: ReactNode;
  busyLabel?: string;
  doneLabel?: string;
  failedLabel?: string;
};

/** One button that carries an action from start to result, and changes width smoothly as it goes. */
export function StatusButton({ action, children, busyLabel = "Saving", doneLabel = "Saved", failedLabel = "Try again", variant = "primary", ...props }: StatusButtonProps) {
  const [state, setState] = useState<State>("idle");
  const reduce = useReducedMotion();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
      clearTimeout(timer.current);
    };
  }, []);
  const run = async () => {
    if (state === "busy") return;
    clearTimeout(timer.current);
    setState("busy");
    const result = await action().then(() => "done" as const, () => "failed" as const);
    if (!live.current) return;
    setState(result);
    if (result === "done") timer.current = setTimeout(() => setState("idle"), 1800);
  };
  const content: Record<State, ReactNode> = {
    idle: children,
    busy: <><Spinner className="size-4" /> {busyLabel}</>,
    done: <><CheckIcon /> {doneLabel}</>,
    failed: <><RotateCwIcon /> {failedLabel}</>,
  };
  return (
    <Button data-slot="status-button" data-state={state} aria-busy={state === "busy"} variant={state === "failed" ? "destructive" : variant} onClick={run} {...props}>
      <Measure>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={state}
            role="status"
            className="inline-flex items-center gap-1.5 whitespace-nowrap"
            initial={{ opacity: 0, y: 12, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(3px)" }}
            transition={reduce ? instant : { ...motionPresets.snap, filter: motionPresets.fade, opacity: motionPresets.fade }}
          >
            {content[state]}
          </motion.span>
        </AnimatePresence>
      </Measure>
    </Button>
  );
}

/** Animates to the width of whatever is inside. */
function Measure({ children }: { children: ReactNode }) {
  const inner = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number>();
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!inner.current) return;
    const observer = new ResizeObserver(([entry]) => entry && setWidth(entry.borderBoxSize[0]?.inlineSize));
    observer.observe(inner.current);
    return () => observer.disconnect();
  }, []);
  return (
    <motion.span className="inline-flex" initial={false} animate={{ width: width ?? "auto" }} transition={reduce ? instant : motionPresets.glide}>
      <span ref={inner} className="relative inline-flex w-max">
        {children}
      </span>
    </motion.span>
  );
}
