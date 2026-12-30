"use client";

import { Select as SelectPrimitive } from "@base-ui/react/select";
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";
import type { ReactNode } from "react";
import { fieldFocus, fieldSurface } from "@/components/ui/input";
import { itemSurface, popupSurface } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

export type SelectOption<Value extends string = string> = {
  value: Value;
  label: string;
  /** Second line in the list. */
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
};

export type SelectProps<Value extends string = string> = {
  options: readonly SelectOption<Value>[];
  value?: Value | null;
  defaultValue?: Value | null;
  onValueChange?: (value: Value | null) => void;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
  "aria-label"?: string;
};

const sizes = { sm: "h-7 rounded-md px-2 text-[13px]", md: "h-8 rounded-lg px-2.5 text-sm", lg: "h-10 rounded-xl px-3 text-sm" };

export function Select<Value extends string = string>({
  options,
  placeholder = "Select an option",
  size = "md",
  className,
  "aria-label": ariaLabel,
  ...props
}: SelectProps<Value>) {
  return (
    <SelectPrimitive.Root<Value> items={options as SelectOption<Value>[]} {...props}>
      <SelectPrimitive.Trigger
        data-slot="select"
        aria-label={ariaLabel}
        className={cn(
          ...fieldSurface,
          fieldFocus,
          "flex w-full min-w-0 cursor-default items-center justify-between gap-2 select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-popup-open:border-ring data-popup-open:ring-3 data-popup-open:ring-ring/20",
          sizes[size],
          className,
        )}
      >
        <SelectPrimitive.Value className="truncate data-placeholder:text-muted-foreground" placeholder={placeholder} />
        <SelectPrimitive.Icon className="text-muted-foreground">
          <ChevronsUpDownIcon className="size-3.5" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-50 outline-none">
          <SelectPrimitive.Popup className={cn(popupSurface, "max-h-[min(var(--available-height),20rem)] min-w-(--anchor-width) overflow-y-auto p-1")}>
            {options.map((option) => (
              <SelectPrimitive.Item key={option.value} value={option.value} disabled={option.disabled} className={itemSurface}>
                {option.icon ? <span className="flex text-muted-foreground">{option.icon}</span> : null}
                <span className="flex min-w-0 flex-1 flex-col">
                  <SelectPrimitive.ItemText className="truncate">{option.label}</SelectPrimitive.ItemText>
                  {option.description ? <span className="text-xs text-muted-foreground">{option.description}</span> : null}
                </span>
                <SelectPrimitive.ItemIndicator className="ms-2 text-foreground">
                  <CheckIcon />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
