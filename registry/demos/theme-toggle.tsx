"use client";

import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function ThemeToggleDemo() {
  return (
    <div className="flex w-full max-w-72 items-center justify-between rounded-2xl border border-border bg-card px-4 py-3.5 shadow-sm">
      <div>
        <p className="font-medium">Theme</p>
        <p className="text-[13px] text-muted-foreground">Applies to this browser</p>
      </div>
      <ThemeToggle />
    </div>
  );
}
