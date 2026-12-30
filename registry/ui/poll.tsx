"use client";

import { CheckIcon } from "lucide-react";
import { useState } from "react";
import { NumberTicker } from "@/components/ui/number-ticker";
import { cn } from "@/lib/utils";

export type PollProps = {
  question: string;
  options: { id: string; label: string; votes: number }[];
  /** The option this person picked. */
  value?: string | null;
  defaultValue?: string | null;
  onVote?: (id: string | null) => void;
  /** Turns voting off and shows results. */
  closed?: boolean;
  className?: string;
};

/** Results stay hidden until someone votes. Press your answer again to take it back. */
export function Poll({ question, options, value, defaultValue = null, onVote, closed, className }: PollProps) {
  const [inner, setInner] = useState(defaultValue);
  const mine = value === undefined ? inner : value;
  const shown = closed || !!mine;
  const counts = options.map((option) => option.votes + (option.id === mine ? 1 : 0));
  const total = counts.reduce((sum, count) => sum + count, 0);
  const top = Math.max(...counts);
  return (
    <fieldset data-slot="poll" className={cn("w-full max-w-80", className)}>
      <legend className="mb-3 font-medium text-balance">{question}</legend>
      <div className="flex flex-col gap-1.5">
        {options.map((option, i) => {
          const share = total ? counts[i]! / total : 0;
          const on = option.id === mine;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={on}
              disabled={closed}
              onClick={() => {
                const next = on ? null : option.id;
                setInner(next);
                onVote?.(next);
              }}
              className={cn("relative flex h-10 cursor-default items-center overflow-hidden rounded-xl border px-3.5 text-start text-sm transition-[border-color,scale] duration-200 ease-out outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring not-disabled:active:scale-[0.985]", on ? "border-foreground/45" : "border-border bg-card hover:not-disabled:border-foreground/22")}
            >
              <span aria-hidden className={cn("absolute inset-0 origin-left transition-transform duration-700 ease-out rtl:origin-right", on ? "bg-foreground/8" : "bg-foreground/6")} style={{ transform: `scaleX(${shown ? share : 0})` }} />
              <span className={cn("relative flex min-w-0 flex-1 items-center gap-2", shown && counts[i] === top && "font-medium")}>
                <span className="truncate">{option.label}</span>
                {on ? <CheckIcon aria-hidden className="size-4 shrink-0 text-brand" /> : null}
              </span>
              <span className={cn("relative text-[13px] transition-opacity duration-300", !shown && "opacity-0")} aria-hidden={!shown}>
                {shown ? <NumberTicker value={Math.round(share * 100)} /> : 0}%
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2.5 text-xs text-muted-foreground tabular-nums" role="status">
        {total.toLocaleString("en-US")} {total === 1 ? "vote" : "votes"}
        {closed ? ", closed" : ""}
      </p>
    </fieldset>
  );
}
