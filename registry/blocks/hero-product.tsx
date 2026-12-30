"use client";

import { ArrowRightIcon, BoxIcon, HomeIcon, LineChartIcon, ShoppingBagIcon, UsersIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { AreaChart } from "@/components/charts/area-chart";
import { Avatar } from "@/components/ui/avatar";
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
  { name: "Ada Okafor", item: "Stovetop kettle", price: "$118" },
  { name: "Lee Chen", item: "Pantry jars, set of 4", price: "$52" },
  { name: "Priya Raman", item: "Linen apron", price: "$64" },
  { name: "Jonas Weber", item: "Paring knife", price: "$45" },
  { name: "Mara Lind", item: "Oak serving board", price: "$78" },
];

function StoreScene() {
  const nav = [{ icon: <HomeIcon />, label: "Home" }, { icon: <ShoppingBagIcon />, label: "Orders" }, { icon: <BoxIcon />, label: "Stock" }, { icon: <UsersIcon />, label: "Customers" }, { icon: <LineChartIcon />, label: "Reports" }];
  return (
    <div className="grid bg-card md:grid-cols-[11rem_minmax(0,1fr)]">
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
      <div className="min-w-0">
        <div className="grid grid-cols-3 gap-4 px-4 pt-5 sm:px-7 sm:pt-7">
          <Stat label="Sales" value="$64.2K" change={0.182} />
          <Stat label="Orders" value="1,284" change={0.081} />
          <Stat label="Returns" value="2.1%" change={-0.14} lowerIsBetter />
        </div>
        <div className="grid gap-8 p-4 pt-6 sm:p-7 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-10">
          <AreaChart label="Sales by week" data={sales} index="week" series={[{ key: "online", label: "Online" }, { key: "store", label: "In store" }]} format="currency" height={236} />
          <div className="hidden flex-col text-[13px] lg:flex">
            <p className="pb-2.5 font-medium">New orders</p>
            {orders.map((order) => (
              <div key={order.name} className="flex flex-1 items-center justify-between gap-3 border-t border-border py-2">
                <span className="min-w-0">
                  <span className="block truncate">{order.item}</span>
                  <span className="block truncate text-muted-foreground">{order.name}</span>
                </span>
                <span className="tabular-nums">{order.price}</span>
              </div>
            ))}
          </div>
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
        <h1 className="text-4xl/[1.05] font-medium tracking-[-0.035em] text-balance sm:text-6xl/[1]">{title}</h1>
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
      <div className="relative mx-auto mt-14 max-w-6xl px-2 sm:px-4">
        <div className="rounded-t-[1.375rem] bg-foreground/5 p-1.5 pb-0">
          <div className="overflow-hidden rounded-t-2xl border border-b-0 border-border bg-card shadow-lg">
            <div aria-hidden className="grid h-10 grid-cols-[1fr_auto_1fr] items-center border-b border-border px-4">
              <span className="flex gap-1.5">
                {[0, 1, 2].map((dot) => (
                  <span key={dot} className="size-2 rounded-full bg-foreground/14" />
                ))}
              </span>
              <span className="text-xs text-muted-foreground">{address}</span>
            </div>
            {children}
          </div>
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-background to-transparent" />
      </div>
    </section>
  );
}
