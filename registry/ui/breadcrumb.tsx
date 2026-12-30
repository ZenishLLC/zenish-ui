"use client";

import { ChevronRightIcon, EllipsisIcon } from "lucide-react";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

export type Crumb = { label: string; href?: string; icon?: ReactNode };

export type BreadcrumbProps = Omit<ComponentProps<"nav">, "children"> & {
  items: Crumb[];
  /** Middle items beyond this move into a menu. */
  max?: number;
  /** Swap in a router link: `(href) => <Link href={href} />`. */
  renderLink?: (href: string) => ReactElement;
};

const link = "flex min-w-0 items-center gap-1.5 rounded-sm px-1 py-0.5 text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring [&_svg]:size-3.5 [&_svg]:shrink-0";

export function Breadcrumb({ className, items, max = 4, renderLink, ...props }: BreadcrumbProps) {
  const folded = items.length > max ? items.slice(1, items.length - max + 2) : [];
  const shown = folded.length ? [items[0]!, null, ...items.slice(items.length - max + 2)] : items;
  const anchor = (href: string) => renderLink?.(href) ?? <a href={href} />;
  return (
    <nav data-slot="breadcrumb" aria-label="Breadcrumb" className={cn("min-w-0 text-[13px]", className)} {...props}>
      <ol className="-ms-1 flex min-w-0 items-center">
        {shown.map((crumb, i) => {
          const last = i === shown.length - 1;
          return (
            <li key={crumb?.label ?? "more"} className={cn("flex items-center", last ? "min-w-0" : "shrink-0")}>
              {i > 0 ? <ChevronRightIcon className="mx-0.5 size-3.5 shrink-0 text-muted-foreground/60 rtl:-scale-x-100" aria-hidden /> : null}
              {crumb === null ? (
                <Menu>
                  <MenuTrigger aria-label="Show hidden levels" className={cn(link, "data-popup-open:text-foreground")}>
                    <EllipsisIcon />
                  </MenuTrigger>
                  <MenuContent>
                    {folded.map((hidden) => (
                      <MenuItem key={hidden.label} icon={hidden.icon} render={hidden.href ? anchor(hidden.href) : undefined}>
                        {hidden.label}
                      </MenuItem>
                    ))}
                  </MenuContent>
                </Menu>
              ) : last || !crumb.href ? (
                <span aria-current={last ? "page" : undefined} className={cn(link, last && "font-medium text-foreground")}>
                  {crumb.icon}
                  <span className="truncate">{crumb.label}</span>
                </span>
              ) : (
                <a href={crumb.href} className={link}>
                  {crumb.icon}
                  <span className="truncate">{crumb.label}</span>
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
