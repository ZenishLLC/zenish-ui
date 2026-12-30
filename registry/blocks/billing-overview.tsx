"use client";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { List, ListItem } from "@/components/ui/list-item";
import { Progress } from "@/components/ui/progress";
import { Stat } from "@/components/ui/stat";
import { cn } from "@/lib/utils";
import { ArrowUpRightIcon, ReceiptIcon } from "lucide-react";
import { type ComponentProps } from "react";

export type BillingOverviewProps = Omit<
  ComponentProps<"section">,
  "heading" | "plan" | "renewal" | "seats" | "limit" | "href" | "invoices"
> & {
  heading?: string;
  plan?: string;
  renewal?: string;
  seats?: number;
  limit?: number;
  href?: string;
  invoices?: [string, string, string][];
};
export function BillingOverview({
  heading = "Billing",
  plan = "Studio",
  renewal = "$36 on June 1",
  seats = 3,
  limit = 5,
  href = "/billing/plans",
  invoices = [
    ["May 1", "$36", "/invoices/may"],
    ["April 1", "$36", "/invoices/april"],
  ],
  className,
  ...rest
}: BillingOverviewProps) {
  return (
    <section
      data-slot="billing-overview"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <Card className="my-7 grid gap-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Stat label={plan + " · next payment"} value={renewal} />
          <a href={href} className={buttonVariants()}>
            Manage plan
          </a>
        </div>
        <Progress label="Editors" value={limit ? (seats / limit) * 100 : 0} valueLabel={seats + " of " + limit} />
      </Card>
      <h3 className="mb-3 font-medium">Invoices</h3>
      <List>
        {invoices.map(([date, total, url]) => (
          <ListItem
            key={url}
            render={<a href={url} />}
            title={date}
            media={<ReceiptIcon />}
            trailing={
              <>
                {total}
                <ArrowUpRightIcon className="size-4" />
              </>
            }
          />
        ))}
      </List>
    </section>
  );
}
