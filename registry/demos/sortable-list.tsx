"use client";

import { useState } from "react";
import { SortableList } from "@/components/ui/sortable-list";

const start = [
  { id: "passkeys", name: "Passkey sign-in", votes: 128 },
  { id: "exports", name: "Scheduled exports", votes: 94 },
  { id: "roles", name: "Custom roles", votes: 71 },
  { id: "dark", name: "Dark invoices", votes: 40 },
];

export default function SortableListDemo() {
  const [items, setItems] = useState(start);
  return (
    <div className="w-full max-w-80">
      <p className="mb-3 text-[13px] text-muted-foreground">Drag to set the order for next quarter</p>
      <SortableList items={items} getId={(item) => item.id} getLabel={(item) => item.name} onReorder={setItems}>
        {(item) => (
          <span className="flex justify-between gap-3">
            <span className="truncate font-medium">{item.name}</span>
            <span className="shrink-0 text-[13px] text-muted-foreground tabular-nums">{item.votes} votes</span>
          </span>
        )}
      </SortableList>
    </div>
  );
}
