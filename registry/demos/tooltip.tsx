"use client";

import { ArchiveIcon, CopyIcon, StarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip";

export default function TooltipDemo() {
  return (
    <TooltipProvider>
      <div className="flex gap-1.5">
        <Tooltip content="Copy link">
          <Button variant="outline" size="icon" aria-label="Copy link">
            <CopyIcon />
          </Button>
        </Tooltip>
        <Tooltip content="Add to favorites">
          <Button variant="outline" size="icon" aria-label="Add to favorites">
            <StarIcon />
          </Button>
        </Tooltip>
        <Tooltip content="Archive">
          <Button variant="outline" size="icon" aria-label="Archive">
            <ArchiveIcon />
          </Button>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
