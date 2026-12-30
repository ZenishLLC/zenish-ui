"use client";

import { Combobox, MultiCombobox } from "@/components/ui/combobox";
import { Field } from "@/components/ui/field";

const cities = [
  ["ams", "Amsterdam", "Netherlands"],
  ["ber", "Berlin", "Germany"],
  ["cph", "Copenhagen", "Denmark"],
  ["lis", "Lisbon", "Portugal"],
  ["nbo", "Nairobi", "Kenya"],
  ["osa", "Osaka", "Japan"],
  ["yvr", "Vancouver", "Canada"],
].map(([value, label, description]) => ({ value: value!, label: label!, description }));
const skills = ["Accessibility", "Animation", "Data", "Design systems", "Performance", "Testing"].map((label) => ({ value: label.toLowerCase(), label }));

export default function ComboboxDemo() {
  return (
    <div className="flex w-full max-w-72 flex-col gap-5">
      <Field label="Office">
        <Combobox options={cities} defaultValue="lis" placeholder="Search cities" />
      </Field>
      <Field label="Skills">
        <MultiCombobox options={skills} defaultValue={["animation", "design systems"]} placeholder="Add skills" />
      </Field>
    </div>
  );
}
