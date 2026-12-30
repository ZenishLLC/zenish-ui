"use client";

import { FileTextIcon, MoonIcon, PlusIcon, SearchIcon, SettingsIcon, UserPlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CommandPalette } from "@/components/ui/command-palette";
import { Kbd } from "@/components/ui/kbd";

const noop = () => {};
const groups = [
  {
    label: "Actions",
    items: [
      { id: "new", label: "New invoice", icon: <PlusIcon />, keys: ["⌘", "N"], onSelect: noop },
      { id: "invite", label: "Invite a teammate", icon: <UserPlusIcon />, onSelect: noop },
      { id: "theme", label: "Change theme", icon: <MoonIcon />, keywords: ["dark", "light"], onSelect: noop },
    ],
  },
  {
    label: "Recent",
    items: [
      { id: "inv-204", label: "Invoice 204", hint: "Harbor & Pine", icon: <FileTextIcon />, onSelect: noop },
      { id: "inv-203", label: "Invoice 203", hint: "Fieldstone", icon: <FileTextIcon />, onSelect: noop },
      { id: "settings", label: "Billing settings", icon: <SettingsIcon />, onSelect: noop },
    ],
  },
];

export default function CommandPaletteDemo() {
  return (
    <CommandPalette
      groups={groups}
      trigger={
        <Button variant="outline" className="w-60 justify-start text-muted-foreground">
          <SearchIcon /> Search <Kbd keys={["⌘", "K"]} className="ms-auto" />
        </Button>
      }
    />
  );
}
