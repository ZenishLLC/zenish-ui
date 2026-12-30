"use client";
import { ActivityLog } from "@/components/ai/activity-log";
export default function ActivityLogDemo() {
  return (
    <ActivityLog
      events={[
        { time: "09:41:02", actor: "Scout", action: "read 18 files" },
        { time: "09:41:06", actor: "Patch", action: "updated client.ts" },
        { time: "09:41:17", actor: "Check", action: "found a failing test", failed: true },
        { time: "09:41:23", actor: "Patch", action: "revised the retry limit" },
      ]}
    />
  );
}
