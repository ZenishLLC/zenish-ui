"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { NumberTicker } from "@/components/ui/number-ticker";

export default function NumberTickerDemo() {
  const [seats, setSeats] = useState(8);
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="text-center">
        <NumberTicker className="text-4xl font-medium tracking-tight" value={seats * 14.5} format={{ style: "currency", currency: "USD" }} />
        <p className="mt-1 text-[13px] text-muted-foreground">a month for {seats} seats</p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="icon" aria-label="Remove a seat" disabled={seats < 2} onClick={() => setSeats(seats - 1)}>
          <MinusIcon />
        </Button>
        <Button variant="outline" size="icon" aria-label="Add a seat" onClick={() => setSeats(seats + 1)}>
          <PlusIcon />
        </Button>
      </div>
    </div>
  );
}
