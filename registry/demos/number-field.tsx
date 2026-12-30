"use client";

import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";

export default function NumberFieldDemo() {
  return (
    <div className="grid w-full max-w-80 grid-cols-2 gap-4">
      <Field label="Seats">
        <NumberField defaultValue={8} min={1} max={50} />
      </Field>
      <Field label="Budget">
        <NumberField defaultValue={2400} step={100} min={0} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />
      </Field>
      <Field label="Discount" className="col-span-2" description="Hold a button to keep going.">
        <NumberField defaultValue={0.15} step={0.01} min={0} max={1} format={{ style: "percent" }} />
      </Field>
    </div>
  );
}
