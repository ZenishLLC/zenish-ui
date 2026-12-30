"use client";

import { CalendarIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Calendar, type CalendarProps, type DateRange } from "@/components/ui/calendar";
import { fieldFocus, fieldSurface } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { plainSpaces } from "@/lib/date";
import { cn } from "@/lib/utils";

type Shared = Pick<CalendarProps, "min" | "max" | "isDateDisabled" | "weekStartsOn" | "locale" | "defaultMonth"> & {
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  "aria-label"?: string;
};
export type DatePickerProps = Shared & { value?: Date | null; defaultValue?: Date | null; onValueChange?: (value: Date) => void };
export type DateRangePickerProps = Shared & {
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onValueChange?: (value: DateRange) => void;
  /** Shortcuts beside the calendar, such as "Last 7 days". */
  presets?: { label: string; range: () => DateRange }[];
};

function Trigger({ text, placeholder, className, ...props }: { text?: string; placeholder: ReactNode; className?: string; disabled?: boolean; id?: string; "aria-label"?: string }) {
  return (
    <PopoverTrigger
      {...props}
      className={cn(...fieldSurface, fieldFocus, "flex h-8 w-full cursor-default items-center gap-2 rounded-lg px-2.5 text-start text-sm data-disabled:pointer-events-none data-disabled:opacity-50 data-popup-open:border-ring data-popup-open:ring-3 data-popup-open:ring-ring/20", className)}
    >
      <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
      <span className={cn("truncate tabular-nums", !text && "text-muted-foreground")}>{text ?? placeholder}</span>
    </PopoverTrigger>
  );
}

export function DatePicker({ value, defaultValue = null, onValueChange, placeholder = "Pick a date", locale = "en-US", disabled, id, className, "aria-label": ariaLabel, ...calendar }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [inner, setInner] = useState(defaultValue);
  const date = value === undefined ? inner : value;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Trigger id={id} disabled={disabled} aria-label={ariaLabel} placeholder={placeholder} className={className} text={date ? new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date) : undefined} />
      <PopoverContent align="start" className="w-auto p-3" aria-label="Calendar">
        <Calendar
          {...calendar}
          locale={locale}
          value={date}
          onValueChange={(next) => {
            setInner(next);
            onValueChange?.(next);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

export function DateRangePicker({ value, defaultValue = null, onValueChange, presets, placeholder = "Pick dates", locale = "en-US", disabled, id, className, "aria-label": ariaLabel, ...calendar }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [inner, setInner] = useState(defaultValue);
  const [version, setVersion] = useState(0);
  const range = value === undefined ? inner : value;
  const format = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" });
  const commit = (next: DateRange) => {
    setInner(next);
    onValueChange?.(next);
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Trigger id={id} disabled={disabled} aria-label={ariaLabel} placeholder={placeholder} className={className} text={range ? (range.to ? plainSpaces(format.formatRange(range.from, range.to)) : `${format.format(range.from)} to …`) : undefined} />
      <PopoverContent align="start" className="flex w-auto flex-col gap-3 p-3 sm:flex-row" aria-label="Calendar">
        {presets ? (
          <div className="flex gap-1 overflow-x-auto sm:w-32 sm:flex-col sm:border-e sm:border-border sm:pe-3">
            {presets.map((preset) => (
              <Button
                key={preset.label}
                variant="ghost"
                size="sm"
                className="justify-start font-normal"
                onClick={() => {
                  commit(preset.range());
                  setVersion((v) => v + 1);
                }}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        ) : null}
        <Calendar
          key={version}
          {...calendar}
          mode="range"
          months={2}
          locale={locale}
          value={range}
          onValueChange={(next) => {
            commit(next);
            if (next.to) setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
