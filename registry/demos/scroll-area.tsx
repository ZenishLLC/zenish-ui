"use client";

import { ScrollArea } from "@/components/ui/scroll-area";

const releases = ["Faster exports", "Saved views", "Passkey sign-in", "Bulk refunds", "Audit log filters", "Custom roles", "Webhooks retry", "Tax IDs", "Invoice notes", "Dark mode"];

export default function ScrollAreaDemo() {
  return (
    <div className="w-full max-w-64 rounded-2xl border border-border bg-card shadow-sm">
      <p className="px-4 pt-3.5 pb-1 text-sm font-medium">Releases</p>
      <ScrollArea fade className="h-52">
        <ul className="px-4 pb-3 text-[13px]">
          {releases.map((release, i) => (
            <li key={release} className="flex justify-between border-b border-border/70 py-2.5 last:border-0">
              {release} <span className="text-muted-foreground tabular-nums">4.{20 - i}</span>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  );
}
