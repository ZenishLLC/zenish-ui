"use client";

import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { CheckIcon, ChevronRightIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export const popupSurface = cn(
  "origin-(--transform-origin) rounded-xl border border-border bg-popover text-popover-foreground shadow-lg outline-none",
  "transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-95 data-starting-style:opacity-0",
);
export const itemSurface =
  "flex min-h-8 cursor-default items-center gap-2 rounded-lg px-2 py-1.5 text-sm outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-45 data-highlighted:bg-accent [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

export const Menu = MenuPrimitive.Root;
export const MenuTrigger = MenuPrimitive.Trigger;
export const MenuGroup = MenuPrimitive.Group;
export const MenuRadioGroup = MenuPrimitive.RadioGroup;
export const MenuSub = MenuPrimitive.SubmenuRoot;
export const ContextMenu = ContextMenuPrimitive.Root;
export const ContextMenuTrigger = ContextMenuPrimitive.Trigger;

export type MenuContentProps = ComponentProps<typeof MenuPrimitive.Popup> &
  Pick<ComponentProps<typeof MenuPrimitive.Positioner>, "side" | "align" | "sideOffset" | "alignOffset">;

/** Works inside `Menu`, `MenuSub` and `ContextMenu`. */
export function MenuContent({ className, side, align = "start", sideOffset = 6, alignOffset, ...props }: MenuContentProps) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner side={side} align={align} sideOffset={sideOffset} alignOffset={alignOffset} className="z-50 outline-none">
        <MenuPrimitive.Popup
          data-slot="menu"
          className={cn(popupSurface, "max-h-(--available-height) min-w-48 overflow-y-auto p-1", className)}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

export type MenuItemProps = ComponentProps<typeof MenuPrimitive.Item> & {
  icon?: ReactNode;
  /** Shortcut or count at the end of the row. */
  trailing?: ReactNode;
  tone?: "default" | "destructive";
};

export function MenuItem({ className, icon, trailing, tone = "default", children, ...props }: MenuItemProps) {
  return (
    <MenuPrimitive.Item
      data-slot="menu-item"
      className={cn(itemSurface, tone === "destructive" && "text-destructive data-highlighted:bg-destructive/10", className)}
      {...props}
    >
      {icon ? <span className={cn("flex", tone === "default" && "text-muted-foreground")}>{icon}</span> : null}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {trailing ? <span className="ms-4 text-xs text-muted-foreground">{trailing}</span> : null}
    </MenuPrimitive.Item>
  );
}

export function MenuCheckboxItem({ className, children, ...props }: ComponentProps<typeof MenuPrimitive.CheckboxItem>) {
  return (
    <MenuPrimitive.CheckboxItem className={cn(itemSurface, className)} {...props}>
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <MenuPrimitive.CheckboxItemIndicator className="text-foreground">
        <CheckIcon />
      </MenuPrimitive.CheckboxItemIndicator>
    </MenuPrimitive.CheckboxItem>
  );
}

export function MenuRadioItem({ className, children, ...props }: ComponentProps<typeof MenuPrimitive.RadioItem>) {
  return (
    <MenuPrimitive.RadioItem className={cn(itemSurface, className)} {...props}>
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <MenuPrimitive.RadioItemIndicator className="text-foreground">
        <CheckIcon />
      </MenuPrimitive.RadioItemIndicator>
    </MenuPrimitive.RadioItem>
  );
}

export function MenuSubTrigger({ className, icon, children, ...props }: ComponentProps<typeof MenuPrimitive.SubmenuTrigger> & { icon?: ReactNode }) {
  return (
    <MenuPrimitive.SubmenuTrigger className={cn(itemSurface, "data-popup-open:bg-accent", className)} {...props}>
      {icon ? <span className="flex text-muted-foreground">{icon}</span> : null}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <ChevronRightIcon className="text-muted-foreground rtl:-scale-x-100" />
    </MenuPrimitive.SubmenuTrigger>
  );
}

export function MenuLabel({ className, ...props }: ComponentProps<typeof MenuPrimitive.GroupLabel>) {
  return <MenuPrimitive.GroupLabel className={cn("px-2 pt-1.5 pb-1 text-xs text-muted-foreground", className)} {...props} />;
}

export function MenuSeparator({ className, ...props }: ComponentProps<typeof MenuPrimitive.Separator>) {
  return <MenuPrimitive.Separator className={cn("mx-2 my-1 h-px bg-border", className)} {...props} />;
}
