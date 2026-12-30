"use client";

import { NumberField } from "@base-ui/react/number-field";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ScrubInputProps = Omit<ComponentProps<typeof NumberField.Root>, "children"> & {
  /** Short letter or icon that people drag. */
  label: ReactNode;
  "aria-label": string;
  unit?: string;
};

/** A dense number field for inspectors: drag the label sideways, type, or use the arrow keys. */
export function ScrubInput({ className, label, unit, "aria-label": ariaLabel, ...props }: ScrubInputProps) {
  return (
    <NumberField.Root data-slot="scrub-input" className={cn("w-full data-disabled:opacity-50", className)} {...props}>
      <NumberField.Group className="flex h-7 items-center rounded-md bg-foreground/[0.055] text-xs shadow-[inset_0_0_0_1px_transparent] transition-shadow duration-150 hover:shadow-[inset_0_0_0_1px_var(--input)] has-[input:focus-visible]:bg-card has-[input:focus-visible]:shadow-[inset_0_0_0_1.5px_var(--ring)] data-scrubbing:shadow-[inset_0_0_0_1.5px_var(--ring)]">
        <NumberField.ScrubArea className="flex h-full min-w-7 shrink-0 cursor-ew-resize items-center justify-center ps-1.5 text-muted-foreground select-none [&_svg]:size-3.5">
          <span aria-hidden>{label}</span>
          <NumberField.ScrubAreaCursor className="z-80">
            <svg width="26" height="14" viewBox="0 0 26 14" className="fill-black stroke-white drop-shadow" aria-hidden>
              <path d="M8 1 1 7l7 6V9h10v4l7-6-7-6v4H8z" />
            </svg>
          </NumberField.ScrubAreaCursor>
        </NumberField.ScrubArea>
        <NumberField.Input aria-label={ariaLabel} className="h-full w-full min-w-0 flex-1 bg-transparent px-1.5 tabular-nums outline-none pointer-coarse:text-base" />
        {unit ? <span className="pe-2 text-muted-foreground">{unit}</span> : null}
      </NumberField.Group>
    </NumberField.Root>
  );
}
