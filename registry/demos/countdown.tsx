"use client";

import { useEffect, useState } from "react";
import { Countdown } from "@/components/ui/countdown";

export default function CountdownDemo() {
  const [end, setEnd] = useState<Date>();
  useEffect(() => setEnd(new Date(Date.now() + 3 * 86_400_000 + 7_384_000)), []);
  return (
    <div className="flex h-28 flex-col items-center gap-3">
      <p className="font-medium">Early tickets end in</p>
      {end ? <Countdown to={end} endLabel="Early tickets have ended" /> : null}
    </div>
  );
}
