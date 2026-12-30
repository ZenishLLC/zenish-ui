"use client";

import { ShaderGradient } from "@/components/ui/shader-gradient";

export default function ShaderGradientDemo() {
  return (
    <div className="relative flex h-72 w-full max-w-sm items-end overflow-hidden rounded-2xl border border-border shadow-md">
      <ShaderGradient colors={["color-mix(in oklab, var(--chart-2) 24%, white)", "color-mix(in oklab, var(--chart-1) 52%, white)", "color-mix(in oklab, var(--chart-3) 26%, white)", "color-mix(in oklab, var(--chart-2) 62%, white)"]} />
      <div className="relative w-full p-5 text-black">
        <p className="text-2xl font-medium tracking-[-0.02em]">Tide tables</p>
        <p className="mt-0.5 text-[13px]">Twelve pieces for piano and water</p>
      </div>
    </div>
  );
}
