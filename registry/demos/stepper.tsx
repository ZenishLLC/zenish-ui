"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";

const steps = [{ title: "Address" }, { title: "Delivery" }, { title: "Payment" }, { title: "Review" }];

export default function StepperDemo() {
  const [current, setCurrent] = useState(2);
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-7">
      <Stepper steps={steps} current={current} />
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={current === 0} onClick={() => setCurrent(current - 1)}>
          Back
        </Button>
        <Button size="sm" disabled={current === steps.length} onClick={() => setCurrent(current + 1)}>
          {current >= steps.length - 1 ? "Place order" : "Continue"}
        </Button>
      </div>
    </div>
  );
}
