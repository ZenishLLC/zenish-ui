"use client";

import { Switch } from "@/components/ui/switch";

export default function SwitchDemo() {
  return (
    <div className="flex w-full max-w-72 flex-col gap-4 text-sm">
      <label className="flex items-center justify-between gap-6">
        Deploy on push <Switch defaultChecked />
      </label>
      <label className="flex items-center justify-between gap-6">
        Preview comments <Switch />
      </label>
      <label className="flex items-center justify-between gap-6 text-[13px] text-muted-foreground">
        Compact size <Switch size="sm" defaultChecked />
      </label>
    </div>
  );
}
