"use client";

import { Avatar } from "@/components/ui/avatar";
import { Reactions } from "@/components/ui/reactions";

export default function ReactionsDemo() {
  return (
    <div className="flex w-full max-w-80 gap-3">
      <Avatar name="Priya Raman" />
      <div className="flex flex-col gap-2">
        <p className="text-sm">
          <span className="font-medium">Priya Raman</span> <span className="text-xs text-muted-foreground">10:42</span>
          <br />
          The new checkout is live for everyone.
        </p>
        <Reactions
          defaultValue={[
            { emoji: "🎉", label: "Celebrate", count: 9, mine: true },
            { emoji: "🚀", label: "Ship it", count: 4 },
          ]}
        />
      </div>
    </div>
  );
}
