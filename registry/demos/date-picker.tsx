"use client";

import { DatePicker, DateRangePicker } from "@/components/ui/date-picker";
import { Field } from "@/components/ui/field";
import { addDays, day, monthStart } from "@/lib/date";

const presets = [
  { label: "Last 7 days", range: () => ({ from: addDays(day(new Date()), -6), to: day(new Date()) }) },
  { label: "Last 30 days", range: () => ({ from: addDays(day(new Date()), -29), to: day(new Date()) }) },
  { label: "This month", range: () => ({ from: monthStart(new Date()), to: day(new Date()) }) },
];

export default function DatePickerDemo() {
  return (
    <div className="flex w-full max-w-72 flex-col gap-5">
      <Field label="Due date">
        <DatePicker defaultValue={new Date(2027, 1, 12)} />
      </Field>
      <Field label="Report period">
        <DateRangePicker defaultValue={{ from: new Date(2027, 0, 4), to: new Date(2027, 1, 2) }} presets={presets} />
      </Field>
    </div>
  );
}
