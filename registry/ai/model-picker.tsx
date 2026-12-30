"use client";
import { type ComponentProps } from "react";
import { BoxIcon } from "lucide-react";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type ModelPickerProps = Omit<ComponentProps<"div">, keyof ModelPickerData> & ModelPickerData;
type ModelPickerData = {
  models: { id: string; name: string; detail: string; disabled?: boolean }[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (v: string | null) => void;
  disabled?: boolean;
};
export function ModelPicker({
  models,
  value,
  defaultValue,
  onValueChange,
  disabled,
  className,
  ...props
}: ModelPickerProps) {
  return (
    <div data-slot="model-picker" className={cn("w-full max-w-64", className)} {...props}>
      <Select
        aria-label="Model"
        placeholder="Choose a model"
        options={models.map((m) => ({
          value: m.id,
          label: m.name,
          description: m.detail,
          disabled: m.disabled,
          icon: <BoxIcon />,
        }))}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(v) => onValueChange?.(v)}
        disabled={disabled}
      />
    </div>
  );
}
