"use client";

import { DotField } from "@/components/ui/dot-field";

export default function DotFieldDemo() {
  return (
    <div className="relative grid h-72 w-full max-w-md place-items-center overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <DotField />
      <p className="relative rounded-full border border-border bg-card px-4 py-1.5 text-[13px] font-medium shadow-sm">Drop a file or start drawing</p>
    </div>
  );
}
