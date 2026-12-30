"use client";

import { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";

export default function ProgressDemo() {
  const [value, setValue] = useState(38);
  useEffect(() => {
    const timer = setInterval(() => setValue((v) => (v >= 100 ? 12 : Math.min(100, v + 9))), 1200);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="flex w-full max-w-72 flex-col gap-6">
      <Progress label="Uploading photos" value={value} />
      <Progress label="Storage" value={82} valueLabel="8.2 of 10 GB" tone="warning" />
      <Progress aria-label="Connecting" value={null} size="sm" tone="ink" />
    </div>
  );
}
