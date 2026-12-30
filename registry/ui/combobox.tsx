"use client";

import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { CheckIcon, ChevronsUpDownIcon, XIcon } from "lucide-react";
import type { ReactNode } from "react";
import { fieldSurface } from "@/components/ui/input";
import { itemSurface, popupSurface } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

export type ComboboxOption = { value: string; label: string; description?: string; icon?: ReactNode };

type Shared = {
  options: ComboboxOption[];
  placeholder?: string;
  /** Shown when nothing matches. */
  empty?: ReactNode;
  disabled?: boolean;
  name?: string;
  className?: string;
  "aria-label"?: string;
};
export type ComboboxProps = Shared & { value?: string | null; defaultValue?: string | null; onValueChange?: (value: string | null) => void };
export type MultiComboboxProps = Shared & { value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void };

const box = "has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/20 has-[input[data-invalid]]:border-destructive has-[input:disabled]:opacity-50";
const entry = "min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/75 pointer-coarse:text-base";
const control = "grid size-6 shrink-0 cursor-default place-items-center rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring [&_svg]:size-3.5";

function Options({ empty = "No matches. Try another word." }: { empty?: ReactNode }) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner sideOffset={6} className="z-50 outline-none">
        <ComboboxPrimitive.Popup className={cn(popupSurface, "max-h-[min(var(--available-height),18rem)] w-(--anchor-width) overflow-y-auto overscroll-contain p-1")}>
          <ComboboxPrimitive.Empty className="px-3 py-6 text-center text-[13px] text-muted-foreground empty:hidden">{empty}</ComboboxPrimitive.Empty>
          <ComboboxPrimitive.List>
            {(option: ComboboxOption) => (
              <ComboboxPrimitive.Item key={option.value} value={option} className={itemSurface}>
                {option.icon ? <span className="flex text-muted-foreground">{option.icon}</span> : null}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate">{option.label}</span>
                  {option.description ? <span className="truncate text-xs text-muted-foreground">{option.description}</span> : null}
                </span>
                <ComboboxPrimitive.ItemIndicator className="text-foreground">
                  <CheckIcon />
                </ComboboxPrimitive.ItemIndicator>
              </ComboboxPrimitive.Item>
            )}
          </ComboboxPrimitive.List>
        </ComboboxPrimitive.Popup>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

const pick = (options: ComboboxOption[], value: string | null | undefined) => (value === undefined ? undefined : (options.find((option) => option.value === value) ?? null));
const pickAll = (options: ComboboxOption[], values: string[] | undefined) => values?.flatMap((value) => options.find((option) => option.value === value) ?? []);

/** Type to filter, then pick one. */
export function Combobox({ options, value, defaultValue, onValueChange, placeholder = "Search", empty, className, "aria-label": ariaLabel, ...props }: ComboboxProps) {
  return (
    <ComboboxPrimitive.Root items={options} value={pick(options, value)} defaultValue={pick(options, defaultValue)} onValueChange={(next) => onValueChange?.(next?.value ?? null)} {...props}>
      <ComboboxPrimitive.InputGroup data-slot="combobox" className={cn(...fieldSurface, box, "flex h-8 w-full items-center rounded-lg ps-2.5 pe-1", className)}>
        <ComboboxPrimitive.Input aria-label={ariaLabel} placeholder={placeholder} className={entry} />
        <ComboboxPrimitive.Clear aria-label="Clear" className={control}>
          <XIcon />
        </ComboboxPrimitive.Clear>
        <ComboboxPrimitive.Trigger aria-label="Show options" className={control}>
          <ChevronsUpDownIcon />
        </ComboboxPrimitive.Trigger>
      </ComboboxPrimitive.InputGroup>
      <Options empty={empty} />
    </ComboboxPrimitive.Root>
  );
}

/** Type to filter, then pick several. Backspace removes the last one. */
export function MultiCombobox({ options, value, defaultValue, onValueChange, placeholder = "Search", empty, className, "aria-label": ariaLabel, ...props }: MultiComboboxProps) {
  return (
    <ComboboxPrimitive.Root multiple items={options} value={pickAll(options, value)} defaultValue={pickAll(options, defaultValue)} onValueChange={(next) => onValueChange?.(next.map((option) => option.value))} {...props}>
      <ComboboxPrimitive.InputGroup data-slot="multi-combobox" className={cn(...fieldSurface, box, "flex min-h-8 w-full items-center rounded-lg p-[3px] pe-1", className)}>
        <ComboboxPrimitive.Chips className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
          <ComboboxPrimitive.Value>
            {(chosen: ComboboxOption[]) => (
              <>
                {chosen.map((option) => (
                  <ComboboxPrimitive.Chip key={option.value} className="flex h-6 max-w-full cursor-default items-center gap-1 rounded-[6px] bg-foreground/7 ps-2 pe-0.5 text-[13px] outline-none focus-within:bg-foreground/9 data-highlighted:bg-foreground/9">
                    <span className="truncate">{option.label}</span>
                    <ComboboxPrimitive.ChipRemove aria-label={`Remove ${option.label}`} className={cn(control, "size-5")}>
                      <XIcon className="size-3!" />
                    </ComboboxPrimitive.ChipRemove>
                  </ComboboxPrimitive.Chip>
                ))}
                <ComboboxPrimitive.Input aria-label={ariaLabel} placeholder={chosen.length ? "" : placeholder} className={cn(entry, "h-6 min-w-8 ps-1.5")} />
              </>
            )}
          </ComboboxPrimitive.Value>
        </ComboboxPrimitive.Chips>
      </ComboboxPrimitive.InputGroup>
      <Options empty={empty} />
    </ComboboxPrimitive.Root>
  );
}
