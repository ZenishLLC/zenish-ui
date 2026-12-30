"use client";

import { useState } from "react";
import { AutoHeight } from "@/components/ui/auto-height";
import { Card } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";

const plans = { Card: ["Charged on the 1st", "Change it any time"], Invoice: ["Sent on the 1st", "Due in 30 days", "Add a purchase order number", "Copy your accountant"], Credit: ["Uses your $240 balance first"] };
type Plan = keyof typeof plans;

export default function AutoHeightDemo() {
  const [plan, setPlan] = useState<Plan>("Invoice");
  return (
    <Card className="w-full max-w-72">
      <div className="p-3">
        <SegmentedControl aria-label="Pay with" fill value={plan} onValueChange={setPlan} options={(Object.keys(plans) as Plan[]).map((value) => ({ value, label: value }))} />
      </div>
      <AutoHeight>
        <ul className="flex flex-col gap-2 px-4 pb-4 text-[13px]">
          {plans[plan].map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </AutoHeight>
    </Card>
  );
}
