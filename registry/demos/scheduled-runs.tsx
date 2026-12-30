"use client";
import { ScheduledRuns } from "@/components/ai/scheduled-runs";
export default function ScheduledRunsDemo() {
  return (
    <ScheduledRuns
      defaultValue={["a", "b"]}
      jobs={[
        { id: "a", name: "Inbox digest", schedule: "Every weekday at 8 am" },
        { id: "b", name: "Review dependencies", schedule: "Mondays at 9 am" },
        { id: "c", name: "Archive reports", schedule: "First day of the month" },
      ]}
    />
  );
}
