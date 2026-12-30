"use client";
import { Avatar } from "@/components/ui/avatar";
import { List, ListItem } from "@/components/ui/list-item";
import { Stat } from "@/components/ui/stat";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export type CustomerProfileProps = Omit<ComponentProps<"section">, "heading" | "contact" | "email" | "orders"> & {
  heading?: string;
  contact?: string;
  email?: string;
  orders?: [string, number, string][];
};
export function CustomerProfile({
  heading = "Atlas Editions",
  contact = "Mio Reed",
  email = "mio@example.com",
  orders = [
    ["Estuary · 500 copies", 1420, "/orders/42"],
    ["Atlas · 200 copies", 860, "/orders/39"],
  ],
  className,
  ...rest
}: CustomerProfileProps) {
  return (
    <section
      data-slot="customer-profile"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <div className="flex items-center gap-5">
        <Avatar size="lg" name={heading} />
        <div>
          <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
          <p className="mt-2 text-muted-foreground">
            {contact} ·{" "}
            <a className="text-brand" href={"mailto:" + email}>
              {email}
            </a>
          </p>
        </div>
      </div>
      <div className="my-8 grid grid-cols-2 gap-5 border-y py-6">
        <Stat label="Orders" value={orders.length} />
        <Stat
          label="Total spend"
          value={orders
            .reduce((sum, [, price]) => sum + price, 0)
            .toLocaleString("en-US", { style: "currency", currency: "USD" })}
        />
      </div>
      <List>
        {orders.map(([title, price, url]) => (
          <ListItem key={url} render={<a href={url} />} title={title} trailing={"$" + price} />
        ))}
      </List>
    </section>
  );
}
