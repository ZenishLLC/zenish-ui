"use client";

import { NavigationMenu as NavPrimitive } from "@base-ui/react/navigation-menu";
import { ChevronDownIcon } from "lucide-react";
import type { ReactElement, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type NavLink = { label: string; href: string; description?: string; icon?: ReactNode };
export type NavEntry = { label: string; href?: string; links?: NavLink[]; /** Panel shown beside the links. */ feature?: ReactNode };

export type NavigationMenuProps = {
  items: NavEntry[];
  /** Swap in a router link: `(href) => <Link href={href} />`. */
  renderLink?: (href: string) => ReactElement;
  className?: string;
  "aria-label"?: string;
};

const top =
  "flex h-8 cursor-default items-center gap-1 rounded-lg px-2.5 text-[13px] font-medium text-foreground/80 transition-colors outline-none select-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring data-popup-open:bg-accent data-popup-open:text-foreground";

/** One panel that slides and resizes between menus, so moving across the bar feels continuous. */
export function NavigationMenu({ items, renderLink, className, "aria-label": ariaLabel = "Main" }: NavigationMenuProps) {
  return (
    <NavPrimitive.Root data-slot="navigation-menu" aria-label={ariaLabel} className={cn("relative w-fit", className)}>
      <NavPrimitive.List className="flex items-center gap-0.5">
        {items.map((item) => (
          <NavPrimitive.Item key={item.label}>
            {item.links ? (
              <>
                <NavPrimitive.Trigger className={top}>
                  {item.label}
                  <NavPrimitive.Icon className="text-muted-foreground transition-transform duration-200 ease-out data-popup-open:rotate-180">
                    <ChevronDownIcon className="size-3.5" />
                  </NavPrimitive.Icon>
                </NavPrimitive.Trigger>
                <NavPrimitive.Content className="flex h-full w-[calc(100vw-2rem)] max-w-max gap-1.5 p-1.5 transition-[opacity,translate] duration-300 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 data-ending-style:data-[activation-direction=left]:translate-x-1/3 data-ending-style:data-[activation-direction=right]:-translate-x-1/3 data-starting-style:data-[activation-direction=left]:-translate-x-1/3 data-starting-style:data-[activation-direction=right]:translate-x-1/3 max-sm:flex-col">
                  <ul className={cn("grid gap-0.5", item.links.length > 3 ? "sm:grid-cols-[14rem_14rem]" : "sm:w-60")}>
                    {item.links.map((link) => (
                      <li key={link.label}>
                        <NavPrimitive.Link
                          href={link.href}
                          render={renderLink?.(link.href)}
                          className="group/link flex gap-3 rounded-xl p-2.5 outline-none hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                        >
                          {link.icon ? <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-card text-muted-foreground shadow-xs transition-colors group-hover/link:text-foreground [&_svg]:size-4">{link.icon}</span> : null}
                          <span>
                            <span className="block text-[13px] font-medium">{link.label}</span>
                            {link.description ? <span className="block text-xs text-pretty text-muted-foreground">{link.description}</span> : null}
                          </span>
                        </NavPrimitive.Link>
                      </li>
                    ))}
                  </ul>
                  {item.feature ? <div className="rounded-xl bg-tray p-4 sm:w-52">{item.feature}</div> : null}
                </NavPrimitive.Content>
              </>
            ) : (
              <NavPrimitive.Link href={item.href} render={item.href ? renderLink?.(item.href) : undefined} className={top}>
                {item.label}
              </NavPrimitive.Link>
            )}
          </NavPrimitive.Item>
        ))}
      </NavPrimitive.List>
      <NavPrimitive.Portal>
        <NavPrimitive.Positioner sideOffset={8} collisionPadding={16} className="z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right] duration-300 ease-out data-instant:transition-none">
          <NavPrimitive.Popup className="relative h-(--popup-height) w-(--popup-width) max-w-full origin-(--transform-origin) rounded-2xl border border-border bg-popover text-popover-foreground shadow-lg transition-[opacity,scale,width,height] duration-300 ease-out data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-97 data-starting-style:opacity-0">
            <NavPrimitive.Viewport className="relative size-full overflow-hidden rounded-[inherit]" />
          </NavPrimitive.Popup>
        </NavPrimitive.Positioner>
      </NavPrimitive.Portal>
    </NavPrimitive.Root>
  );
}
