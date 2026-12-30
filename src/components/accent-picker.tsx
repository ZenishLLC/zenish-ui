"use client";

import { useEffect, useState } from "react";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Radio } from "@base-ui/react/radio";
import { presets, presetVars } from "../../registry/meta/themes";
import { CopyButton } from "@/components/ui/copy-button";
import { installCommand } from "../lib/catalog";

/** Tries an accent on this page before installing it. */
export function AccentPicker() {
  const [accent, setAccent] = useState("blue");
  const preset = presets.find((entry) => entry.name === accent);
  useEffect(() => {
    if (!preset) return;
    const rules = (tone: { brand: string; chart: string }) => Object.entries(presetVars(tone)).map(([name, value]) => `--${name}:${value}`).join(";");
    const style = document.createElement("style");
    style.textContent = `:root:not(.dark){${rules(preset.light)}}:root.dark{${rules(preset.dark)}}`;
    document.head.append(style);
    return () => style.remove();
  }, [preset]);
  const command = preset ? installCommand(`theme-${preset.name}`) : installCommand("theme");
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
      <RadioGroup aria-label="Accent" value={accent} onValueChange={(value) => setAccent(String(value))} className="flex flex-wrap gap-1.5">
        {[{ name: "blue", title: "Blue", light: { chart: "oklch(0.58 0.195 260)" } }, ...presets].map((entry) => (
          <Radio.Root key={entry.name} value={entry.name} className="flex h-8 cursor-default items-center gap-2 rounded-full border border-border ps-2 pe-3 text-[13px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-checked:border-foreground data-checked:font-medium">
            <span aria-hidden className="size-4 rounded-full" style={{ background: entry.light.chart }} /> {entry.title}
          </Radio.Root>
        ))}
      </RadioGroup>
      <div className="mt-3 flex items-center border-t border-border pt-2">
        <code dir="ltr" tabIndex={0} className="min-w-0 flex-1 overflow-x-auto font-mono text-xs whitespace-nowrap [scrollbar-width:none]">{command}</code>
        <CopyButton value={command} aria-label="Copy command" />
      </div>
    </div>
  );
}
