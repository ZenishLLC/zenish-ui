import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type SeparatorProps = ComponentProps<"div"> & {
  orientation?: "horizontal" | "vertical";
  /** Short text set into the line, such as "or". */
  label?: ReactNode;
};

export function Separator({ className, orientation = "horizontal", label, ...props }: SeparatorProps) {
  if (label) {
    return (
      <div data-slot="separator" className={cn("flex w-full items-center gap-3 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border", className)} {...props}>
        {label}
      </div>
    );
  }
  return (
    <div
      data-slot="separator"
      role="separator"
      aria-orientation={orientation}
      className={cn("shrink-0 bg-border", orientation === "horizontal" ? "h-px w-full" : "w-px self-stretch", className)}
      {...props}
    />
  );
}
