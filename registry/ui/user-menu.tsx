"use client";

import { ChevronsUpDownIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

export type UserMenuProps = {
  name: string;
  email: string;
  src?: string;
  /** Each inner list becomes its own section. */
  items: { label: string; icon?: ReactNode; trailing?: ReactNode; href?: string; onSelect?: () => void; tone?: "default" | "destructive" }[][];
  /** `row` fits a sidebar and `avatar` fits a header. */
  variant?: "row" | "avatar";
  className?: string;
};

export function UserMenu({ name, email, src, items, variant = "row", className }: UserMenuProps) {
  const row = variant === "row";
  return (
    <Menu>
      <MenuTrigger
        data-slot="user-menu"
        className={cn("flex cursor-default items-center gap-2.5 text-start outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", row ? "w-full rounded-xl p-2 transition-colors hover:bg-accent data-popup-open:bg-accent" : "rounded-full", className)}
      >
        <Avatar name={name} src={src} aria-hidden={row || undefined} />
        {row ? (
          <>
            <span className="min-w-0 flex-1 text-[13px]/4.5">
              <span className="block truncate font-medium">{name}</span>
              <span className="block truncate text-muted-foreground">{email}</span>
            </span>
            <ChevronsUpDownIcon className="size-4 shrink-0 text-muted-foreground" />
          </>
        ) : (
          <span className="sr-only">account menu</span>
        )}
      </MenuTrigger>
      <MenuContent align={row ? "start" : "end"} side={row ? "top" : "bottom"} className="min-w-56">
        {row ? null : (
          <div className="mb-1 border-b border-border px-2 pt-1 pb-2 text-[13px]/4.5">
            <p className="truncate font-medium">{name}</p>
            <p className="truncate text-muted-foreground">{email}</p>
          </div>
        )}
        {items.map((group, i) => (
          <div key={i}>
            {i ? <MenuSeparator /> : null}
            {group.map((item) => (
              <MenuItem key={item.label} icon={item.icon} trailing={item.trailing} tone={item.tone} onClick={item.onSelect} render={item.href ? <a href={item.href} /> : undefined}>
                {item.label}
              </MenuItem>
            ))}
          </div>
        ))}
      </MenuContent>
    </Menu>
  );
}
