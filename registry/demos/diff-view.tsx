"use client";
import { DiffView } from "@/components/ai/diff-view";
export default function DiffViewDemo() {
  return (
    <DiffView
      file="src/retry.ts"
      rows={[
        { before: "const policy = {", after: "const policy = {" },
        { before: "  retries: 1,", after: "  retries: 3," },
        { after: "  delay: 500," },
        { before: "}", after: "}" },
      ]}
    />
  );
}
