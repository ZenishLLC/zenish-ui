"use client";

import { useState } from "react";
import { TimeField } from "@/components/ui/time-field";

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

export default function TimeFieldDemo() {
  const [from, setFrom] = useState("09:30");
  const [to, setTo] = useState("17:00");
  const length = (minutes(to) - minutes(from) + 1440) % 1440;
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-[13px] font-medium">Support hours</p>
      <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
        <TimeField aria-label="Opens" value={from} onValueChange={setFrom} />
        to
        <TimeField aria-label="Closes" value={to} onValueChange={setTo} />
      </div>
      <p className="text-xs text-muted-foreground tabular-nums">
        Open {Math.floor(length / 60)} h {length % 60} min a day
      </p>
    </div>
  );
}
