"use client";
import { GuardrailFunnel } from "@/components/ai/guardrail-funnel";
export default function GuardrailFunnelDemo() {
  return (
    <GuardrailFunnel
      stages={[
        { label: "Requests", count: 1500 },
        { label: "Valid requests", count: 1280 },
        { label: "Within policy", count: 1056 },
        { label: "Responses sent", count: 982 },
      ]}
    />
  );
}
