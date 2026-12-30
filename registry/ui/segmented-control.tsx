"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { motion, useReducedMotion } from "motion/react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { instant, motionPresets } from "@/lib/motion";

export type SegmentedControlProps<Value extends string = string> = {
  options: readonly { value: Value; label: ReactNode; icon?: ReactNode; "aria-label"?: string }[];
  value?: Value;
  defaultValue?: Value;
  onValueChange?: (value: Value) => void;
  size?: "sm" | "md";
  /** Stretches segments to fill the width. */
  fill?: boolean;
  className?: string;
  "aria-label": string;
};

export function SegmentedControl<Value extends string = string>({ options, value: controlled, defaultValue, onValueChange, size = "md", fill, className, "aria-label": ariaLabel }: SegmentedControlProps<Value>) {
  const id = useId();
  const reduce = useReducedMotion();
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value);
  const value = controlled ?? inner;
  return (
    <RadioGroup
      data-slot="segmented-control"
      aria-label={ariaLabel}
      value={value}
      onValueChange={(next) => {
        setInner(next as Value);
        onValueChange?.(next as Value);
      }}
      className={cn("isolate inline-flex w-fit max-w-full gap-0.5 rounded-lg bg-foreground/[0.06] p-0.5", fill && "flex w-full", className)}
    >
      {options.map((option) => (
        <Radio.Root
          key={option.value}
          value={option.value}
          aria-label={option["aria-label"]}
          className={cn(
            "relative flex cursor-default items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 outline-none select-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring data-checked:text-foreground [&_svg]:size-3.5",
            size === "sm" ? "h-6 px-2 text-xs" : "h-7 px-2.5 text-[13px]",
            fill && "min-w-0 flex-1",
          )}
        >
          {option.value === value ? (
            <motion.span layoutId={id} transition={reduce ? instant : motionPresets.glide} style={{ borderRadius: 8 }} className="absolute inset-0 -z-1 bg-card shadow-sm ring-1 ring-border dark:bg-foreground/14" />
          ) : null}
          {option.icon}
          {option.label}
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}
