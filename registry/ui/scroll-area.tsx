"use client";

import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const bar =
  "z-10 flex touch-none rounded-full opacity-0 transition-opacity duration-200 select-none data-hovering:opacity-100 data-scrolling:opacity-100 data-scrolling:duration-75";

export type ScrollAreaProps = ComponentProps<typeof ScrollAreaPrimitive.Root> & {
  orientation?: "vertical" | "horizontal" | "both";
  /** Softens the edges where more content waits. */
  fade?: boolean;
  viewportClassName?: string;
};

export function ScrollArea({ className, viewportClassName, orientation = "vertical", fade = false, children, ...props }: ScrollAreaProps) {
  return (
    <ScrollAreaPrimitive.Root data-slot="scroll-area" className={cn("relative min-h-0 min-w-0", className)} {...props}>
      <ScrollAreaPrimitive.Viewport
        className={cn(
          "size-full overscroll-contain rounded-[inherit] outline-none focus-visible:outline-2 focus-visible:outline-ring",
          fade && "[mask-image:linear-gradient(to_bottom,transparent,black_min(24px,var(--scroll-area-overflow-y-start,0px)),black_calc(100%-min(24px,var(--scroll-area-overflow-y-end,24px))),transparent)]",
          viewportClassName,
        )}
      >
        <ScrollAreaPrimitive.Content>{children}</ScrollAreaPrimitive.Content>
      </ScrollAreaPrimitive.Viewport>
      {orientation !== "horizontal" ? (
        <ScrollAreaPrimitive.Scrollbar orientation="vertical" className={cn(bar, "my-1 me-1 w-1.5 justify-center")}>
          <ScrollAreaPrimitive.Thumb className="w-full rounded-full bg-foreground/25" />
        </ScrollAreaPrimitive.Scrollbar>
      ) : null}
      {orientation !== "vertical" ? (
        <ScrollAreaPrimitive.Scrollbar orientation="horizontal" className={cn(bar, "mx-1 mb-1 h-1.5 items-center")}>
          <ScrollAreaPrimitive.Thumb className="h-full rounded-full bg-foreground/25" />
        </ScrollAreaPrimitive.Scrollbar>
      ) : null}
    </ScrollAreaPrimitive.Root>
  );
}
