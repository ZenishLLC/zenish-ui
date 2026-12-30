"use client";

import { Poll } from "@/components/ui/poll";

export default function PollDemo() {
  return (
    <Poll
      question="Where should the spring workshop be?"
      options={[
        { id: "island", label: "On the island", votes: 42 },
        { id: "city", label: "In the city", votes: 31 },
        { id: "online", label: "Online", votes: 12 },
      ]}
    />
  );
}
