"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { useState } from "react";
import { cn } from "@/lib/utils";

const star = "M12 2.6l2.75 5.8 6.35.82-4.66 4.4 1.18 6.3L12 16.85 6.38 19.92l1.18-6.3-4.66-4.4 6.35-.82z";

export type RatingProps = {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  max?: number;
  /** Shows an average, including halves, with no controls. */
  readOnly?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
  "aria-label"?: string;
};

export function Rating({ value: controlled, defaultValue = 0, onValueChange, max = 5, readOnly, size = "md", className, "aria-label": ariaLabel = "Rating" }: RatingProps) {
  const [inner, setInner] = useState(defaultValue);
  const [hover, setHover] = useState(0);
  const value = controlled ?? inner;
  const icon = { sm: "size-4", md: "size-5", lg: "size-7" }[size];
  const steps = Array.from({ length: max }, (_, i) => i + 1);
  const Star = ({ fill }: { fill: number }) => (
    <svg viewBox="0 0 24 24" className={icon} aria-hidden>
      <path d={star} className="fill-foreground/12" />
      <path d={star} className="fill-chart-3 transition-[clip-path] duration-150" style={{ clipPath: `inset(0 ${100 - fill * 100}% 0 0)` }} />
    </svg>
  );
  if (readOnly) {
    return (
      <span data-slot="rating" role="img" aria-label={`${ariaLabel}: ${value} out of ${max}`} className={cn("inline-flex gap-0.5", className)}>
        {steps.map((step) => (
          <Star key={step} fill={Math.max(0, Math.min(1, value - step + 1))} />
        ))}
      </span>
    );
  }
  return (
    <RadioGroup
      data-slot="rating"
      aria-label={ariaLabel}
      value={value}
      onValueChange={(next) => {
        setInner(next as number);
        onValueChange?.(next as number);
      }}
      onPointerLeave={() => setHover(0)}
      className={cn("inline-flex", className)}
    >
      {steps.map((step) => (
        <Radio.Root
          key={step}
          value={step}
          aria-label={`${step} ${step === 1 ? "star" : "stars"}`}
          onPointerEnter={(event) => event.pointerType === "mouse" && setHover(step)}
          className="cursor-default rounded-md p-0.5 transition-transform duration-300 ease-spring outline-none hover:scale-112 focus-visible:outline-2 focus-visible:outline-ring active:scale-90"
        >
          <Star fill={step <= (hover || value) ? 1 : 0} />
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}
