"use client";
import { GuardrailFunnel } from "@/components/ai/guardrail-funnel";
export default function GuardrailFunnelDemo() {
  return (
    <GuardrailFunnel
      stages={[
        { label: "Requests", count: 1500 },
        { label: "Valid input", count: 1280 },
        { label: "Policy allowed", count: 1056 },
        { label: "Released", count: 982 },
      ]}
    />
  );
}
