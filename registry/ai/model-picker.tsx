"use client";
import { type ComponentProps } from "react";
import { RadioGroup } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type ModelPickerProps = Omit<ComponentProps<"div">, keyof ModelPickerData> & ModelPickerData;
type ModelPickerData = {
  models: { id: string; name: string; detail: string; disabled?: boolean }[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (v: string | null) => void;
  disabled?: boolean;
  /** Show all choices without opening a popup. */
  inline?: boolean;
};
export function ModelPicker({
  models,
  value,
  defaultValue,
  onValueChange,
  disabled,
  inline,
  className,
  ...props
}: ModelPickerProps) {
  const options = models.map((m) => ({ value: m.id, label: m.name, description: m.detail, disabled: m.disabled }));
  const field = { "aria-label": "Model", options, value, defaultValue, disabled, onValueChange: (next: string | null) => onValueChange?.(next) };
  return (
    <div data-slot="model-picker" className={cn(inline ? "w-full" : "w-36", className)} {...props}>
      {inline ? (
        <RadioGroup {...field} className="gap-0 divide-y [&>label]:py-3.5 [&>label:last-child]:pb-0" />
      ) : (
        <Select {...field} placeholder="Choose a model" />
      )}
    </div>
  );
}
