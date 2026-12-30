"use client";

import { JsonViewer } from "@/components/ui/json-viewer";

export default function JsonViewerDemo() {
  return (
    <JsonViewer
      aria-label="Order response"
      className="max-h-80 max-w-88"
      data={{ id: "ord_4821", paid: true, total: 84, customer: { name: "Ada Okafor", email: "ada@fieldstone.example" }, items: [{ sku: "KETTLE-02", quantity: 1 }], refund: null, notes: [] }}
    />
  );
}
