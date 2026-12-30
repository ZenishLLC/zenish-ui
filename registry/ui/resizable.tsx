"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ResizableProps = {
  start: ReactNode;
  end: ReactNode;
  /** Share of the space the first panel takes, in percent. */
  defaultSize?: number;
  min?: number;
  max?: number;
  orientation?: "horizontal" | "vertical";
  onSizeChange?: (size: number) => void;
  className?: string;
  "aria-label"?: string;
};

/** Two panels and a divider. Nest them for more. Double-click returns to the starting size. */
export function Resizable({ start, end, defaultSize = 50, min = 20, max = 80, orientation = "horizontal", onSizeChange, className, "aria-label": ariaLabel = "Resize panels" }: ResizableProps) {
  const [size, setSize] = useState(defaultSize);
  const [held, setHeld] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const across = orientation === "horizontal";
  const set = (next: number) => {
    const safe = Math.max(min, Math.min(max, next));
    setSize(safe);
    onSizeChange?.(safe);
  };
  const isRtl = () => across && !!frame.current && getComputedStyle(frame.current).direction === "rtl";
  const move = (event: PointerEvent) => {
    if (!held || !frame.current) return;
    const box = frame.current.getBoundingClientRect();
    const share = across ? ((event.clientX - box.left) / box.width) * 100 : ((event.clientY - box.top) / box.height) * 100;
    set(isRtl() ? 100 - share : share);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 10 : 2;
    const less = across ? (isRtl() ? "ArrowRight" : "ArrowLeft") : "ArrowUp";
    const more = across ? (isRtl() ? "ArrowLeft" : "ArrowRight") : "ArrowDown";
    const next = event.key === less ? size - step : event.key === more ? size + step : event.key === "Home" ? min : event.key === "End" ? max : event.key === "Enter" ? defaultSize : undefined;
    if (next === undefined) return;
    event.preventDefault();
    set(next);
  };
  return (
    <div ref={frame} data-slot="resizable" className={cn("flex size-full min-h-0 min-w-0", !across && "flex-col", held && "select-none", className)}>
      <div className="min-h-0 min-w-0 overflow-auto" style={{ flexBasis: `${size}%`, flexShrink: 0, flexGrow: 0 }}>
        {start}
      </div>
      <div
        role="separator"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-orientation={across ? "vertical" : "horizontal"}
        aria-valuenow={Math.round(size)}
        aria-valuemin={min}
        aria-valuemax={max}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          setHeld(true);
        }}
        onPointerMove={move}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        onDoubleClick={() => set(defaultSize)}
        onKeyDown={onKeyDown}
        className={cn(
          "group/handle relative z-1 shrink-0 touch-none bg-border transition-colors outline-none after:absolute hover:bg-brand/50 focus-visible:bg-brand",
          across ? "w-px cursor-col-resize after:inset-y-0 after:-inset-x-2" : "h-px cursor-row-resize after:inset-x-0 after:-inset-y-2",
          held && "bg-brand hover:bg-brand",
        )}
      >
        <span className={cn("absolute top-1/2 left-1/2 -translate-1/2 rounded-full border border-border bg-card shadow-sm transition-[scale,border-color] duration-200 ease-out group-hover/handle:scale-110 group-focus-visible/handle:border-brand", across ? "h-7 w-1.5" : "h-1.5 w-7", held && "scale-125 border-brand")} />
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-auto">{end}</div>
    </div>
  );
}
