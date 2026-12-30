"use client";

import { LayoutGridIcon, ListIcon } from "lucide-react";
import { SegmentedControl } from "@/components/ui/segmented-control";

export default function SegmentedControlDemo() {
  return (
    <div className="flex flex-col items-center gap-5">
      <SegmentedControl
        aria-label="Range"
        defaultValue="week"
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
          { value: "year", label: "Year" },
        ]}
      />
      <SegmentedControl
        aria-label="Layout"
        size="sm"
        options={[
          { value: "list", label: "List", icon: <ListIcon /> },
          { value: "grid", label: "Grid", icon: <LayoutGridIcon /> },
        ]}
      />
    </div>
  );
}
