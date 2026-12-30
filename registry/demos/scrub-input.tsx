"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { ScrubInput } from "@/components/ui/scrub-input";

export default function ScrubInputDemo() {
  const [box, setBox] = useState({ w: 96, h: 64, r: 14, a: -6 });
  const bind = (key: keyof typeof box) => ({ value: box[key], onValueChange: (value: number | null) => setBox({ ...box, [key]: value ?? 0 }) });
  return (
    <Card className="w-full max-w-md flex-row overflow-hidden">
      <div className="grid h-56 flex-1 place-items-center overflow-hidden bg-foreground/4">
        <div className="bg-brand shadow-lg" style={{ width: box.w, height: box.h, borderRadius: box.r, rotate: `${box.a}deg` }} />
      </div>
      <div className="flex w-44 flex-col gap-3 border-s border-border p-3.5">
        <p className="text-xs font-medium">Shape</p>
        <div className="grid grid-cols-2 gap-1.5">
          <ScrubInput label="W" aria-label="Width" min={16} max={180} {...bind("w")} />
          <ScrubInput label="H" aria-label="Height" min={16} max={180} {...bind("h")} />
          <ScrubInput label="R" aria-label="Corner radius" min={0} max={90} {...bind("r")} />
          <ScrubInput label="A" aria-label="Angle" unit="°" min={-180} max={180} {...bind("a")} />
        </div>
        <p className="mt-auto text-xs text-pretty text-muted-foreground">Drag a letter sideways to change its value.</p>
      </div>
    </Card>
  );
}
