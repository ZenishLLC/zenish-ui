"use client";
import { useState } from "react";
import { ApprovalCard } from "@/components/ai/approval-card";
export default function ApprovalCardDemo() {
  const [result, set] = useState("");
  return result ? (
    <p role="status">{result}</p>
  ) : (
    <ApprovalCard
      action="Publish the preview?"
      detail="Anyone with the link will be able to read the draft. The live site will stay unchanged."
      approveLabel="Publish preview"
      onApprove={() => set("Approved")}
      onReject={() => set("Rejected")}
    />
  );
}
