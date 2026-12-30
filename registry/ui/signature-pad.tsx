"use client";

import { EraserIcon, UndoIcon } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Point = { x: number; y: number };
export type SignaturePadProps = {
  /** SVG path data for the signature, or an empty string once cleared. */
  onValueChange?: (path: string) => void;
  label?: string;
  height?: number;
  disabled?: boolean;
  className?: string;
};

const mid = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const round = (n: number) => Math.round(n * 10) / 10;
/** Curves through the midpoints, which hides the jitter in raw pointer data. */
export function strokePath(points: Point[]) {
  const [first, ...rest] = points;
  if (!first) return "";
  if (!rest.length) return `M${round(first.x)} ${round(first.y)}h.1`;
  let path = `M${round(first.x)} ${round(first.y)}`;
  points.slice(1, -1).forEach((point, i) => {
    const to = mid(point, points[i + 2]!);
    path += `Q${round(point.x)} ${round(point.y)} ${round(to.x)} ${round(to.y)}`;
  });
  const end = points.at(-1)!;
  return `${path}L${round(end.x)} ${round(end.y)}`;
}

/** Draws as vector paths, so a signature stays sharp at any size. Also offer typed names for people who cannot draw. */
export function SignaturePad({ onValueChange, label = "Sign here", height = 160, disabled, className }: SignaturePadProps) {
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const active = useRef(false);
  const latest = useRef(onValueChange);
  useEffect(() => {
    latest.current = onValueChange;
  });
  const at = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  const report = (next: Point[][]) => {
    setStrokes(next);
    latest.current?.(next.map(strokePath).join(""));
  };
  return (
    <div data-slot="signature-pad" className={cn("relative w-full overflow-hidden rounded-2xl border border-border bg-card shadow-xs", disabled && "pointer-events-none opacity-50", className)}>
      <svg
        role="img"
        aria-label={strokes.length ? "Your signature" : label}
        className="block w-full touch-none cursor-crosshair"
        style={{ height }}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          active.current = true;
          const point = at(event);
          setStrokes((list) => [...list, [point]]);
        }}
        onPointerMove={(event) => {
          if (!active.current) return;
          const point = at(event);
          setStrokes((list) => {
            const stroke = list.at(-1)!;
            const last = stroke.at(-1)!;
            return Math.hypot(point.x - last.x, point.y - last.y) < 2 ? list : [...list.slice(0, -1), [...stroke, point]];
          });
        }}
        onPointerUp={() => {
          active.current = false;
          report(strokes);
        }}
        onPointerCancel={() => {
          active.current = false;
          report(strokes);
        }}
      >
        <line x1="24" x2="calc(100% - 24px)" y1={height - 40} y2={height - 40} className="stroke-foreground/15" strokeDasharray="2 5" strokeLinecap="round" />
        {strokes.map((stroke, i) => (
          <path key={i} d={strokePath(stroke)} fill="none" className="stroke-foreground" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </svg>
      <span className={cn("pointer-events-none absolute start-6 bottom-3.5 text-xs text-muted-foreground transition-opacity", strokes.length > 0 && "opacity-0")}>{label}</span>
      <div className={cn("absolute end-2 top-2 flex gap-0.5 transition-opacity duration-200", !strokes.length && "invisible opacity-0")}>
        <Button variant="ghost" size="icon-sm" aria-label="Undo last stroke" onClick={() => report(strokes.slice(0, -1))}>
          <UndoIcon />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Clear signature" onClick={() => report([])}>
          <EraserIcon />
        </Button>
      </div>
    </div>
  );
}
