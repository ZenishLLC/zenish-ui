import type { ComponentProps, CSSProperties } from "react";
import { cn } from "@/lib/utils";

/** A light passes across the text. For work in progress, not for headings. */
export function TextShimmer({ className, duration = 2.2, style, ...props }: ComponentProps<"span"> & { /** Seconds per pass. */ duration?: number }) {
  return (
    <span
      data-slot="text-shimmer"
      style={{ animationDuration: `${duration}s`, ...style } as CSSProperties}
      className={cn(
        "inline-block animate-shimmer bg-[linear-gradient(100deg,var(--muted-foreground)_38%,var(--foreground)_50%,var(--muted-foreground)_62%)] bg-[length:250%_100%] bg-clip-text text-transparent",
        className,
      )}
      {...props}
    />
  );
}
