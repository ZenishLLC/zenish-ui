"use client";

import { PreviewCard } from "@base-ui/react/preview-card";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { popupSurface } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

export type HoverCardProps = Pick<ComponentProps<typeof PreviewCard.Positioner>, "side" | "align" | "sideOffset"> & {
  /** A link. People on touch screens follow it, so the card must only repeat what the page behind it says. */
  trigger: ReactElement;
  children: ReactNode;
  className?: string;
  delay?: number;
};

export function HoverCard({ trigger, children, side = "bottom", align = "start", sideOffset = 8, className, delay = 300 }: HoverCardProps) {
  return (
    <PreviewCard.Root>
      <PreviewCard.Trigger delay={delay} render={trigger} />
      <PreviewCard.Portal>
        <PreviewCard.Positioner side={side} align={align} sideOffset={sideOffset} className="z-50">
          <PreviewCard.Popup data-slot="hover-card" className={cn(popupSurface, "w-72 rounded-2xl p-4 text-sm", className)}>
            {children}
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
  );
}
