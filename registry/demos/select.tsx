"use client";

import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";

const regions = [
  { value: "fra", label: "Frankfurt", description: "18 ms from you" },
  { value: "iad", label: "Washington, D.C.", description: "92 ms from you" },
  { value: "hnd", label: "Tokyo", description: "231 ms from you" },
];

export default function SelectDemo() {
  return (
    <div className="w-full max-w-64">
      <Field label="Region" description="You can change this later.">
        <Select options={regions} defaultValue="fra" />
      </Field>
    </div>
  );
}
