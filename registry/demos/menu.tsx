"use client";

import { ArchiveIcon, CopyIcon, FolderIcon, PencilIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuSub,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/ui/menu";

export default function MenuDemo() {
  const [pinned, setPinned] = useState(true);
  return (
    <Menu>
      <MenuTrigger render={<Button variant="outline" />}>Project actions</MenuTrigger>
      <MenuContent>
        <MenuItem icon={<PencilIcon />} trailing="R">
          Rename
        </MenuItem>
        <MenuItem icon={<CopyIcon />} trailing="D">
          Duplicate
        </MenuItem>
        <MenuSub>
          <MenuSubTrigger icon={<FolderIcon />}>Move to</MenuSubTrigger>
          <MenuContent sideOffset={4} alignOffset={-4}>
            <MenuItem>Platform</MenuItem>
            <MenuItem>Growth</MenuItem>
            <MenuItem>Internal tools</MenuItem>
          </MenuContent>
        </MenuSub>
        <MenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>
          Pin to sidebar
        </MenuCheckboxItem>
        <MenuSeparator />
        <MenuItem icon={<ArchiveIcon />}>Archive</MenuItem>
        <MenuItem icon={<TrashIcon />} tone="destructive">
          Delete
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
