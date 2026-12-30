"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronRightIcon, PanelLeftIcon } from "lucide-react";
import { createContext, useContext, useEffect, useState, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type SidebarState = { collapsed: boolean; toggle: () => void; mobileOpen: boolean; setMobileOpen: (open: boolean) => void };
const SidebarContext = createContext<SidebarState | null>(null);

export function useSidebar() {
  const state = useContext(SidebarContext);
  if (!state) throw new Error("useSidebar needs a SidebarProvider above it.");
  return state;
}

export type SidebarProviderProps = ComponentProps<"div"> & {
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
};

/** Lays out a sidebar beside the page. Command or Control plus B collapses it. */
export function SidebarProvider({ className, defaultCollapsed = false, onCollapsedChange, children, ...props }: SidebarProviderProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggle = () => {
    if (matchMedia("(max-width: 767px)").matches) return setMobileOpen((open) => !open);
    setCollapsed(!collapsed);
    onCollapsedChange?.(!collapsed);
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "b" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      toggle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  return (
    <SidebarContext value={{ collapsed, toggle, mobileOpen, setMobileOpen }}>
      <div data-slot="sidebar-layout" className={cn("flex h-dvh min-h-0 w-full bg-sidebar", className)} {...props}>
        {children}
      </div>
    </SidebarContext>
  );
}

const Narrow = createContext(false);

/** A drawer on phones, an icon rail when collapsed. */
export function Sidebar({ className, children, ...props }: ComponentProps<"aside">) {
  const { collapsed, mobileOpen, setMobileOpen } = useSidebar();
  return (
    <>
      <aside
        data-slot="sidebar"
        data-collapsed={collapsed || undefined}
        className={cn("hidden shrink-0 flex-col overflow-hidden text-sidebar-foreground transition-[width] duration-300 ease-out md:flex", collapsed ? "w-14" : "w-60", className)}
        {...props}
      >
        <Narrow value={collapsed}>{children}</Narrow>
      </aside>
      <Drawer side="left" open={mobileOpen} onOpenChange={setMobileOpen}>
        <DrawerContent aria-label="Navigation" className="w-72 bg-sidebar md:hidden" hideClose>
          <Narrow value={false}>{children}</Narrow>
        </DrawerContent>
      </Drawer>
    </>
  );
}

export function SidebarHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="sidebar-header" className={cn("flex shrink-0 flex-col gap-2 p-2.5", className)} {...props} />;
}

export function SidebarContent({ className, ...props }: ComponentProps<"nav">) {
  return <nav data-slot="sidebar-content" className={cn("flex min-h-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto px-2.5 py-1.5 [scrollbar-width:none]", className)} {...props} />;
}

export function SidebarFooter({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="sidebar-footer" className={cn("mt-auto flex shrink-0 flex-col gap-1 p-2.5", className)} {...props} />;
}

export function SidebarGroup({ className, label, children, ...props }: ComponentProps<"div"> & { label?: string }) {
  const narrow = useContext(Narrow);
  return (
    <div data-slot="sidebar-group" className={cn("flex flex-col gap-0.5", className)} {...props}>
      {label ? <p className={cn("h-6 truncate px-2 text-xs/6 text-muted-foreground transition-opacity duration-200", narrow && "opacity-0")}>{label}</p> : null}
      {children}
    </div>
  );
}

export type SidebarItemProps = Omit<ComponentProps<"a">, "children"> & {
  icon?: ReactNode;
  children: string;
  active?: boolean;
  /** Count or badge at the end. */
  trailing?: ReactNode;
  /** Nested items. Turns the row into a disclosure. */
  items?: ReactNode;
  defaultOpen?: boolean;
  /** Router link: `<Link href="/inbox" />`. */
  render?: ReactElement<ComponentProps<"a">>;
};

const row =
  "group/item relative flex h-8 w-full min-w-0 cursor-default items-center gap-2.5 rounded-lg px-2 text-start text-[13px] transition-[background-color,color] duration-150 outline-none select-none hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sidebar-ring [&_svg]:size-4 [&_svg]:shrink-0";

export function SidebarItem({ className, icon, children, active, trailing, items, defaultOpen, href, onClick, ...props }: SidebarItemProps) {
  const narrow = useContext(Narrow);
  const { setMobileOpen } = useSidebar();
  const style = cn(row, active ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground" : "text-sidebar-foreground/85", className);
  const body = (
    <>
      {icon ? <span className={cn("flex", active ? "text-foreground" : "text-muted-foreground")}>{icon}</span> : null}
      <span className={cn("min-w-0 flex-1 truncate transition-opacity duration-200", narrow && icon && "opacity-0")}>{children}</span>
      {trailing && !narrow ? <span className="text-xs text-muted-foreground tabular-nums">{trailing}</span> : null}
    </>
  );
  if (items && !narrow) {
    return (
      <Collapsible.Root defaultOpen={defaultOpen}>
        <Collapsible.Trigger className={cn(style, "group/open")}>
          {body}
          <ChevronRightIcon className="size-3.5! text-muted-foreground transition-transform duration-200 ease-out group-data-panel-open/open:rotate-90 rtl:-scale-x-100" />
        </Collapsible.Trigger>
        <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-250 ease-out data-ending-style:h-0 data-starting-style:h-0">
          <div className="ms-4 mt-0.5 flex flex-col gap-0.5 border-s border-sidebar-border ps-2.5">{items}</div>
        </Collapsible.Panel>
      </Collapsible.Root>
    );
  }
  const link = (
    <a
      data-slot="sidebar-item"
      href={href}
      aria-current={active ? "page" : undefined}
      aria-label={narrow ? children : undefined}
      className={style}
      onClick={(event) => {
        onClick?.(event);
        setMobileOpen(false);
      }}
      {...props}
    >
      {body}
    </a>
  );
  return narrow ? (
    <Tooltip content={children} side="right">
      {link}
    </Tooltip>
  ) : (
    link
  );
}

export function SidebarTrigger({ className, ...props }: ComponentProps<typeof Button>) {
  const { collapsed, toggle } = useSidebar();
  return (
    <Button variant="ghost" size="icon-sm" aria-label={collapsed ? "Open sidebar" : "Close sidebar"} onClick={toggle} className={cn("text-muted-foreground", className)} {...props}>
      <PanelLeftIcon className="rtl:-scale-x-100" />
    </Button>
  );
}

/** The page beside the sidebar, inset as a raised sheet. */
export function SidebarInset({ className, ...props }: ComponentProps<"main">) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn("flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto bg-background md:my-2 md:me-2 md:rounded-2xl md:border md:border-border md:shadow-sm", className)}
      {...props}
    />
  );
}
