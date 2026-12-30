"use client";

import { CameraIcon, FileTextIcon, MicIcon } from "lucide-react";
import { GooeyMenu } from "@/components/ui/gooey-menu";

const noop = () => {};

export default function GooeyMenuDemo() {
  return (
    <div className="flex h-60 items-end">
      <GooeyMenu
        label="Add to journal"
        items={[
          { label: "Write a note", icon: <FileTextIcon />, onSelect: noop },
          { label: "Take a photo", icon: <CameraIcon />, onSelect: noop },
          { label: "Record audio", icon: <MicIcon />, onSelect: noop },
        ]}
      />
    </div>
  );
}
