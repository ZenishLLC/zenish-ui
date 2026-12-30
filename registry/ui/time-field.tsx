"use client";

import { ClockIcon } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { fieldSurface } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Part = "hour" | "minute" | "period";
export type TimeFieldProps = {
  /** 24-hour "HH:MM". */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Minutes per arrow key press. */
  step?: number;
  hour12?: boolean;
  disabled?: boolean;
  name?: string;
  className?: string;
  "aria-label"?: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Type digits or use the arrow keys. Focus moves on when a part is full. */
export function TimeField({ value, defaultValue = "09:00", onValueChange, step = 5, hour12 = true, disabled, name, className, "aria-label": ariaLabel = "Time" }: TimeFieldProps) {
  const [inner, setInner] = useState(defaultValue);
  const typed = useRef("");
  const host = useRef<HTMLDivElement>(null);
  const text = value ?? inner;
  const [hour = 0, minute = 0] = text.split(":").map(Number);
  const set = (h: number, m: number) => {
    const total = (((h * 60 + m) % 1440) + 1440) % 1440;
    const next = `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
    setInner(next);
    onValueChange?.(next);
  };
  const focus = (part: Element | null | undefined) => (part as HTMLElement | null | undefined)?.focus();
  const onKeyDown = (event: KeyboardEvent<HTMLSpanElement>, part: Part) => {
    const parts = [...(host.current?.querySelectorAll("[role=spinbutton]") ?? [])];
    const at = parts.indexOf(event.currentTarget);
    const delta = event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? -1 : 0;
    if (delta) {
      if (part === "hour") set(hour + delta, minute);
      if (part === "minute") set(hour, minute + delta * step);
      if (part === "period") set(hour + 12, minute);
    } else if (event.key === "ArrowLeft") focus(parts[at - 1]);
    else if (event.key === "ArrowRight" || event.key === ":") focus(parts[at + 1]);
    else if (part === "period" && /^[ap]$/i.test(event.key)) set((hour % 12) + (event.key.toLowerCase() === "p" ? 12 : 0), minute);
    else if (part !== "period" && /^\d$/.test(event.key)) {
      typed.current = (typed.current + event.key).slice(-2);
      let n = Number(typed.current);
      const top = part === "minute" ? 59 : hour12 ? 12 : 23;
      if (n > top) {
        n = Number(event.key);
        typed.current = event.key;
      }
      if (part === "minute") set(hour, n);
      else set(hour12 ? (n % 12) + (hour >= 12 ? 12 : 0) : n, minute);
      if (typed.current.length === 2 || n * 10 > top) {
        typed.current = "";
        focus(parts[at + 1]);
      }
    } else return;
    event.preventDefault();
  };
  const shownHour = hour12 ? hour % 12 || 12 : hour;
  const segment = (part: Part, now: number, max: number, label: string, shown: string) => (
    <span
      role="spinbutton"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-valuenow={now}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuetext={shown}
      aria-disabled={disabled}
      inputMode="numeric"
      onFocus={() => (typed.current = "")}
      onKeyDown={(event) => onKeyDown(event, part)}
      className="cursor-default rounded-[5px] px-1 py-0.5 text-center tabular-nums outline-none select-none focus:bg-brand focus:text-brand-foreground"
    >
      {shown}
    </span>
  );
  return (
    <div
      ref={host}
      role="group"
      aria-label={ariaLabel}
      data-slot="time-field"
      className={cn(...fieldSurface, "flex h-8 w-fit items-center rounded-lg ps-2.5 pe-1.5 text-sm focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20", disabled && "pointer-events-none opacity-50", className)}
    >
      <ClockIcon className="me-1.5 size-4 text-muted-foreground" />
      {segment("hour", shownHour, hour12 ? 12 : 23, "Hour", hour12 ? String(shownHour) : pad(hour))}
      <span aria-hidden className="text-muted-foreground">:</span>
      {segment("minute", minute, 59, "Minute", pad(minute))}
      {hour12 ? segment("period", hour >= 12 ? 1 : 0, 1, "AM or PM", hour >= 12 ? "PM" : "AM") : null}
      {name ? <input type="hidden" name={name} value={text} /> : null}
    </div>
  );
}
