import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Give it the size of what is loading: `<Skeleton className="h-4 w-32" />`. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden
      className={cn(
        "animate-shimmer rounded-md bg-foreground/7 bg-[linear-gradient(100deg,transparent_30%,color-mix(in_oklab,var(--foreground)_7%,transparent)_50%,transparent_70%)] bg-[length:220%_100%] bg-no-repeat",
        className,
      )}
      {...props}
    />
  );
}

/** Lines of text, with a shorter last line. */
export function SkeletonText({ lines = 3, className, ...props }: ComponentProps<"div"> & { lines?: number }) {
  return (
    <div className={cn("flex flex-col gap-2.5", className)} aria-hidden {...props}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={cn("h-3", i === lines - 1 && lines > 1 && "w-3/5")} />
      ))}
    </div>
  );
}
