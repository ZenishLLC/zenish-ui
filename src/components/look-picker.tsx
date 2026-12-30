"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { useEffect, useState } from "react";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";
import { presets } from "../../registry/meta/themes";
import { corners, plain, readLook, saveLook, type Look } from "../lib/look";
import { installCommand } from "../lib/site";
import { Command } from "./command";

const accents = [{ name: "blue", title: "Blue", light: { chart: "oklch(0.58 0.195 260)" } }, ...presets];

/** Restyles this site, previews included. `commands` shows how to do the same in a project. */
export function LookPicker({ commands = false, className }: { commands?: boolean; className?: string }) {
  const [look, setLook] = useState<Look>(plain);
  useEffect(() => setLook(readLook()), []);
  const change = (part: Partial<Look>) => {
    const next = { ...look, ...part };
    setLook(next);
    saveLook(next);
  };
  const radius = corners.find((entry) => entry.value === look.corner)!.radius;
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <RadioGroup aria-label="Accent" value={look.accent} onValueChange={(accent) => change({ accent: String(accent) })} className="flex flex-wrap gap-1.5">
          {accents.map((entry) => (
            <Radio.Root key={entry.name} value={entry.name} className="flex h-8 cursor-default items-center gap-2 rounded-full border border-border bg-card ps-2 pe-3 text-[13px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-checked:border-foreground data-checked:font-medium">
              <span aria-hidden className="size-4 rounded-full" style={{ background: entry.light.chart }} /> {entry.title}
            </Radio.Root>
          ))}
        </RadioGroup>
        <SegmentedControl aria-label="Corners" value={look.corner} onValueChange={(corner) => change({ corner })} options={corners.map(({ value, label }) => ({ value, label }))} />
      </div>
      {commands ? (
        <>
          <Command value={installCommand(look.accent === "blue" ? "theme" : `theme-${look.accent}`)} />
          {look.corner === "default" ? null : <Command value={`:root { --radius: ${radius}; }`} />}
        </>
      ) : null}
    </div>
  );
}
