"use client";

import { Input as InputPrimitive } from "@base-ui/react/input";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Shared by every text-like control so focus, error and disabled states match. */
export const fieldSurface = [
  "border border-input bg-card text-foreground shadow-xs transition-[border-color,box-shadow,background-color] duration-150 ease-out",
  "hover:border-foreground/22",
];
export const fieldFocus =
  "outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 data-invalid:border-destructive data-invalid:ring-destructive/20 aria-invalid:border-destructive";

export const inputVariants = cva(
  [
    ...fieldSurface,
    fieldFocus,
    "w-full min-w-0 placeholder:text-muted-foreground/75 disabled:pointer-events-none disabled:opacity-50 pointer-coarse:text-base",
  ],
  {
    variants: {
      inputSize: {
        sm: "h-7 rounded-md px-2 text-[13px]",
        md: "h-8 rounded-lg px-2.5 text-sm",
        lg: "h-10 rounded-xl px-3 text-sm",
      },
    },
    defaultVariants: { inputSize: "md" },
  },
);

export type InputProps = ComponentProps<typeof InputPrimitive> & VariantProps<typeof inputVariants>;

export function Input({ className, inputSize, ...props }: InputProps) {
  return <InputPrimitive data-slot="input" className={cn(inputVariants({ inputSize }), className)} {...props} />;
}

export type InputGroupProps = ComponentProps<"div"> & {
  /** Icon, text or control placed before the input. */
  leading?: ReactNode;
  /** Icon, text or control placed after the input. */
  trailing?: ReactNode;
};

/** Wraps one `Input` with leading and trailing content on a single shared surface. */
export function InputGroup({ className, leading, trailing, children, ...props }: InputGroupProps) {
  return (
    <div
      data-slot="input-group"
      className={cn(
        ...fieldSurface,
        "flex h-8 w-full items-center gap-2 rounded-lg px-2.5 text-sm",
        "has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/20",
        "has-[input[data-invalid]]:border-destructive has-[input:disabled]:opacity-50",
        "[&_input]:h-full [&_input]:flex-1 [&_input]:rounded-none [&_input]:border-0 [&_input]:bg-transparent [&_input]:px-0 [&_input]:shadow-none [&_input]:ring-0!",
        "[&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      {leading ? <span className="flex shrink-0 items-center text-muted-foreground">{leading}</span> : null}
      {children}
      {trailing ? <span className="-me-1 flex shrink-0 items-center gap-1 text-muted-foreground">{trailing}</span> : null}
    </div>
  );
}
