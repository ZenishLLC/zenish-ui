"use client";

import { ArrowRightIcon, PlusIcon, SettingsIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function ButtonDemo() {
  const [saving, setSaving] = useState(false);
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          loading={saving}
          onClick={() => {
            setSaving(true);
            setTimeout(() => setSaving(false), 1600);
          }}
        >
          Save changes
        </Button>
        <Button variant="brand">
          Continue <ArrowRightIcon className="rtl:-scale-x-100" />
        </Button>
        <Button variant="outline">
          <PlusIcon /> New project
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button variant="secondary">Duplicate</Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="destructive-soft">
          <TrashIcon /> Delete
        </Button>
        <Button variant="outline" size="icon" aria-label="Settings">
          <SettingsIcon />
        </Button>
      </div>
    </div>
  );
}
