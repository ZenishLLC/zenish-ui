"use client";

import { Message } from "@/components/ai/message";
import { ToolCall } from "@/components/ai/tool-call";
import { installCommand } from "../lib/site";
import { PageThumb } from "./page-thumb";

/** What it looks like when an agent uses the catalog, told with the library's own chat parts. */
export function AgentStory({ files }: { files: number }) {
  return (
    <div className="grid min-w-0 gap-5 rounded-3xl border border-border bg-card p-4 shadow-lg sm:p-6">
      <Message author="user" text="Add a billing page with the plan, usage and past invoices." />
      <div className="grid gap-3">
        <Message author="assistant" text="Billing overview fits: it has all three on one screen. I'll install it, then connect your data." />
        <ToolCall className="max-w-none" name="Install" state="done" defaultValue input={installCommand("billing-overview")} output={`Added the block and the ${files} files it builds on.`} />
      </div>
      <div className="relative h-60 overflow-hidden rounded-2xl bg-tray sm:h-72">
        <PageThumb name="billing-overview" title="Billing overview" />
      </div>
    </div>
  );
}
