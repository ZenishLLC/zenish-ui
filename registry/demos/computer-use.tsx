"use client";
import { MountainIcon } from "lucide-react";
import { ComputerUse } from "@/components/ai/computer-use";
export default function ComputerUseDemo() {
  return (
    <ComputerUse location="trails.example.org" action="Checking campsite availability" pointer={{ x: 0.62, y: 0.62 }}>
      <div className="grid h-44 place-content-center gap-3 text-center">
        <MountainIcon className="mx-auto size-7" />
        <strong className="font-medium">Valley loop campground</strong>
        <span className="rounded-lg bg-primary px-4 py-2 text-xs text-primary-foreground">Check dates</span>
      </div>
    </ComputerUse>
  );
}
