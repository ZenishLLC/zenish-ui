"use client";

import { FilterIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tour } from "@/components/ui/tour";

export default function TourDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex h-64 flex-col items-center gap-4">
      <Button variant="outline" onClick={() => setOpen(true)}>
        Show me around
      </Button>
      <div className="flex gap-2 rounded-2xl border border-border bg-card p-3 shadow-sm">
        <Button id="tour-new" size="sm">
          <PlusIcon /> New trip
        </Button>
        <Button id="tour-filter" size="sm" variant="outline">
          <FilterIcon /> Filter
        </Button>
      </div>
      <Tour
        open={open}
        onClose={() => setOpen(false)}
        doneLabel="Start planning"
        steps={[
          { target: "#tour-new", title: "Start a trip", text: "Add dates and places. You can invite people later." },
          { target: "#tour-filter", title: "Find it again", text: "Filter by season, country or who came along." },
        ]}
      />
    </div>
  );
}
