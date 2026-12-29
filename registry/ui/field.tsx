"use client";

import { Field as FieldPrimitive } from "@base-ui/react/field";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type FieldProps = Omit<ComponentProps<typeof FieldPrimitive.Root>, "children"> & {
  label: ReactNode;
  /** Help text under the control. */
  description?: ReactNode;
  /** Error text. Also marks the control invalid. */
  error?: ReactNode;
  /** Quiet note beside the label, such as "Optional". */
  hint?: ReactNode;
  children: ReactNode;
};

/** Connects a label, help text and error to any Zenish control. */
export function Field({ className, label, description, error, hint, children, invalid, ...props }: FieldProps) {
  return (
    <FieldPrimitive.Root
      data-slot="field"
      invalid={invalid ?? (error ? true : undefined)}
      className={cn("flex w-full flex-col gap-1.5 data-disabled:opacity-60", className)}
      {...props}
    >
      <div className="flex items-baseline justify-between gap-3">
        <FieldPrimitive.Label className="text-[13px] font-medium text-foreground">{label}</FieldPrimitive.Label>
        {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
      </div>
      {children}
      {error ? (
        <FieldPrimitive.Error match className="text-xs text-destructive">
          {error}
        </FieldPrimitive.Error>
      ) : description ? (
        <FieldPrimitive.Description className="text-xs text-pretty text-muted-foreground">
          {description}
        </FieldPrimitive.Description>
      ) : null}
    </FieldPrimitive.Root>
  );
}
