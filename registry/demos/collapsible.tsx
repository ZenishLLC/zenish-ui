"use client";

import { Collapsible } from "@/components/ui/collapsible";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function CollapsibleDemo() {
  return (
    <div className="w-full max-w-80 rounded-2xl border border-border bg-card p-2 shadow-sm">
      <Collapsible title="Delivery notes" trailing="2 fields" defaultOpen>
        <div className="flex flex-col gap-3">
          <Field label="Door code">
            <Input defaultValue="4417" />
          </Field>
          <Field label="Leave with">
            <Input placeholder="Neighbor or front desk" />
          </Field>
        </div>
      </Collapsible>
      <Collapsible title="Gift message" trailing="Empty">
        <p className="text-[13px] text-muted-foreground">Add a note and we print it on a card.</p>
      </Collapsible>
    </div>
  );
}
