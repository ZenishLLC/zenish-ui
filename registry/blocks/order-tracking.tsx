"use client";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { Stepper } from "@/components/ui/stepper";
import { cn } from "@/lib/utils";
import { TruckIcon } from "lucide-react";
import { type ComponentProps } from "react";

export type OrderTrackingProps = Omit<ComponentProps<"section">, "heading" | "tracking" | "steps" | "active"> & {
  heading?: string;
  tracking?: string;
  steps?: [string, string][];
  active?: number;
};
export function OrderTracking({
  heading = "Order #1042",
  tracking = "EP-842-124",
  steps = [
    ["Order received", "May 12 · East Pier"],
    ["Packed", "May 13 · East Pier"],
    ["In transit", "May 14 · Salem depot"],
    ["Delivery", "Expected May 15"],
  ],
  active = 2,
  className,
  ...rest
}: OrderTrackingProps) {
  return (
    <section
      data-slot="order-tracking"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-lg",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <div className="my-7 flex items-center gap-2">
        <TruckIcon />
        <code>{tracking}</code>
        <CopyButton value={tracking} aria-label="Copy tracking number" />
      </div>
      <Card className="p-7">
        <Stepper
          orientation="vertical"
          current={active}
          steps={steps.map(([title, description]) => ({ title, description }))}
        />
      </Card>
    </section>
  );
}
