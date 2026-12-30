"use client";

import { SmilePlusIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type Reaction = { emoji: string; label: string; count: number; mine?: boolean };
export type ReactionsProps = {
  value?: Reaction[];
  defaultValue?: Reaction[];
  onValueChange?: (value: Reaction[]) => void;
  /** Choices in the picker. */
  choices?: { emoji: string; label: string }[];
  className?: string;
};

const common = [
  { emoji: "👍", label: "Thumbs up" },
  { emoji: "❤️", label: "Heart" },
  { emoji: "🎉", label: "Celebrate" },
  { emoji: "😄", label: "Laugh" },
  { emoji: "👀", label: "Looking" },
  { emoji: "🚀", label: "Ship it" },
];

export function Reactions({ value, defaultValue = [], onValueChange, choices = common, className }: ReactionsProps) {
  const [inner, setInner] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const list = value ?? inner;
  const toggle = (choice: { emoji: string; label: string }) => {
    const found = list.find((item) => item.emoji === choice.emoji);
    const next = found
      ? list.map((item) => (item === found ? { ...item, mine: !item.mine, count: item.count + (item.mine ? -1 : 1) } : item)).filter((item) => item.count > 0)
      : [...list, { ...choice, count: 1, mine: true }];
    setInner(next);
    onValueChange?.(next);
  };
  const chip = "inline-flex h-7 cursor-default items-center gap-1.5 rounded-full border px-2 text-[13px] tabular-nums transition-[background-color,border-color,scale] duration-150 ease-out outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring active:scale-94";
  return (
    <div data-slot="reactions" className={cn("flex flex-wrap items-center gap-1.5", className)}>
      <AnimatePresence initial={false} mode="popLayout">
        {list.map((item) => (
          <motion.button
            layout={!reduce}
            key={item.emoji}
            type="button"
            aria-pressed={!!item.mine}
            aria-label={`${item.label}, ${item.count}`}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={reduce ? instant : motionPresets.bounce}
            onClick={() => toggle(item)}
            className={cn(chip, item.mine ? "border-foreground/30 bg-foreground/6 text-foreground" : "border-border bg-card hover:bg-accent")}
          >
            <span aria-hidden>{item.emoji}</span>
            <span className="relative grid h-4 overflow-hidden" aria-hidden>
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span key={item.count} initial={{ y: item.mine ? 14 : -14 }} animate={{ y: 0 }} exit={{ y: item.mine ? -14 : 14 }} transition={reduce ? instant : motionPresets.snap} className="leading-4">
                  {item.count}
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.button>
        ))}
      </AnimatePresence>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger aria-label="Add a reaction" className={cn(chip, "w-7 justify-center border-border bg-card px-0 text-muted-foreground hover:text-foreground data-popup-open:text-foreground")}>
          <SmilePlusIcon className="size-3.5" />
        </PopoverTrigger>
        <PopoverContent side="top" className="flex w-auto gap-0.5 rounded-full p-1" aria-label="Reactions">
          {choices.map((choice, i) => (
            <button
              key={choice.emoji}
              type="button"
              aria-label={choice.label}
              onClick={() => {
                toggle(choice);
                setOpen(false);
              }}
              style={{ transitionDelay: `${i * 18}ms` }}
              className="grid size-9 cursor-default place-items-center rounded-full text-xl transition-transform duration-300 ease-spring outline-none hover:-translate-y-1 hover:scale-125 focus-visible:bg-accent starting:translate-y-3 starting:scale-50"
            >
              {choice.emoji}
            </button>
          ))}
        </PopoverContent>
      </Popover>
    </div>
  );
}
