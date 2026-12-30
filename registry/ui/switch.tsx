"use client";

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const track = cva(
  [
    "group/switch relative inline-flex shrink-0 items-center rounded-full bg-foreground/16 p-0.5 transition-colors duration-200 ease-out",
    "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    "hover:bg-foreground/22 data-checked:bg-control data-checked:hover:bg-control/88 data-disabled:pointer-events-none data-disabled:opacity-50",
    "after:absolute after:-inset-2",
  ],
  {
    variants: { size: { sm: "h-4 w-7 [--thumb:12px]", md: "h-5 w-9 [--thumb:16px]" } },
    defaultVariants: { size: "md" },
  },
);

export type SwitchProps = ComponentProps<typeof SwitchPrimitive.Root> & VariantProps<typeof track>;

/** The thumb stretches while pressed, so the control answers before it moves. */
export function Switch({ className, size, ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root data-slot="switch" className={cn(track({ size }), className)} {...props}>
      <SwitchPrimitive.Thumb
        className={cn(
          "block h-(--thumb) w-(--thumb) rounded-full bg-white shadow-sm dark:bg-foreground dark:group-data-checked/switch:bg-control-foreground transition-[translate,width] duration-250 ease-out",
          "group-active/switch:w-[calc(var(--thumb)+3px)] data-checked:translate-x-(--thumb) rtl:data-checked:-translate-x-(--thumb)",
          "group-active/switch:data-checked:translate-x-[calc(var(--thumb)-3px)] rtl:group-active/switch:data-checked:-translate-x-[calc(var(--thumb)-3px)]",
        )}
      />
    </SwitchPrimitive.Root>
  );
}
