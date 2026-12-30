"use client";

import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";
import { runners, useRunner, withRunner } from "../lib/runner";

/** A command to copy. `choice` adds the package manager switch, which every other command follows. */
export function Command({ value, choice = false, className }: { value: string; choice?: boolean; className?: string }) {
  const [runner, choose] = useRunner();
  const command = withRunner(value, runner);
  return (
    <div className={cn("min-w-0 rounded-xl border border-border bg-card shadow-xs", className)}>
      {choice ? (
        <div className="border-b border-border p-1.5">
          <SegmentedControl size="sm" aria-label="Package manager" value={runner} onValueChange={choose} options={runners.map((name) => ({ value: name, label: name }))} />
        </div>
      ) : null}
      <div className="flex min-w-0 items-center py-1.5 ps-3.5 pe-1.5">
        <code dir="ltr" tabIndex={0} className="min-w-0 flex-1 overflow-x-auto py-1 font-mono text-xs whitespace-nowrap outline-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-ring">
          {command}
        </code>
        <CopyButton value={command} aria-label="Copy command" />
      </div>
    </div>
  );
}
