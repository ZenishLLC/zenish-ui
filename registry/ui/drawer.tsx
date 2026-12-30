"use client";

import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import { XIcon } from "lucide-react";
import { createContext, useContext, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Side = "right" | "left" | "bottom";
const SideContext = createContext<Side>("right");
const swipe = { right: "right", left: "left", bottom: "down" } as const;

/** Slides in from `side` and can be swiped away on touch screens. */
export function Drawer({ side = "right", ...props }: Omit<ComponentProps<typeof DrawerPrimitive.Root>, "swipeDirection"> & { side?: Side }) {
  return (
    <SideContext value={side}>
      <DrawerPrimitive.Root swipeDirection={swipe[side]} {...props} />
    </SideContext>
  );
}

export const DrawerTrigger = DrawerPrimitive.Trigger;
export const DrawerClose = DrawerPrimitive.Close;

const place: Record<Side, { viewport: string; popup: string }> = {
  right: {
    viewport: "items-stretch justify-end",
    popup:
      "h-full w-[min(24rem,100%)] [transform:translateX(var(--drawer-swipe-movement-x))] data-ending-style:[transform:translateX(calc(100%+1rem))] data-starting-style:[transform:translateX(calc(100%+1rem))]",
  },
  left: {
    viewport: "items-stretch justify-start",
    popup:
      "h-full w-[min(24rem,100%)] [transform:translateX(var(--drawer-swipe-movement-x))] data-ending-style:[transform:translateX(calc(-100%-1rem))] data-starting-style:[transform:translateX(calc(-100%-1rem))]",
  },
  bottom: {
    viewport: "items-end justify-center",
    popup:
      "max-h-[85dvh] w-full max-w-lg [transform:translateY(var(--drawer-swipe-movement-y))] data-ending-style:[transform:translateY(calc(100%+1rem))] data-starting-style:[transform:translateY(calc(100%+1rem))]",
  },
};

export function DrawerContent({ className, children, hideClose = false, ...props }: ComponentProps<typeof DrawerPrimitive.Popup> & { hideClose?: boolean }) {
  const side = useContext(SideContext);
  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/35 opacity-[calc(1-var(--drawer-swipe-progress))] transition-opacity duration-350 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0 dark:bg-black/60" />
      <DrawerPrimitive.Viewport className={cn("fixed inset-0 z-50 flex p-2", place[side].viewport)}>
        <DrawerPrimitive.Popup
          data-slot="drawer"
          className={cn(
            "relative flex flex-col overflow-y-auto overscroll-contain rounded-3xl border border-border bg-popover text-popover-foreground shadow-xl outline-none",
            "transition-transform duration-400 ease-out data-ending-style:duration-250 data-swiping:select-none",
            place[side].popup,
            className,
          )}
          {...props}
        >
          {side === "bottom" ? <div className="mx-auto mt-2.5 h-1 w-9 shrink-0 rounded-full bg-foreground/15" aria-hidden /> : null}
          <DrawerPrimitive.Content className="flex min-h-0 flex-1 flex-col">{children}</DrawerPrimitive.Content>
          {hideClose ? null : (
            <DrawerPrimitive.Close aria-label="Close" render={<Button variant="ghost" size="icon-sm" className="absolute end-3 top-3 text-muted-foreground" />}>
              <XIcon />
            </DrawerPrimitive.Close>
          )}
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPrimitive.Portal>
  );
}

export function DrawerHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="drawer-header" className={cn("flex flex-col gap-1 p-5 pe-12 pb-4", className)} {...props} />;
}

export function DrawerTitle({ className, ...props }: ComponentProps<typeof DrawerPrimitive.Title>) {
  return <DrawerPrimitive.Title className={cn("text-base font-medium text-balance", className)} {...props} />;
}

export function DrawerDescription({ className, ...props }: ComponentProps<typeof DrawerPrimitive.Description>) {
  return <DrawerPrimitive.Description className={cn("text-sm text-pretty text-muted-foreground", className)} {...props} />;
}

export function DrawerBody({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="drawer-body" className={cn("min-h-0 flex-1 overflow-y-auto px-5", className)} {...props} />;
}

export function DrawerFooter({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="drawer-footer" className={cn("mt-auto flex justify-end gap-2 p-5", className)} {...props} />;
}
