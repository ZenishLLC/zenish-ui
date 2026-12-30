"use client";

import { Badge } from "@/components/ui/badge";
import { TreeView } from "@/components/ui/tree-view";

const files = [
  {
    id: "src",
    label: "src",
    children: [
      {
        id: "checkout",
        label: "checkout",
        children: [
          { id: "cart", label: "cart.tsx" },
          { id: "payment", label: "payment.tsx", trailing: <Badge size="sm" tone="warning">M</Badge> },
          { id: "receipt", label: "receipt.tsx" },
        ],
      },
      { id: "emails", label: "emails", children: [{ id: "welcome", label: "welcome.tsx" }] },
      { id: "app", label: "app.tsx" },
    ],
  },
  { id: "tests", label: "tests", children: [{ id: "cart-test", label: "cart.test.ts" }] },
  { id: "readme", label: "README.md" },
];

export default function TreeViewDemo() {
  return (
    <div className="w-full max-w-64 rounded-2xl border border-border bg-card p-2 shadow-sm">
      <TreeView aria-label="Project files" nodes={files} defaultExpanded={["src", "checkout"]} defaultValue="payment" />
    </div>
  );
}
