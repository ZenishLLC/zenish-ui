"use client";

import { Building2Icon, MailIcon, MapPinIcon, PhoneIcon, PlusIcon, ReceiptIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Stat } from "@/components/ui/stat";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tab, Tabs, TabsList, TabsPanel } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Timeline } from "@/components/ui/timeline";
import { cn } from "@/lib/utils";

export type CustomerOrder = { id: string; title: string; date: string; status: "Paid" | "Processing" | "Shipped"; total: number; href: string };
export type CustomerProfileProps = Omit<ComponentProps<"section">, "heading" | "contact" | "email" | "orders"> & {
  heading?: string;
  contact?: string;
  email?: string;
  orders?: (CustomerOrder | [string, number, string])[];
};

const defaultOrders: CustomerOrder[] = [
  { id: "ORD-8421", title: "Single-origin Ethiopia · 40 bags", date: "May 9, 2027", status: "Shipped", total: 4680, href: "#ord-8421" },
  { id: "ORD-8390", title: "Espresso blend wholesale · 65 bags", date: "Apr 24, 2027", status: "Paid", total: 7150, href: "#ord-8390" },
  { id: "ORD-8312", title: "Compostable 12oz valve pouches · 5,000", date: "Apr 10, 2027", status: "Paid", total: 3420, href: "#ord-8312" },
  { id: "ORD-8244", title: "Colombia Huila micro-lot · 30 bags", date: "Mar 26, 2027", status: "Paid", total: 3890, href: "#ord-8244" },
  { id: "ORD-8188", title: "Espresso blend wholesale · 60 bags", date: "Mar 8, 2027", status: "Paid", total: 6600, href: "#ord-8188" },
  { id: "ORD-8119", title: "Decaf mountain water · 25 bags", date: "Feb 19, 2027", status: "Paid", total: 2950, href: "#ord-8119" },
];

const contacts = [
  { name: "Elena Vasquez", role: "Head of Roasting", email: "elena@pacificroasters.example", primary: true },
  { name: "Graham Ellis", role: "Accounts Payable", email: "ap@pacificroasters.example" },
  { name: "Tessa Cho", role: "Warehouse Lead", email: "receiving@pacificroasters.example" },
];

const initialNotes = [
  { id: "n1", author: "Devon Brooks", date: "May 10", text: "Requested pallet wrap with lot numbers on two sides for the new Tacoma warehouse." },
  { id: "n2", author: "Hannah Cho", date: "Apr 28", text: "Renewed Net 30 wholesale pricing tier through December 2027." },
];

const statusTone = { Paid: "success", Shipped: "brand", Processing: "warning" } as const;
const money = (v: number) => v.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function CustomerProfile({
  heading = "Pacific Roasters Collective",
  contact = "Elena Vasquez",
  email = "elena@pacificroasters.example",
  orders: provided = defaultOrders,
  className,
  ...rest
}: CustomerProfileProps) {
  const orderList: CustomerOrder[] = provided.map((item, idx) =>
    Array.isArray(item)
      ? { id: `ORD-${8400 - idx}`, title: item[0], date: "Recent", status: "Paid", total: item[1], href: item[2] }
      : item,
  );

  const [notes, setNotes] = useState(initialNotes);
  const [draftNote, setDraftNote] = useState("");
  const [notice, setNotice] = useState("");

  const lifetime = orderList.reduce((sum, o) => sum + o.total, 0);
  const avg = orderList.length ? Math.round(lifetime / orderList.length) : 0;

  function addNote() {
    if (!draftNote.trim()) return;
    setNotes((prev) => [{ id: `n-${Date.now()}`, author: "You", date: "Just now", text: draftNote.trim() }, ...prev]);
    setDraftNote("");
    setNotice("Account note saved.");
  }

  return (
    <section
      data-slot="customer-profile"
      className={cn("mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <p role="status" className="sr-only">{notice}</p>

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <Avatar size="xl" shape="square" name={heading} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
              <Badge tone="brand">Wholesale</Badge>
              <Badge tone="success" dot>Active</Badge>
            </div>
            <p className="mt-1 text-muted-foreground">
              {contact} ·{" "}
              <a className="text-brand hover:underline" href={`mailto:${email}`}>{email}</a>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setNotice(`Opened email draft to ${email}.`)}>
            <MailIcon /> Email
          </Button>
          <Button size="sm" onClick={() => setNotice(`Started new order for ${heading}.`)}>
            <PlusIcon /> New order
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-4"><Stat label="Lifetime spend" value={money(lifetime)} change={0.14} /></Card>
        <Card className="p-4"><Stat label="Orders" value={String(orderList.length)} /></Card>
        <Card className="p-4"><Stat label="Average order" value={money(avg)} /></Card>
        <Card className="p-4"><Stat label="On-time payment" value="100%" /></Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-[20rem_minmax(0,1fr)]">
        {/* Left account details */}
        <aside className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Account details</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-[13px]">
              <div className="flex items-start gap-2.5">
                <Building2Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                <div>
                  <p className="font-medium">Terms · Net 30</p>
                  <p className="text-xs text-muted-foreground">Credit limit $25,000 · Tax ID ends 2114</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPinIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                <div>
                  <p className="font-medium">Tacoma Roastery</p>
                  <p className="text-xs text-muted-foreground">2140 Quillstone Street, Tacoma, WA 98402</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <PhoneIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                <p className="text-muted-foreground tabular-nums">+1 (253) 555-0148</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Stakeholders</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {contacts.map((person) => (
                <div key={person.email} className="flex items-center gap-2.5">
                  <Avatar name={person.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium">{person.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{person.role}</p>
                  </div>
                  {person.primary ? <Badge size="sm" tone="outline">Primary</Badge> : null}
                </div>
              ))}
            </CardContent>
          </Card>
        </aside>

        {/* Right orders, notes & timeline */}
        <Card className="min-w-0 overflow-hidden">
          <Tabs defaultValue="orders" className="gap-0">
            <div className="border-b border-border px-4 pt-2">
              <TabsList variant="underline" aria-label="Customer sections">
                <Tab value="orders">Orders <Badge size="sm">{orderList.length}</Badge></Tab>
                <Tab value="notes">Notes <Badge size="sm">{notes.length}</Badge></Tab>
                <Tab value="activity">Activity</Tab>
              </TabsList>
            </div>

            <TabsPanel value="orders">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead className="hidden sm:table-cell">Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead numeric>Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orderList.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <a href={order.href} className="flex items-center gap-2 hover:underline">
                          <ReceiptIcon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                          <span className="min-w-0">
                            <span className="block truncate font-medium">{order.title}</span>
                            <span className="block text-xs text-muted-foreground tabular-nums">{order.id}<span className="sm:hidden"> · {order.date}</span></span>
                          </span>
                        </a>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground tabular-nums sm:table-cell">{order.date}</TableCell>
                      <TableCell>
                        <Badge tone={statusTone[order.status]} dot>{order.status}</Badge>
                      </TableCell>
                      <TableCell numeric className="font-medium">{money(order.total)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsPanel>

            <TabsPanel value="notes" className="flex flex-col gap-4 p-4 sm:p-5">
              <form
                method="post"
                className="flex flex-col gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  addNote();
                }}
              >
                <Textarea
                  aria-label="Add internal note"
                  rows={2}
                  placeholder="Log a call summary or fulfillment preference..."
                  value={draftNote}
                  onChange={(event) => setDraftNote(event.target.value)}
                />
                <div className="flex justify-end">
                  <Button type="submit" size="sm" disabled={!draftNote.trim()}>Save note</Button>
                </div>
              </form>
              <div className="flex flex-col gap-2.5">
                {notes.map((n) => (
                  <div key={n.id} className="rounded-xl border border-border bg-tray/50 p-3.5">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">{n.author}</span>
                      <span>{n.date}</span>
                    </div>
                    <p className="mt-1.5 text-[13px]/5.5">{n.text}</p>
                  </div>
                ))}
              </div>
            </TabsPanel>

            <TabsPanel value="activity" className="p-4 sm:p-5">
              <Timeline
                events={[
                  { id: "a1", time: "May 9", tone: "brand", title: <span className="font-medium">Order ORD-8421 shipped via Pacific Freight</span>, content: <p className="text-xs text-muted-foreground">2 pallets · Expected delivery May 12</p> },
                  { id: "a2", time: "Apr 28", tone: "success", title: <span className="font-medium">Invoice #8390 paid in full ($7,150)</span>, content: <p className="text-xs text-muted-foreground">ACH transfer settled 12 days ahead of Net 30 due date</p> },
                  { id: "a3", time: "Apr 14", title: <span className="font-medium">Quarterly cupping check-in with Elena Vasquez</span>, content: <p className="text-xs text-muted-foreground">Confirmed Q3 micro-lot allocation for July</p> },
                ]}
              />
            </TabsPanel>
          </Tabs>
        </Card>
      </div>
    </section>
  );
}
