"use client";

import { OTPField } from "@base-ui/react/otp-field";
import { useId, type ComponentProps } from "react";
import { fieldFocus, fieldSurface } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type OtpInputProps = Omit<ComponentProps<typeof OTPField.Root>, "children" | "length"> & {
  length?: number;
  /** Adds a gap after this many digits. */
  group?: number;
  /** Needed unless the input sits in a `Field`, which labels it. */
  "aria-label"?: string;
};

/** Accepts a pasted code and the code a phone offers from a text message. */
export function OtpInput({ className, length = 6, group = 3, "aria-label": ariaLabel, id, ...props }: OtpInputProps) {
  const ownId = useId();
  const labelled = ariaLabel ? (id ?? ownId) : id;
  return (
    <OTPField.Root data-slot="otp-input" id={labelled} length={length} className={cn("group/otp flex items-center gap-1.5", className)} {...props}>
      {ariaLabel ? (
        <label htmlFor={labelled} className="sr-only">
          {ariaLabel}
        </label>
      ) : null}
      {Array.from({ length }, (_, i) => (
        <OTPField.Input
          key={i}
          aria-label={`Digit ${i + 1} of ${length}`}
          className={cn(
            ...fieldSurface,
            fieldFocus,
            "h-11 w-9 rounded-lg text-center text-lg font-medium tabular-nums caret-brand data-disabled:opacity-50",
            i > 0 && i % group === 0 && "ms-2.5",
          )}
        />
      ))}
    </OTPField.Root>
  );
}
