"use client";

import { CalendarClockIcon, ChevronLeftIcon, ChevronRightIcon, FileIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonGroup, SplitButton } from "@/components/ui/split-button";

const noop = () => {};

export default function SplitButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <SplitButton
        options={[
          { label: "Schedule for later", icon: <CalendarClockIcon />, onSelect: noop },
          { label: "Save as draft", icon: <FileIcon />, onSelect: noop },
        ]}
      >
        Publish
      </SplitButton>
      <ButtonGroup aria-label="Week">
        <Button variant="outline" size="icon" aria-label="Previous week">
          <ChevronLeftIcon />
        </Button>
        <Button variant="outline">Today</Button>
        <Button variant="outline" size="icon" aria-label="Next week">
          <ChevronRightIcon />
        </Button>
      </ButtonGroup>
    </div>
  );
}
