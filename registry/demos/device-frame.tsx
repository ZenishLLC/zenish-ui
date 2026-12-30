"use client";

import { DeviceFrame } from "@/components/ui/device-frame";

const tide = "M0 34c20 0 30-24 50-24s30 40 50 40 30-40 50-40 30 24 50 24";

export default function DeviceFrameDemo() {
  return (
    <div className="grid w-full max-w-md grid-cols-[minmax(0,1fr)_7rem] items-end gap-4">
      <DeviceFrame address="tides.example">
        <div className="flex h-52 flex-col p-5">
          <p className="text-[13px] text-muted-foreground">Next high tide</p>
          <p className="mt-0.5 text-3xl font-medium tracking-[-0.02em] tabular-nums">14:20</p>
          <svg viewBox="0 0 200 60" preserveAspectRatio="none" className="mt-auto h-20 w-full" fill="none" aria-hidden>
            <path d={`${tide}v26H0z`} className="fill-chart-1/12" />
            <path d={tide} className="stroke-chart-1" strokeWidth="1.75" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </DeviceFrame>
      <DeviceFrame device="phone" className="w-28 rounded-[1.5rem] p-1 [&>div]:rounded-[1.25rem]">
        <div className="flex h-full flex-col px-3 pt-11 pb-4">
          <p className="text-[11px] text-muted-foreground">Right now</p>
          <p className="text-xl font-medium tracking-[-0.02em] tabular-nums">2.8 m</p>
          <p className="mt-auto text-[11px] text-muted-foreground">Rising until 14:20</p>
        </div>
      </DeviceFrame>
    </div>
  );
}
