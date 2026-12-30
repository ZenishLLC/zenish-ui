"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type RadioOption = {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  /** Price, badge or count at the end. Cards only. */
  trailing?: ReactNode;
  disabled?: boolean;
};

export type RadioGroupProps = Omit<ComponentProps<typeof RadioGroupPrimitive>, "children" | "onValueChange"> & {
  options: RadioOption[];
  onValueChange?: (value: string) => void;
  variant?: "list" | "cards";
};

export function RadioGroup({ className, options, variant = "list", onValueChange, ...props }: RadioGroupProps) {
  const cards = variant === "cards";
  return (
    <RadioGroupPrimitive data-slot="radio-group" onValueChange={(value) => onValueChange?.(value as string)} className={cn("flex w-full flex-col", cards ? "gap-2" : "gap-3", className)} {...props}>
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            "flex items-start gap-2.5 text-sm has-data-disabled:opacity-50",
            cards &&
              "rounded-xl border border-border bg-card px-3.5 py-3 shadow-xs transition-[border-color,box-shadow,background-color] duration-150 ease-out hover:border-foreground/20 has-data-checked:border-brand has-data-checked:bg-[color-mix(in_oklab,var(--brand)_4%,var(--card))] has-data-checked:shadow-[0_0_0_1px_var(--brand)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
          )}
        >
          {option.icon ? <span className="flex h-5 items-center text-muted-foreground [&_svg]:size-4">{option.icon}</span> : null}
          {cards ? null : <Dot value={option.value} disabled={option.disabled} />}
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className={cn(cards && "font-medium")}>{option.label}</span>
            {option.description ? <span className="text-[13px] text-pretty text-muted-foreground">{option.description}</span> : null}
          </span>
          {option.trailing ? <span className="flex h-5 items-center text-[13px] tabular-nums">{option.trailing}</span> : null}
          {cards ? <Dot value={option.value} disabled={option.disabled} /> : null}
        </label>
      ))}
    </RadioGroupPrimitive>
  );
}

function Dot({ value, disabled }: { value: string; disabled?: boolean }) {
  return (
    <span className="flex h-5 items-center">
      <Radio.Root
        value={value}
        disabled={disabled}
        className="group/radio grid size-4 place-items-center rounded-full border border-foreground/22 bg-card shadow-xs transition-[background-color,border-color,scale] duration-150 ease-out outline-none hover:border-foreground/38 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-92 data-checked:border-transparent data-checked:bg-brand"
      >
        <Radio.Indicator keepMounted className="size-1.5 scale-0 rounded-full bg-brand-foreground transition-transform duration-300 ease-spring data-checked:scale-100" />
      </Radio.Root>
    </span>
  );
}
