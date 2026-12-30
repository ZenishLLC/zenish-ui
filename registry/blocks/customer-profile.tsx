"use client";

import { type ComponentProps, type ReactNode, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Stat, StatGroup } from "@/components/ui/stat";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export type CustomerOrder = { id: string; title: string; date: string; status: "Paid" | "Open" | "Shipped"; total: number; href: string };
export type CustomerNote = { id: string; author: string; date: string; text: string };
export type CustomerPerson = { name: string; role: string; email: string };

export type CustomerProfileProps = Omit<ComponentProps<"section">, "children"> & {
  heading?: string;
  /** One line under the name: what kind of customer, since when. */
  detail?: string;
  figures?: { label: string; value: string; change?: number; comparison?: string }[];
  orders?: CustomerOrder[];
  facts?: { label: string; value: ReactNode }[];
  people?: CustomerPerson[];
  notes?: CustomerNote[];
  newOrderHref?: string;
  /** Adds the note field. The note shows up once this resolves. */
  onNote?: (text: string) => void | Promise<void>;
};

const money = (value: number) => value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const tone = { Paid: "success", Shipped: "brand", Open: "warning" } as const;

const roasters: CustomerOrder[] = [
  { id: "8421", title: "Ethiopia, 40 bags", date: "May 9", status: "Shipped", total: 4680, href: "#8421" },
  { id: "8390", title: "Espresso blend, 65 bags", date: "April 24", status: "Paid", total: 7150, href: "#8390" },
  { id: "8312", title: "Coffee pouches, 5,000", date: "April 10", status: "Paid", total: 3420, href: "#8312" },
  { id: "8244", title: "Colombia, 30 bags", date: "March 26", status: "Paid", total: 3890, href: "#8244" },
  { id: "8188", title: "Espresso blend, 60 bags", date: "March 8", status: "Paid", total: 6600, href: "#8188" },
  { id: "8119", title: "Decaf, 25 bags", date: "February 19", status: "Paid", total: 2950, href: "#8119" },
];

export function CustomerProfile({
  heading = "Pacific Roasters",
  detail = "Wholesale customer since 2023",
  figures = [
    { label: "Spent this year", value: "$28,690", change: 0.14, comparison: "on last year" },
    { label: "Usual order", value: "$4,782" },
    { label: "Pays within", value: "18 days" },
  ],
  orders = roasters,
  facts = [
    { label: "Terms", value: "30 days, up to $25,000" },
    { label: "Delivers to", value: "2140 Quillstone Street, Tacoma, WA 98402" },
    { label: "Phone", value: "(253) 555-0148" },
  ],
  people = [
    { name: "Elena Vasquez", role: "Head of roasting", email: "elena@pacificroasters.example" },
    { name: "Graham Ellis", role: "Pays the invoices", email: "graham@pacificroasters.example" },
    { name: "Tessa Cho", role: "Runs the warehouse", email: "tessa@pacificroasters.example" },
  ],
  notes: firstNotes = [
    { id: "n1", author: "Devon Brooks", date: "May 10", text: "Wants lot numbers on two sides of every pallet, for the new warehouse." },
    { id: "n2", author: "Hannah Cho", date: "April 28", text: "Kept the wholesale price until the end of the year." },
  ],
  newOrderHref = "#new-order",
  onNote,
  className,
  ...props
}: CustomerProfileProps) {
  const [notes, setNotes] = useState(firstNotes);
  const [draft, setDraft] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "failed">("idle");

  async function addNote() {
    const text = draft.trim();
    if (!text) return;
    setState("saving");
    try {
      await onNote?.(text);
      setNotes((current) => [{ id: `new-${current.length}`, author: "You", date: "Just now", text }, ...current]);
      setDraft("");
      setState("idle");
    } catch {
      setState("failed");
    }
  }

  return (
    <section data-slot="customer-profile" className={cn("mx-auto w-full max-w-6xl px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10", className)} {...props}>
      <header className="flex flex-wrap items-center gap-x-4 gap-y-5">
        <Avatar size="xl" shape="square" name={heading} />
        <div className="me-auto min-w-0">
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-0.5 text-muted-foreground">{detail}</p>
        </div>
        <div className="flex gap-2">
          {people[0] ? <ButtonLink variant="outline" href={`mailto:${people[0].email}`}>Write to {people[0].name.split(" ")[0]}</ButtonLink> : null}
          <ButtonLink href={newOrderHref}>New order</ButtonLink>
        </div>
      </header>

      <StatGroup className="mt-8">
        {figures.map((figure) => <Stat key={figure.label} {...figure} />)}
      </StatGroup>

      <div className="mt-10 grid items-start gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="grid gap-10">
          <section>
            <h2 className="mb-3 text-base font-medium">Orders</h2>
            <Card className="overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead className="max-sm:hidden">Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead numeric>Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <a href={order.href} className="font-medium underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-ring">{order.title}</a>
                        <span className="block text-[13px] text-muted-foreground sm:hidden">{order.date}</span>
                      </TableCell>
                      <TableCell className="text-muted-foreground max-sm:hidden">{order.date}</TableCell>
                      <TableCell>
                        <Badge tone={tone[order.status]} dot>{order.status}</Badge>
                      </TableCell>
                      <TableCell numeric>{money(order.total)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </section>

          <section>
            <h2 className="mb-3 text-base font-medium">Notes</h2>
            {onNote ? (
              <form
                method="post"
                className="mb-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  void addNote();
                }}
              >
                <Textarea aria-label="New note" rows={2} placeholder="What should the team remember?" value={draft} onChange={(event) => setDraft(event.target.value)} />
                <div className="mt-2 flex items-center justify-end gap-3">
                  {state === "failed" ? <p role="alert" className="text-[13px] text-destructive">The note was not saved. Try again.</p> : null}
                  <Button type="submit" variant="outline" loading={state === "saving"} disabled={!draft.trim()}>
                    Add note
                  </Button>
                </div>
              </form>
            ) : null}
            <ul>
              {notes.map((note) => (
                <li key={note.id} className="border-t border-border py-4 first:border-0">
                  <p className="text-pretty">{note.text}</p>
                  <p className="mt-1 text-[13px] text-muted-foreground">
                    {note.author}, {note.date}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="grid gap-10">
          <section>
            <h2 className="mb-1 text-base font-medium">Details</h2>
            <dl>
              {facts.map((fact) => (
                <div key={fact.label} className="border-b border-border py-3">
                  <dt className="text-[13px] text-muted-foreground">{fact.label}</dt>
                  <dd className="mt-0.5 text-pretty">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section>
            <h2 className="mb-1 text-base font-medium">People</h2>
            <ul>
              {people.map((person) => (
                <li key={person.email} className="flex items-center gap-3 border-b border-border py-3">
                  <Avatar name={person.name} />
                  <p className="min-w-0">
                    <a href={`mailto:${person.email}`} className="block truncate underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-ring">{person.name}</a>
                    <span className="block truncate text-[13px] text-muted-foreground">{person.role}</span>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </section>
  );
}
