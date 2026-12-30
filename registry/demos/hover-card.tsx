"use client";

import { Avatar } from "@/components/ui/avatar";
import { HoverCard } from "@/components/ui/hover-card";

export default function HoverCardDemo() {
  return (
    <p className="max-w-72 text-sm">
      Reviewed by{" "}
      <HoverCard trigger={<a href="#mara" className="font-medium text-brand underline-offset-4 hover:underline">Mara Lindholm</a>}>
        <div className="flex gap-3">
          <Avatar name="Mara Lindholm" size="lg" status="online" />
          <div>
            <p className="font-medium">Mara Lindholm</p>
            <p className="text-[13px] text-muted-foreground">Staff engineer, Payments</p>
            <p className="mt-2 text-[13px]">Owns the ledger service and the refund flow.</p>
          </div>
        </div>
      </HoverCard>{" "}
      two hours ago.
    </p>
  );
}
