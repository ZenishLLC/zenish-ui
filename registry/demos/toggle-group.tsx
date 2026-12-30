"use client";

import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon, BoldIcon, ItalicIcon, UnderlineIcon } from "lucide-react";
import { Toggle, ToggleGroup } from "@/components/ui/toggle-group";

export default function ToggleGroupDemo() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <ToggleGroup multiple defaultValue={["bold"]} aria-label="Text style">
        <Toggle value="bold" aria-label="Bold"><BoldIcon /></Toggle>
        <Toggle value="italic" aria-label="Italic"><ItalicIcon /></Toggle>
        <Toggle value="underline" aria-label="Underline"><UnderlineIcon /></Toggle>
      </ToggleGroup>
      <ToggleGroup defaultValue={["left"]} aria-label="Alignment">
        <Toggle value="left" aria-label="Align left"><AlignLeftIcon /></Toggle>
        <Toggle value="center" aria-label="Align center"><AlignCenterIcon /></Toggle>
        <Toggle value="right" aria-label="Align right"><AlignRightIcon /></Toggle>
      </ToggleGroup>
    </div>
  );
}
