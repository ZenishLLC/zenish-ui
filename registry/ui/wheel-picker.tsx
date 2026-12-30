"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const row = 36;
export type WheelPickerProps<Value extends string = string> = {
  options: readonly { value: Value; label: string }[];
  value?: Value;
  defaultValue?: Value;
  onValueChange?: (value: Value) => void;
  className?: string;
  "aria-label": string;
};

/** A drum of options on native scroll snapping. Set several side by side for times and dates. */
export function WheelPicker<Value extends string = string>({ options, value: controlled, defaultValue, onValueChange, className, "aria-label": ariaLabel }: WheelPickerProps<Value>) {
  const [inner, setInner] = useState(defaultValue ?? options[0]!.value);
  const value = controlled ?? inner;
  const at = Math.max(0, options.findIndex((option) => option.value === value));
  const list = useRef<HTMLDivElement>(null);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const own = useRef(false);
  const paint = () => {
    const node = list.current;
    if (!node) return;
    [...node.children].forEach((child, i) => {
      const away = (i * row - node.scrollTop) / row;
      const near = Math.max(0, 1 - Math.abs(away) / 3);
      (child as HTMLElement).style.transform = `perspective(320px) rotateX(${Math.max(-68, Math.min(68, away * -20))}deg) scale(${0.88 + near * 0.12})`;
      (child as HTMLElement).style.opacity = String(0.18 + near * 0.82);
    });
  };
  const pick = (index: number) => {
    const next = options[Math.max(0, Math.min(options.length - 1, index))]!;
    if (next.value === value) return;
    setInner(next.value);
    onValueChange?.(next.value);
  };
  useEffect(() => {
    if (list.current && !own.current) list.current.scrollTop = at * row;
    own.current = false;
    paint();
    return () => clearTimeout(settle.current);
  }, [at]);
  return (
    <div data-slot="wheel-picker" className={cn("relative h-[180px] min-w-16 overflow-hidden [mask-image:linear-gradient(transparent,black_30%,black_70%,transparent)]", className)}>
      <span aria-hidden className="absolute inset-x-0 top-1/2 h-9 -translate-y-1/2 rounded-lg bg-foreground/7" />
      <div
        ref={list}
        role="spinbutton"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={options.length - 1}
        aria-valuenow={at}
        aria-valuetext={options[at]?.label}
        onScroll={() => {
          paint();
          clearTimeout(settle.current);
          settle.current = setTimeout(() => {
            const index = Math.round((list.current?.scrollTop ?? 0) / row);
            own.current = index !== at;
            pick(index);
          }, 90);
        }}
        onKeyDown={(event) => {
          const next = { ArrowDown: at + 1, ArrowUp: at - 1, PageDown: at + 5, PageUp: at - 5, Home: 0, End: options.length - 1 }[event.key];
          if (next === undefined) return;
          event.preventDefault();
          pick(next);
        }}
        className="relative h-full snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-lg py-[72px] outline-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        {options.map((option, i) => (
          <div key={option.value} aria-hidden onClick={() => pick(i)} className="flex h-9 snap-center items-center justify-center px-3 text-base font-medium whitespace-nowrap tabular-nums select-none">
            {option.label}
          </div>
        ))}
      </div>
    </div>
  );
}
