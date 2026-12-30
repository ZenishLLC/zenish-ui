"use client";

import { ShortcutRecorder } from "@/components/ui/shortcut-recorder";

const taken = "Meta,Shift,K";

export default function ShortcutRecorderDemo() {
  return (
    <div className="flex w-full max-w-80 flex-col gap-3">
      {[
        { name: "Quick capture", keys: ["Meta", "Shift", "N"] },
        { name: "Start timer", keys: [] },
      ].map((action) => (
        <div key={action.name} className="grid grid-cols-[7rem_minmax(0,1fr)] items-start gap-3">
          <span className="text-[13px] leading-9 font-medium">{action.name}</span>
          <ShortcutRecorder aria-label={action.name} defaultValue={action.keys} validate={(keys) => (keys.join() === taken ? "Search already uses this." : undefined)} />
        </div>
      ))}
    </div>
  );
}
