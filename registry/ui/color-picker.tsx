"use client";

import { PipetteIcon } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Hsv = { h: number; s: number; v: number };
const clamp = (n: number, max = 1) => Math.max(0, Math.min(max, n));

export function hexToHsv(hex: string): Hsv | null {
  const short = /^#?([\da-f])([\da-f])([\da-f])$/i.exec(hex.trim());
  const full = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(short ? short.slice(1).map((c) => c + c).join("") : hex.trim());
  if (!full) return null;
  const [r = 0, g = 0, b = 0] = full.slice(1).map((part) => parseInt(part, 16) / 255);
  const top = Math.max(r, g, b);
  const span = top - Math.min(r, g, b);
  const h = !span ? 0 : top === r ? ((g - b) / span + 6) % 6 : top === g ? (b - r) / span + 2 : (r - g) / span + 4;
  return { h: h * 60, s: top ? span / top : 0, v: top };
}
export function hsvToHex({ h, s, v }: Hsv) {
  const part = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255).toString(16).padStart(2, "0");
  };
  return `#${part(5)}${part(3)}${part(1)}`;
}

export type ColorPickerProps = {
  /** Six-digit hex. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (hex: string) => void;
  swatches?: string[];
  className?: string;
  "aria-label"?: string;
};

type Eye = { open: () => Promise<{ sRGBHex: string }> };

export function ColorPicker({ value, defaultValue = "#3b6cf6", onValueChange, swatches, className, "aria-label": ariaLabel = "Color" }: ColorPickerProps) {
  const [inner, setInner] = useState(defaultValue);
  const hex = value ?? inner;
  // Hue and saturation are kept apart from the hex, which loses them at black, white and gray.
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(hex) ?? { h: 220, s: 0.7, v: 0.9 });
  const [text, setText] = useState(hex);
  const [canPick, setCanPick] = useState(false);
  const last = useRef(hex);
  useEffect(() => setCanPick("EyeDropper" in window), []);
  useEffect(() => {
    if (hex === last.current) return;
    last.current = hex;
    setText(hex);
    const next = hexToHsv(hex);
    if (next) setHsv(next);
  }, [hex]);

  const commit = (next: Hsv) => {
    const out = hsvToHex(next);
    last.current = out;
    setHsv(next);
    setText(out);
    setInner(out);
    onValueChange?.(out);
  };
  const take = (raw: string) => {
    const next = hexToHsv(raw);
    if (next) commit(next.s === 0 ? { ...next, h: hsv.h } : next);
    return !!next;
  };
  const drag = (event: PointerEvent<HTMLDivElement>, move: (x: number, y: number) => void) => {
    if (event.type === "pointerdown") event.currentTarget.setPointerCapture(event.pointerId);
    else if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    move(clamp((event.clientX - box.left) / box.width), clamp((event.clientY - box.top) / box.height));
  };
  const keys = (event: KeyboardEvent, move: (dx: number, dy: number) => void) => {
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
    if (!by) return;
    event.preventDefault();
    const size = event.shiftKey ? 10 : 1;
    move(by[0]! * size, by[1]! * size);
  };
  const area = (event: PointerEvent<HTMLDivElement>) => drag(event, (x, y) => commit({ ...hsv, s: x, v: 1 - y }));
  const hue = (event: PointerEvent<HTMLDivElement>) => drag(event, (x) => commit({ ...hsv, h: x * 359 }));
  const thumb = "absolute size-4.5 -translate-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_1px_3px_rgb(0_0_0/0.3)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
  return (
    <div data-slot="color-picker" role="group" aria-label={ariaLabel} className={cn("flex w-60 flex-col gap-3", className)}>
      <div dir="ltr" onPointerDown={area} onPointerMove={area} className="relative h-36 touch-none rounded-xl" style={{ background: `linear-gradient(to top, black, transparent), linear-gradient(to right, white, hsl(${hsv.h} 100% 50%))` }}>
        <span
          role="slider"
          tabIndex={0}
          aria-label="Saturation and brightness"
          aria-valuenow={Math.round(hsv.s * 100)}
          aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
          onKeyDown={(event) => keys(event, (x, y) => commit({ ...hsv, s: clamp(hsv.s + x / 100), v: clamp(hsv.v + y / 100) }))}
          className={thumb}
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, backgroundColor: hex }}
        />
      </div>
      <div dir="ltr" onPointerDown={hue} onPointerMove={hue} className="relative h-3 touch-none rounded-full bg-[linear-gradient(to_right,red,yellow,lime,cyan,blue,magenta,red)]">
        <span
          role="slider"
          tabIndex={0}
          aria-label="Hue"
          aria-valuemin={0}
          aria-valuemax={359}
          aria-valuenow={Math.round(hsv.h)}
          onKeyDown={(event) => keys(event, (x, y) => commit({ ...hsv, h: clamp(hsv.h + x + y, 359) }))}
          className={cn(thumb, "top-1/2")}
          style={{ left: `${(hsv.h / 359) * 100}%`, backgroundColor: `hsl(${hsv.h} 100% 50%)` }}
        />
      </div>
      <div className="flex gap-2">
        <span aria-hidden className="size-8 shrink-0 rounded-lg ring-1 ring-border ring-inset" style={{ backgroundColor: hex }} />
        <Input aria-label="Hex value" spellCheck={false} value={text} onValueChange={(next) => { setText(next); if (next.replace("#", "").length === 6) take(next); }} onBlur={() => take(text) || setText(hex)} className="font-mono text-[13px]" />
        {canPick ? (
          <Button
            variant="outline"
            size="icon"
            aria-label="Pick from screen"
            onClick={async () => {
              try {
                const eye = new (window as unknown as { EyeDropper: new () => Eye }).EyeDropper();
                take((await eye.open()).sRGBHex);
              } catch {
                // The person pressed Escape.
              }
            }}
          >
            <PipetteIcon />
          </Button>
        ) : null}
      </div>
      {swatches ? (
        <div className="flex flex-wrap gap-1.5">
          {swatches.map((swatch) => (
            <button
              key={swatch}
              type="button"
              aria-label={`Use ${swatch}`}
              aria-pressed={swatch.toLowerCase() === hex.toLowerCase()}
              onClick={() => take(swatch)}
              className="size-6 cursor-default rounded-full ring-1 ring-black/10 transition-transform duration-200 ease-out outline-none ring-inset hover:scale-112 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:shadow-[0_0_0_2px_var(--card),0_0_0_4px_var(--foreground)]"
              style={{ backgroundColor: swatch }}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
