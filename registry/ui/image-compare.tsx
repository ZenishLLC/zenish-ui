"use client";

import { ChevronsLeftRightIcon } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ImageCompareProps = {
  /** Image or any element that fills its box. */
  before: ReactNode;
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  /** Starting split, 0 to 100. */
  defaultValue?: number;
  className?: string;
};

export function ImageCompare({ before, after, beforeLabel = "Before", afterLabel = "After", defaultValue = 50, className }: ImageCompareProps) {
  const [at, setAt] = useState(defaultValue);
  const [held, setHeld] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const follow = (x: number) => {
    const box = frame.current!.getBoundingClientRect();
    setAt(Math.max(0, Math.min(100, ((x - box.left) / box.width) * 100)));
  };
  const tag = "absolute top-3 rounded-md bg-black/55 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm transition-opacity duration-200";
  return (
    <div
      ref={frame}
      dir="ltr"
      data-slot="image-compare"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        setHeld(true);
        follow(event.clientX);
      }}
      onPointerMove={(event) => held && follow(event.clientX)}
      onPointerUp={() => setHeld(false)}
      onPointerCancel={() => setHeld(false)}
      className={cn("relative aspect-[3/2] w-full touch-pan-y overflow-hidden rounded-2xl border border-border select-none [&_img]:pointer-events-none [&_img]:size-full [&_img]:object-cover", className)}
    >
      <div className="absolute inset-0">{after}</div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}>
        {before}
      </div>
      <span className={cn(tag, "left-3", at < 22 && "opacity-0")}>{beforeLabel}</span>
      <span className={cn(tag, "right-3", at > 78 && "opacity-0")}>{afterLabel}</span>
      <div className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.12)]" style={{ left: `${at}%` }}>
        <button
          type="button"
          role="slider"
          aria-label={`Show more of ${beforeLabel.toLowerCase()} or ${afterLabel.toLowerCase()}`}
          aria-valuenow={Math.round(at)}
          aria-valuemin={0}
          aria-valuemax={100}
          onKeyDown={(event) => {
            const step = event.shiftKey ? 10 : 2;
            const next = { ArrowLeft: at - step, ArrowRight: at + step, Home: 0, End: 100 }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            setAt(Math.max(0, Math.min(100, next)));
          }}
          className={cn("absolute top-1/2 left-1/2 grid size-9 -translate-1/2 cursor-ew-resize place-items-center rounded-full bg-white text-black shadow-lg transition-[scale] duration-200 ease-out outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", held && "scale-90")}
        >
          <ChevronsLeftRightIcon className="size-4" />
        </button>
      </div>
    </div>
  );
}
