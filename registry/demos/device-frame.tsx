"use client";

import { Badge } from "@/components/ui/badge";
import { DeviceFrame } from "@/components/ui/device-frame";
import { Stat } from "@/components/ui/stat";

export default function DeviceFrameDemo() {
  return (
    <div className="relative w-full max-w-md pe-10 pb-6">
      <DeviceFrame address="tides.example">
        <div className="grid h-52 grid-cols-2 gap-4 p-5">
          <Stat label="High tide" value="14:20" />
          <Stat label="Height" value="4.1 m" />
          <svg viewBox="0 0 200 60" className="col-span-2 w-full" aria-hidden>
            <path d="M0 40c25-34 50-34 75 0s50 34 75 0 40-30 50-20v40H0z" className="fill-chart-2/30" />
            <path d="M0 40c25-34 50-34 75 0s50 34 75 0 40-30 50-20" className="fill-none stroke-chart-2" strokeWidth="2" />
          </svg>
        </div>
      </DeviceFrame>
      <DeviceFrame device="phone" className="absolute end-0 bottom-0 w-28 rounded-[1.5rem] p-1 [&>div]:rounded-[1.25rem]">
        <div className="flex h-full flex-col items-center justify-center gap-1 pt-4 text-center">
          <Badge size="sm" tone="success" dot>Rising</Badge>
          <p className="text-lg font-medium tabular-nums">2.8 m</p>
        </div>
      </DeviceFrame>
    </div>
  );
}
