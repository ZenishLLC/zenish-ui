"use client";

import { Menubar as MenubarPrimitive } from "@base-ui/react/menubar";
import type { ComponentProps } from "react";
import { Menu, MenuContent, MenuTrigger, type MenuContentProps } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

/** Fill each `MenubarMenu` with the parts from `menu`. */
export function Menubar({ className, ...props }: ComponentProps<typeof MenubarPrimitive>) {
  return <MenubarPrimitive data-slot="menubar" className={cn("flex w-fit items-center gap-0.5 rounded-xl border border-border bg-card p-0.5 shadow-xs", className)} {...props} />;
}

export function MenubarMenu({ label, children, ...props }: MenuContentProps & { label: string }) {
  return (
    <Menu>
      <MenuTrigger className="flex h-7 cursor-default items-center rounded-lg px-2.5 text-[13px] font-medium outline-none select-none hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-popup-open:bg-accent">{label}</MenuTrigger>
      <MenuContent sideOffset={8} alignOffset={-2} {...props}>
        {children}
      </MenuContent>
    </Menu>
  );
}
