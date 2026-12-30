"use client";

import { CheckIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export type FilterChipsProps = {
  options: { value: string; label: string; count?: number }[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  className?: string;
  "aria-label": string;
};

/** Neighbors that are both on join into one shape. */
export function FilterChips({ options, value, defaultValue = [], onValueChange, className, "aria-label": ariaLabel }: FilterChipsProps) {
  const [inner, setInner] = useState(defaultValue);
  const on = value ?? inner;
  const has = (index: number) => !!options[index] && on.includes(options[index].value);
  return (
    <div role="group" aria-label={ariaLabel} data-slot="filter-chips" className={cn("flex max-w-full overflow-x-auto p-1 [scrollbar-width:none]", className)}>
      {options.map((option, i) => {
        const active = has(i);
        const before = active && has(i - 1);
        const after = active && has(i + 1);
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => {
              const next = active ? on.filter((entry) => entry !== option.value) : [...on, option.value];
              setInner(next);
              onValueChange?.(next);
            }}
            className={cn(
              "flex h-8 shrink-0 cursor-default items-center px-3 text-[13px] font-medium transition-[background-color,color,border-radius,margin,box-shadow] duration-250 ease-out outline-none select-none focus-visible:z-1 focus-visible:outline-2 focus-visible:outline-ring",
              active ? "bg-primary text-primary-foreground" : "bg-card text-foreground/80 shadow-[inset_0_0_0_1px_var(--input)] hover:text-foreground",
              before ? "rounded-s-none" : cn("rounded-s-full", i > 0 && "ms-1.5"),
              after ? "rounded-e-none" : "rounded-e-full",
            )}
          >
            <span aria-hidden className={cn("grid overflow-hidden transition-[grid-template-columns,margin,opacity] duration-250 ease-out", active ? "me-1.5 grid-cols-[14px] opacity-100" : "me-0 grid-cols-[0px] opacity-0")}>
              <CheckIcon className="size-3.5" strokeWidth={2.5} />
            </span>
            {option.label}
            {option.count === undefined ? null : <span className={cn("ms-1.5 text-xs font-normal tabular-nums", active ? "text-primary-foreground" : "text-muted-foreground")}>{option.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
