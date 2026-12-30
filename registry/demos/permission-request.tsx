"use client";
import { useState } from "react";
import { PermissionRequest } from "@/components/ai/permission-request";
export default function PermissionRequestDemo() {
  const [choice, set] = useState("");
  return choice ? (
    <p role="status">
      {choice === "deny" ? "Access denied" : choice === "once" ? "Allowed once" : "Allowed for session"}
    </p>
  ) : (
    <PermissionRequest tool="access to interview notes" scope="research/interviews/*.md" onDecision={set} />
  );
}
