"use client";
import { type ComponentProps } from "react";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export type ThinkingIndicatorProps = Omit<ComponentProps<"div">, keyof ThinkingIndicatorData> & ThinkingIndicatorData;
type ThinkingIndicatorData = { label?: string; elapsed?: string };
export function ThinkingIndicator({ label = "Thinking", elapsed, className, ...props }: ThinkingIndicatorProps) {
  return (
    <div
      data-slot="thinking-indicator"
      className={cn("inline-flex items-center gap-2 text-[13px]", className)}
      {...props}
    >
      <Spinner label={label} className="text-brand" />
      <span aria-hidden>{label}</span>
      {elapsed && <span className="border-s ps-2 text-xs text-muted-foreground tabular-nums">{elapsed}</span>}
    </div>
  );
}
