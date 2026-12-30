"use client";
import { RateLimits } from "@/components/ai/rate-limits";
export default function RateLimitsDemo() {
  return (
    <RateLimits
      limits={[
        { label: "Requests", used: 92, max: 100, reset: "in 18 seconds" },
        { label: "Tokens", used: 34000, max: 80000, reset: "in 42 seconds" },
      ]}
    />
  );
}
