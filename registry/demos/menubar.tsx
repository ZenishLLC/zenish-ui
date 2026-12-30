"use client";

import { useState } from "react";
import { MenuCheckboxItem, MenuItem, MenuSeparator } from "@/components/ui/menu";
import { Menubar, MenubarMenu } from "@/components/ui/menubar";

export default function MenubarDemo() {
  const [ruler, setRuler] = useState(true);
  return (
    <div className="h-56">
      <Menubar aria-label="Document">
        <MenubarMenu label="File">
          <MenuItem trailing="⌘N">New document</MenuItem>
          <MenuItem trailing="⌘O">Open</MenuItem>
          <MenuSeparator />
          <MenuItem trailing="⌘P">Print</MenuItem>
        </MenubarMenu>
        <MenubarMenu label="Edit">
          <MenuItem trailing="⌘Z">Undo</MenuItem>
          <MenuItem trailing="⇧⌘Z">Redo</MenuItem>
        </MenubarMenu>
        <MenubarMenu label="View">
          <MenuCheckboxItem checked={ruler} onCheckedChange={setRuler}>Ruler</MenuCheckboxItem>
          <MenuItem>Full screen</MenuItem>
        </MenubarMenu>
      </Menubar>
    </div>
  );
}
