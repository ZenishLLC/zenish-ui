"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Put one near the app root so neighboring tooltips open without a second delay. */
export const TooltipProvider = TooltipPrimitive.Provider;

export type TooltipProps = Pick<ComponentProps<typeof TooltipPrimitive.Positioner>, "side" | "align" | "sideOffset"> & {
  /** Short text. For anything interactive use a popover. */
  content: ReactNode;
  /** The element that shows the tooltip on hover and focus. */
  children: ReactElement;
  className?: string;
  delay?: number;
};

export function Tooltip({ content, children, side = "top", align = "center", sideOffset = 6, className, delay = 350 }: TooltipProps) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger delay={delay} render={children} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner side={side} align={align} sideOffset={sideOffset} className="z-60">
          <TooltipPrimitive.Popup
            data-slot="tooltip"
            className={cn(
              "flex max-w-64 origin-(--transform-origin) items-center gap-1.5 rounded-md bg-primary px-2 py-1 text-xs text-pretty text-primary-foreground shadow-md",
              "transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-instant:duration-0 data-starting-style:scale-95 data-starting-style:opacity-0",
              className,
            )}
          >
            {content}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
