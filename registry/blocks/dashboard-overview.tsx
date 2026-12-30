"use client";

import { BoxIcon, DownloadIcon, HomeIcon, LineChartIcon, MegaphoneIcon, SettingsIcon, ShoppingBagIcon, UsersIcon } from "lucide-react";
import { useState } from "react";
import { AreaChart } from "@/components/charts/area-chart";
import { BarList, type BarListItem } from "@/components/charts/bar-list";
import { Sparkline } from "@/components/charts/sparkline";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable, type Column } from "@/components/ui/data-table";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarInset, SidebarItem, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Stat } from "@/components/ui/stat";

export type OverviewStat = { label: string; value: string; change: number; lowerIsBetter?: boolean; trend: number[] };
export type OverviewOrder = { id: string; customer: string; item: string; status: "Paid" | "Packed" | "Refunded"; total: number };
export type DashboardOverviewProps = {
  workspace?: string;
  stats?: OverviewStat[];
  /** One series of points per period. */
  revenue?: Record<string, { label: string; online: number; store: number }[]>;
  products?: BarListItem[];
  orders?: OverviewOrder[];
  onExport?: () => void;
};

const wave = (count: number, base: number, swing: number, lift: number) => Array.from({ length: count }, (_, i) => Math.round(base + lift * i + swing * Math.sin(i * 1.3) + swing * 0.5 * Math.cos(i * 2.7)));
const points = (labels: string[], base: number, swing: number, lift: number) => {
  const online = wave(labels.length, base, swing, lift);
  const store = wave(labels.length, base * 0.55, swing * 0.6, lift * 0.35);
  return labels.map((label, i) => ({ label, online: online[i]!, store: store[i]! }));
};
const defaultRevenue = {
  Week: points(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], 1450, 260, 90),
  Month: points(["Feb 1", "Feb 5", "Feb 9", "Feb 13", "Feb 17", "Feb 21", "Feb 25"], 5200, 700, 380),
  Year: points(["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb"], 21000, 2600, 1450),
};
const defaultStats: OverviewStat[] = [
  { label: "Revenue", value: "$48,210", change: 0.124, trend: wave(12, 30, 4, 2) },
  { label: "Orders", value: "1,284", change: 0.081, trend: wave(12, 22, 5, 1.2) },
  { label: "Average order", value: "$37.55", change: 0.039, trend: wave(12, 34, 3, 0.4) },
  { label: "Return rate", value: "2.1%", change: -0.14, lowerIsBetter: true, trend: wave(12, 40, 4, -1.6) },
];
const defaultProducts: BarListItem[] = [
  { key: "kettle", label: "Stovetop kettle", value: 9840 },
  { key: "board", label: "Oak cutting board", value: 7420 },
  { key: "linen", label: "Linen apron", value: 5180 },
  { key: "jar", label: "Pantry jars, set of 4", value: 4360 },
  { key: "knife", label: "Paring knife", value: 2910 },
];
const defaultOrders: OverviewOrder[] = [
  { id: "4821", customer: "Ada Okafor", item: "Stovetop kettle", status: "Paid", total: 84 },
  { id: "4820", customer: "Tomás Vega", item: "Oak cutting board", status: "Packed", total: 62 },
  { id: "4819", customer: "Priya Raman", item: "Linen apron", status: "Paid", total: 48 },
  { id: "4818", customer: "Lee Chen", item: "Pantry jars, set of 4", status: "Refunded", total: 36 },
  { id: "4817", customer: "Jonas Weber", item: "Paring knife", status: "Packed", total: 29 },
];
const tones = { Paid: "success", Packed: "brand", Refunded: "neutral" } as const;
const money = (value: number) => value.toLocaleString("en-US", { style: "currency", currency: "USD" });
const columns: Column<OverviewOrder>[] = [
  { id: "customer", header: "Customer", sort: (row) => row.customer, cell: (row) => <span className="flex items-center gap-2.5 font-medium"><Avatar name={row.customer} size="sm" /> {row.customer}</span> },
  { id: "item", header: "Item", sort: (row) => row.item, cell: (row) => <span className="text-muted-foreground">{row.item}</span> },
  { id: "status", header: "Status", sort: (row) => row.status, cell: (row) => <Badge tone={tones[row.status]} dot>{row.status}</Badge> },
  { id: "total", header: "Total", numeric: true, sort: (row) => row.total, cell: (row) => money(row.total) },
];

export function DashboardOverview({ workspace = "Marlow Kitchen", stats = defaultStats, revenue = defaultRevenue, products = defaultProducts, orders = defaultOrders, onExport }: DashboardOverviewProps) {
  const periods = Object.keys(revenue);
  const [period, setPeriod] = useState(periods[1] ?? periods[0]!);
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2.5 px-1.5 py-1">
            <Avatar name={workspace} size="sm" shape="square" />
            <span className="truncate text-[13px] font-medium">{workspace}</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarItem icon={<HomeIcon />} href="#" active>Overview</SidebarItem>
            <SidebarItem icon={<ShoppingBagIcon />} href="#" trailing="18">Orders</SidebarItem>
            <SidebarItem icon={<BoxIcon />} href="#">Products</SidebarItem>
            <SidebarItem icon={<UsersIcon />} href="#">Customers</SidebarItem>
          </SidebarGroup>
          <SidebarGroup label="Grow">
            <SidebarItem icon={<LineChartIcon />} href="#">Reports</SidebarItem>
            <SidebarItem icon={<MegaphoneIcon />} href="#">Campaigns</SidebarItem>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarItem icon={<SettingsIcon />} href="#">Settings</SidebarItem>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex min-h-14 items-center gap-2 border-b border-border bg-background/85 px-3 backdrop-blur-lg sm:px-5">
          <SidebarTrigger />
          <h1 className="text-sm font-medium">Overview</h1>
          <Button variant="outline" size="sm" className="ms-auto" onClick={onExport}>
            <DownloadIcon /> Export
          </Button>
        </header>
        <div className="mx-auto grid w-full max-w-6xl gap-4 p-4 sm:p-5 lg:grid-cols-3">
          <div className="grid grid-cols-2 gap-4 lg:col-span-3 lg:grid-cols-4">
            {stats.map((stat) => (
              <Card key={stat.label} className="p-4">
                <Stat label={stat.label} value={stat.value} change={stat.change} lowerIsBetter={stat.lowerIsBetter} chart={<Sparkline data={stat.trend} variant="line" height={32} label={`${stat.label} trend`} />} />
              </Card>
            ))}
          </div>
          <Card className="min-w-0 lg:col-span-2">
            <CardHeader>
              <CardTitle>Revenue</CardTitle>
              <CardDescription>Online and in store</CardDescription>
              <CardAction>
                <SegmentedControl size="sm" aria-label="Period" value={period} onValueChange={setPeriod} options={periods.map((value) => ({ value, label: value }))} />
              </CardAction>
            </CardHeader>
            <CardContent>
              <AreaChart key={period} label="Revenue" data={revenue[period] ?? []} index="label" series={[{ key: "online", label: "Online" }, { key: "store", label: "In store" }]} format="currency" height={268} />
            </CardContent>
          </Card>
          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>Top products</CardTitle>
              <CardDescription>By revenue this month</CardDescription>
            </CardHeader>
            <CardContent>
              <BarList label="Top products" data={products} format="currency" />
            </CardContent>
          </Card>
          <section className="min-w-0 lg:col-span-3" aria-labelledby="recent-orders">
            <h2 id="recent-orders" className="mb-2.5 text-sm font-medium">Recent orders</h2>
            <DataTable rows={orders} columns={columns} getId={(row) => row.id} />
          </section>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
