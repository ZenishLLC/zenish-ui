"use client";

import { FilterChips } from "@/components/ui/filter-chips";

export default function FilterChipsDemo() {
  return (
    <FilterChips
      aria-label="Show trails that are"
      defaultValue={["easy", "dogs"]}
      options={[
        { value: "easy", label: "Easy", count: 24 },
        { value: "dogs", label: "Dogs allowed", count: 18 },
        { value: "water", label: "Near water", count: 9 },
        { value: "open", label: "Open now", count: 31 },
      ]}
    />
  );
}
