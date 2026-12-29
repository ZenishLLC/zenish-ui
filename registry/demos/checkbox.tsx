"use client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";

const topics = ["Mentions", "Review requests", "Weekly summary"];

export default function CheckboxDemo() {
  const [on, setOn] = useState(["Mentions"]);
  return (
    <div className="flex flex-col gap-3">
      <Checkbox
        checked={on.length === topics.length}
        indeterminate={on.length > 0 && on.length < topics.length}
        onCheckedChange={(checked) => setOn(checked ? topics : [])}
      >
        Email me about everything
      </Checkbox>
      <div className="ms-6.5 flex flex-col gap-2.5">
        {topics.map((topic) => (
          <Checkbox
            key={topic}
            checked={on.includes(topic)}
            onCheckedChange={(checked) => setOn(checked ? [...on, topic] : on.filter((t) => t !== topic))}
          >
            {topic}
          </Checkbox>
        ))}
      </div>
    </div>
  );
}
