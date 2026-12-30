"use client";

import { SlidersHorizontalIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";

export default function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        <SlidersHorizontalIcon /> Display
      </PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Display</PopoverTitle>
        <PopoverDescription>Only changes this board for you.</PopoverDescription>
        <div className="mt-4 flex flex-col gap-3">
          {["Show assignees", "Show estimates", "Show empty columns"].map((label, i) => (
            <label key={label} className="flex items-center justify-between gap-4">
              {label} <Switch size="sm" defaultChecked={i < 2} />
            </label>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
