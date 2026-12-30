"use client";

import { Field as FieldPrimitive } from "@base-ui/react/field";
import type { ComponentProps } from "react";
import { fieldFocus, fieldSurface } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type TextareaProps = ComponentProps<"textarea"> & {
  /** Grows with its content up to this many rows, then scrolls. */
  maxRows?: number;
};

export function Textarea({ className, rows = 3, maxRows = 10, style, ...props }: TextareaProps) {
  return (
    <FieldPrimitive.Control
      render={
        <textarea
          data-slot="textarea"
          rows={rows}
          style={{ minHeight: `calc(${rows} * 1.25rem + 1rem)`, maxHeight: `calc(${maxRows} * 1.25rem + 1rem)`, ...style }}
          className={cn(
            ...fieldSurface,
            fieldFocus,
            "field-sizing-content w-full min-w-0 resize-none rounded-lg px-2.5 py-1.5 text-sm/5 placeholder:text-muted-foreground/75 disabled:pointer-events-none disabled:opacity-50 pointer-coarse:text-base",
            className,
          )}
          {...props}
        />
      }
    />
  );
}
