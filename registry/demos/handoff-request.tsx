"use client";
import { useState } from "react";
import { HandoffRequest } from "@/components/ai/handoff-request";
export default function HandoffRequestDemo() {
  const [state, set] = useState("");
  return state ? (
    <p role="status">{state}</p>
  ) : (
    <HandoffRequest
      agent="Scout"
      reason="The booking site needs you to choose a seat. I paused before checkout."
      onTakeOver={() => set("You have control")}
      onDecline={() => set("Request declined")}
    />
  );
}
