"use client";

import { ArrowRightIcon, BoxIcon, HomeIcon, LineChartIcon, SearchIcon, ShoppingBagIcon, UsersIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { AreaChart } from "@/components/charts/area-chart";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Stat } from "@/components/ui/stat";
import { cn } from "@/lib/utils";

export type HeroProductProps = Omit<ComponentProps<"section">, "title" | "children"> & {
  title?: string;
  description?: string;
  action?: { label: string; href: string };
  secondary?: { label: string; href: string };
  /** Address shown in the window frame. */
  address?: string;
  /** Your product. A screenshot works too. */
  children?: ReactNode;
};

const sales = [31, 34, 33, 39, 37, 44, 42, 49, 47, 55, 58, 64].map((online, i) => ({ week: `W${i + 1}`, online: online * 100, store: Math.round((18 + i * 1.3 + (i % 3) * 2) * 100) }));
const orders = [
  { name: "Ada Okafor", item: "Stovetop kettle", state: "Paid", tone: "success" },
  { name: "Lee Chen", item: "Pantry jars", state: "Packed", tone: "brand" },
  { name: "Priya Raman", item: "Linen apron", state: "Paid", tone: "success" },
  { name: "Jonas Weber", item: "Paring knife", state: "Shipped", tone: "neutral" },
] as const;

function StoreScene() {
  const nav = [{ icon: <HomeIcon />, label: "Home" }, { icon: <ShoppingBagIcon />, label: "Orders" }, { icon: <BoxIcon />, label: "Stock" }, { icon: <UsersIcon />, label: "Customers" }, { icon: <LineChartIcon />, label: "Reports" }];
  return (
    <div className="grid bg-background md:grid-cols-[11rem_minmax(0,1fr)]">
      <div className="hidden border-e border-border bg-sidebar p-2.5 md:block">
        <p className="flex items-center gap-2 px-2 pt-1 pb-3 text-[13px] font-medium">
          <Avatar name="Marlow Kitchen" size="xs" shape="square" /> Marlow Kitchen
        </p>
        {nav.map((item, i) => (
          <p key={item.label} className={cn("flex h-8 items-center gap-2.5 rounded-lg px-2 text-[13px] [&_svg]:size-4", i === 0 ? "bg-sidebar-accent font-medium" : "text-muted-foreground")}>
            {item.icon} {item.label}
          </p>
        ))}
      </div>
      <div className="grid min-w-0 gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="min-w-0 rounded-2xl border border-border bg-card p-4 shadow-xs">
          <div className="mb-4 grid grid-cols-3 gap-4">
            <Stat label="Sales" value="$64.2K" change={0.182} />
            <Stat label="Orders" value="1,284" change={0.081} />
            <Stat label="Returns" value="2.1%" change={-0.14} lowerIsBetter />
          </div>
          <AreaChart label="Sales by week" data={sales} index="week" series={[{ key: "online", label: "Online" }, { key: "store", label: "In store" }]} format="currency" height={216} />
        </div>
        <div className="hidden flex-col rounded-2xl border border-border bg-card p-4 shadow-xs lg:flex">
          <p className="mb-2 text-[13px] font-medium">New orders</p>
          {orders.map((order) => (
            <div key={order.name} className="flex flex-1 items-center gap-2.5 border-t border-border/70 py-2 first-of-type:border-0">
              <Avatar name={order.name} size="sm" />
              <div className="min-w-0 flex-1 text-[13px]/4.5">
                <p className="truncate font-medium">{order.name}</p>
                <p className="truncate text-muted-foreground">{order.item}</p>
              </div>
              <Badge size="sm" tone={order.tone}>{order.state}</Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HeroProduct({
  title = "Run the shop from one screen",
  description = "Stock, orders and sales from your website and your counter, always in step.",
  action = { label: "Open a store", href: "/start" },
  secondary = { label: "Watch a tour", href: "/tour" },
  address = "shop.marlow.example",
  children = <StoreScene />,
  className,
  ...props
}: HeroProductProps) {
  return (
    <section data-slot="hero-product" className={cn("w-full overflow-hidden pt-16 sm:pt-24", className)} {...props}>
      <div className="mx-auto grid max-w-6xl items-end gap-x-12 gap-y-6 px-4 sm:px-6 md:grid-cols-[minmax(0,1fr)_21rem]">
        <h1 className="text-5xl/[1.02] font-medium tracking-[-0.04em] text-balance sm:text-7xl/[0.98]">{title}</h1>
        <div>
          <p className="text-base/7 text-pretty text-muted-foreground">{description}</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <ButtonLink size="lg" href={action.href}>
              {action.label} <ArrowRightIcon className="rtl:-scale-x-100" />
            </ButtonLink>
            <ButtonLink size="lg" variant="ghost" href={secondary.href}>
              {secondary.label}
            </ButtonLink>
          </div>
        </div>
      </div>
      <div className="relative mx-auto mt-14 max-w-7xl px-2 sm:px-6">
        <div className="rounded-t-[2rem] bg-foreground/5 p-2 pb-0 ring-1 ring-border ring-inset sm:p-3 sm:pb-0">
          <div className="overflow-hidden rounded-t-3xl border border-b-0 border-border bg-card shadow-xl">
            <div aria-hidden className="grid h-11 grid-cols-[1fr_auto_1fr] items-center border-b border-border px-4">
              <span className="flex gap-1.5">
                {[0, 1, 2].map((dot) => (
                  <span key={dot} className="size-2.5 rounded-full bg-foreground/14" />
                ))}
              </span>
              <span className="flex h-6 items-center gap-2 rounded-md bg-foreground/5 px-3 text-xs text-muted-foreground">
                <SearchIcon className="size-3" /> {address}
              </span>
            </div>
            {children}
          </div>
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-background to-transparent" />
      </div>
    </section>
  );
}
