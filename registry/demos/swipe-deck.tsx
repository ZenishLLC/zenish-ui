"use client";

import { SwipeDeck } from "@/components/ui/swipe-deck";

const names = [
  { name: "Juniper", note: "A shrub with blue berries" },
  { name: "Wren", note: "A small bird with a loud song" },
  { name: "Atlas", note: "Holds up the sky" },
  { name: "Clementine", note: "Sweet, and easy to peel" },
];

export default function SwipeDeckDemo() {
  return (
    <SwipeDeck items={names} getId={(item) => item.name} getLabel={(item) => item.name} keepLabel="Like" empty="You have seen every name.">
      {(item) => (
        <div className="flex h-full flex-col justify-between p-5">
          <span className="text-[13px] text-muted-foreground">Name for the boat</span>
          <div>
            <p className="text-3xl font-medium tracking-tight">{item.name}</p>
            <p className="mt-1 text-muted-foreground">{item.note}</p>
          </div>
        </div>
      )}
    </SwipeDeck>
  );
}
