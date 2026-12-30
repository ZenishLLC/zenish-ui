"use client";

import { ArrowRightIcon, CheckIcon } from "lucide-react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { Spinner } from "@/components/ui/spinner";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type SlideToConfirmProps = {
  /** Return a promise to show progress. A rejection sends the handle back. */
  onConfirm: () => void | Promise<unknown>;
  label: string;
  doneLabel?: string;
  disabled?: boolean;
  className?: string;
};

export function SlideToConfirm({ onConfirm, label, doneLabel = "Confirmed", disabled, className }: SlideToConfirmProps) {
  const track = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const reduce = useReducedMotion();
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [room, setRoom] = useState(200);
  const fade = useTransform(x, [0, room * 0.6], [1, 0]);
  const fill = useTransform(x, (value) => value + 44);
  const spring = reduce ? instant : motionPresets.glide;
  const measure = () => {
    const next = (track.current?.offsetWidth ?? 248) - 48;
    setRoom(next);
    return next;
  };
  const finish = async () => {
    animate(x, measure(), spring);
    setState("busy");
    try {
      await onConfirm();
      setState("done");
    } catch {
      setState("idle");
      animate(x, 0, spring);
    }
  };
  return (
    <div ref={track} data-slot="slide-to-confirm" className={cn("relative h-12 w-full max-w-72 overflow-hidden rounded-full bg-foreground/7 p-1 select-none", disabled && "pointer-events-none opacity-50", className)}>
      <motion.div aria-hidden style={{ width: fill }} className={cn("absolute inset-y-0.5 start-0.5 rounded-full transition-colors duration-300", state === "done" ? "bg-success" : "bg-brand")} />
      <motion.span aria-hidden style={{ opacity: state === "idle" ? fade : 0 }} className="absolute inset-0 grid place-items-center ps-8 text-sm font-medium text-muted-foreground">
        {label}
      </motion.span>
      <span role="status" className={cn("absolute inset-0 grid place-items-center text-sm font-medium transition-opacity duration-300", state === "done" ? "text-success-foreground" : "opacity-0")}>
        {state === "done" ? doneLabel : ""}
      </span>
      <motion.button
        type="button"
        aria-label={state === "done" ? doneLabel : label}
        aria-busy={state === "busy"}
        disabled={disabled || state !== "idle"}
        drag={state === "idle" ? "x" : false}
        dragConstraints={{ left: 0, right: room }}
        dragElastic={0.04}
        dragMomentum={false}
        onPointerDown={measure}
        onDragEnd={() => (x.get() > room * 0.82 ? void finish() : animate(x, 0, spring))}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          void finish();
        }}
        style={{ x }}
        dir="ltr"
        className="relative grid size-10 cursor-grab touch-none place-items-center rounded-full bg-white text-black shadow-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:cursor-grabbing"
      >
        {state === "busy" ? <Spinner /> : state === "done" ? <CheckIcon className="size-4.5" /> : <ArrowRightIcon className="size-4.5" />}
      </motion.button>
    </div>
  );
}
