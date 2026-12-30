"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type CheckboxProps = Omit<ComponentProps<typeof CheckboxPrimitive.Root>, "children"> & {
  /** Clickable text beside the box. */
  children?: ReactNode;
  /** Second line under the label. */
  description?: ReactNode;
};

export function Checkbox({ className, children, description, ...props }: CheckboxProps) {
  const box = (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative grid size-4 shrink-0 place-items-center rounded-[4.5px] border border-foreground/22 bg-card text-control-foreground shadow-xs",
        "transition-[background-color,border-color,scale] duration-150 ease-out hover:border-foreground/38 active:scale-92",
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        "data-checked:border-transparent data-checked:bg-control data-indeterminate:border-transparent data-indeterminate:bg-control",
        "data-invalid:border-destructive data-disabled:pointer-events-none data-disabled:opacity-50",
        "after:absolute after:-inset-2",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator keepMounted className="group/check grid place-items-center">
        <svg viewBox="0 0 12 12" fill="none" className="size-3" aria-hidden>
          <path
            d="M2.6 6.3 5 8.6l4.4-5"
            pathLength={1}
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="[stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset] duration-200 ease-out group-data-checked/check:[stroke-dashoffset:0]"
          />
          <path
            d="M3 6h6"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            className="origin-center scale-x-0 transition-transform duration-200 ease-out group-data-indeterminate/check:scale-x-100"
          />
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
  if (!children) return box;
  return (
    <label className="flex w-fit items-start gap-2.5 text-sm has-data-disabled:opacity-60">
      <span className="flex h-5 items-center">{box}</span>
      <span className="flex flex-col gap-0.5">
        <span>{children}</span>
        {description ? <span className="text-[13px] text-pretty text-muted-foreground">{description}</span> : null}
      </span>
    </label>
  );
}
