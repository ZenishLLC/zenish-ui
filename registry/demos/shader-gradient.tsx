"use client";

import { ShaderGradient } from "@/components/ui/shader-gradient";

export default function ShaderGradientDemo() {
  return (
    <div className="relative flex h-72 w-full max-w-sm items-end overflow-hidden rounded-3xl border border-border shadow-md">
      <ShaderGradient />
      <div className="relative m-3 w-full rounded-2xl border border-border bg-card p-4">
        <p className="font-medium">Tide tables, volume 4</p>
        <p className="text-[13px] text-muted-foreground">Twelve pieces for piano and water</p>
      </div>
    </div>
  );
}
