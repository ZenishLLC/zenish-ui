"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type HoldButtonProps = Omit<ButtonProps, "onClick" | "loading"> & {
  onConfirm: () => void;
  /** Milliseconds to hold. */
  duration?: number;
  /** Replaces the label once done. */
  doneLabel?: string;
};

/** Fills while held and drains when released. Works with a pointer, Space or Enter. */
export function HoldButton({ onConfirm, duration = 1100, doneLabel = "Done", variant = "destructive-soft", className, children, ...props }: HoldButtonProps) {
  const [state, setState] = useState<"idle" | "holding" | "done">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const start = () => {
    if (state !== "idle") return;
    setState("holding");
    timer.current = setTimeout(() => {
      setState("done");
      onConfirm();
      timer.current = setTimeout(() => setState("idle"), 1600);
    }, duration);
  };
  const stop = () => {
    if (state !== "holding") return;
    clearTimeout(timer.current);
    setState("idle");
  };
  const isKey = (event: KeyboardEvent) => event.key === " " || event.key === "Enter";
  return (
    <Button
      data-slot="hold-button"
      variant={variant}
      aria-description="Press and hold to confirm"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (!isKey(event)) return;
        event.preventDefault();
        if (!event.repeat) start();
      }}
      onKeyUp={(event) => isKey(event) && stop()}
      onBlur={stop}
      className={cn("touch-none overflow-hidden", className)}
      {...props}
    >
      <span
        aria-hidden
        className="absolute inset-0 origin-left bg-current opacity-20 transition-transform rtl:origin-right"
        style={{ transform: `scaleX(${state === "idle" ? 0 : 1})`, transitionDuration: `${state === "holding" ? duration : 260}ms`, transitionTimingFunction: state === "holding" ? "linear" : "var(--ease-out)" }}
      />
      <span className="relative inline-flex items-center gap-[inherit]" role="status">
        {state === "done" ? doneLabel : children}
      </span>
    </Button>
  );
}
