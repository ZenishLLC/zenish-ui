"use client";

import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field";
import { MinusIcon, PlusIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { fieldSurface } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const step = "grid w-8 shrink-0 cursor-default place-items-center text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground active:bg-foreground/10 data-disabled:pointer-events-none data-disabled:opacity-40 [&_svg]:size-3.5";

export type NumberFieldProps = Omit<ComponentProps<typeof NumberFieldPrimitive.Root>, "children"> & { "aria-label"?: string; placeholder?: string };

/** Hold a button to repeat. Shift moves by ten, and `format` takes any Intl.NumberFormat options. */
export function NumberField({ className, "aria-label": ariaLabel, placeholder, ...props }: NumberFieldProps) {
  return (
    <NumberFieldPrimitive.Root data-slot="number-field" className={cn("w-full data-disabled:opacity-50", className)} {...props}>
      <NumberFieldPrimitive.Group
        className={cn(...fieldSurface, "flex h-8 overflow-hidden rounded-lg text-sm has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/20 has-[input[data-invalid]]:border-destructive")}
      >
        <NumberFieldPrimitive.Decrement aria-label="Decrease" className={step}>
          <MinusIcon />
        </NumberFieldPrimitive.Decrement>
        <NumberFieldPrimitive.Input
          aria-label={ariaLabel}
          placeholder={placeholder}
          className="w-full min-w-0 flex-1 bg-transparent text-center tabular-nums outline-none pointer-coarse:text-base"
        />
        <NumberFieldPrimitive.Increment aria-label="Increase" className={step}>
          <PlusIcon />
        </NumberFieldPrimitive.Increment>
      </NumberFieldPrimitive.Group>
    </NumberFieldPrimitive.Root>
  );
}
