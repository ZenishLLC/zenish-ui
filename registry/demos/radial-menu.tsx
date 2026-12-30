"use client";

import { CopyIcon, DownloadIcon, HeartIcon, PencilIcon, ShareIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { RadialMenu } from "@/components/ui/radial-menu";

const actions = [
  { label: "Like", icon: <HeartIcon /> },
  { label: "Share", icon: <ShareIcon /> },
  { label: "Save", icon: <DownloadIcon /> },
  { label: "Delete", icon: <Trash2Icon /> },
  { label: "Copy", icon: <CopyIcon /> },
  { label: "Edit", icon: <PencilIcon /> },
];

export default function RadialMenuDemo() {
  const [last, setLast] = useState("Right-click or press and hold");
  return (
    <RadialMenu items={actions.map((action) => ({ ...action, onSelect: () => setLast(action.label) }))} className="grid h-64 w-full max-w-sm place-items-center rounded-3xl border border-dashed border-foreground/22 bg-card text-[13px] text-muted-foreground">
      <span role="status">{last}</span>
    </RadialMenu>
  );
}
