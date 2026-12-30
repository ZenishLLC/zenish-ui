"use client";

import { CalendarIcon, CameraIcon, HomeIcon, MailIcon, MapIcon, MusicIcon, Trash2Icon } from "lucide-react";
import { Dock } from "@/components/ui/dock";

export default function DockDemo() {
  return (
    <Dock
      items={[
        { label: "Home", icon: <HomeIcon />, active: true },
        { label: "Mail", icon: <MailIcon />, active: true },
        { label: "Calendar", icon: <CalendarIcon /> },
        { label: "Maps", icon: <MapIcon /> },
        { label: "Music", icon: <MusicIcon /> },
        { label: "Camera", icon: <CameraIcon /> },
        "separator",
        { label: "Trash", icon: <Trash2Icon /> },
      ]}
    />
  );
}
