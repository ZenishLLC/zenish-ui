"use client";

import { MentionInput } from "@/components/ui/mention-input";

const people = [
  { id: "mara", name: "Mara Lindholm", detail: "Payments" },
  { id: "jonas", name: "Jonas Weber", detail: "Platform" },
  { id: "priya", name: "Priya Raman", detail: "Design" },
  { id: "tomas", name: "Tomás Vega", detail: "Support" },
];

export default function MentionInputDemo() {
  return (
    <div className="h-64 w-full max-w-80">
      <p className="mb-1.5 text-[13px] font-medium">Comment</p>
      <MentionInput aria-label="Comment" people={people} defaultValue="@Priya Raman the empty state looks great. Can we ship it with the refund fix?" placeholder="Type @ to mention someone" />
      <p className="mt-1.5 text-xs text-muted-foreground">Type @ to bring in a teammate.</p>
    </div>
  );
}
