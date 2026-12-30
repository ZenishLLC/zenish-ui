"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useEffect, useRef, useState, type ComponentProps, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { addDays, addMonths, day, isoDay, monthGrid, monthStart, sameDay, weekStart } from "@/lib/date";
import { cn } from "@/lib/utils";

export type DateRange = { from: Date; to?: Date };

type Base = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> & {
  /** Month shown first. Defaults to the value, then today. */
  defaultMonth?: Date;
  /** Months side by side. They stack on small screens. */
  months?: 1 | 2;
  min?: Date;
  max?: Date;
  isDateDisabled?: (date: Date) => boolean;
  /** 0 is Sunday. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  locale?: string;
};
export type CalendarProps = Base &
  (
    | { mode?: "single"; value?: Date | null; defaultValue?: Date | null; onValueChange?: (value: Date) => void }
    | { mode: "range"; value?: DateRange | null; defaultValue?: DateRange | null; onValueChange?: (value: DateRange) => void }
  );

export function Calendar({ className, mode = "single", value, defaultValue, onValueChange, defaultMonth, months = 1, min, max, isDateDisabled, weekStartsOn = 1, locale = "en-US", ...props }: CalendarProps) {
  const [inner, setInner] = useState(defaultValue ?? null);
  const selected = value === undefined ? inner : value;
  const from = selected instanceof Date ? selected : selected?.from;
  const to = selected instanceof Date ? undefined : selected?.to;
  const [today, setToday] = useState<Date>();
  const [month, setMonth] = useState(() => monthStart(defaultMonth ?? from ?? new Date(2026, 0, 1)));
  const [cursor, setCursor] = useState(() => day(from ?? defaultMonth ?? new Date(2026, 0, 1)));
  const [hover, setHover] = useState<Date>();
  const grid = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  // The clock is read after mount so the server and the browser render the same month.
  useEffect(() => {
    const now = day(new Date());
    setToday(now);
    if (!from && !defaultMonth) {
      setMonth(monthStart(now));
      setCursor(now);
    }
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    grid.current?.querySelector<HTMLButtonElement>(`[data-day="${isoDay(cursor)}"]:not([data-outside])`)?.focus();
  }, [cursor, month]);

  const blocked = (date: Date) => !!((min && date < day(min)) || (max && date > day(max)) || isDateDisabled?.(date));
  const choose = (date: Date) => {
    setCursor(date);
    if (mode === "single") {
      setInner(date);
      (onValueChange as ((v: Date) => void) | undefined)?.(date);
      return;
    }
    const next: DateRange = !from || to || date < from ? { from: date } : { from, to: date };
    setInner(next);
    (onValueChange as ((v: DateRange) => void) | undefined)?.(next);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    const steps: Record<string, () => Date> = {
      ArrowLeft: () => addDays(cursor, -rtl),
      ArrowRight: () => addDays(cursor, rtl),
      ArrowUp: () => addDays(cursor, -7),
      ArrowDown: () => addDays(cursor, 7),
      Home: () => weekStart(cursor, weekStartsOn),
      End: () => addDays(weekStart(cursor, weekStartsOn), 6),
      PageUp: () => addMonths(cursor, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(cursor, event.shiftKey ? 12 : 1),
    };
    const next = steps[event.key]?.();
    if (!next) return;
    event.preventDefault();
    moved.current = true;
    setCursor(next);
    if (next < month || next >= addMonths(month, months)) setMonth(monthStart(next < month ? next : addMonths(next, 1 - months)));
  };

  const end = to ?? (mode === "range" && from && hover && hover > from ? hover : undefined);
  const long = new Intl.DateTimeFormat(locale, { dateStyle: "full" });
  const title = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  const shown = Array.from({ length: months }, (_, i) => addMonths(month, i));
  // One day is tabbable: the cursor when visible, otherwise the first of the month.
  const tabStop = shown.some((m) => m.getMonth() === cursor.getMonth() && m.getFullYear() === cursor.getFullYear()) ? cursor : month;

  return (
    <div data-slot="calendar" ref={grid} className={cn("relative flex w-fit flex-col gap-5 sm:flex-row", className)} {...props}>
      <div className="absolute end-0 top-0 z-1 flex gap-0.5">
        <Button variant="ghost" size="icon-sm" aria-label="Previous month" disabled={!!min && month <= monthStart(min)} onClick={() => setMonth(addMonths(month, -1))}>
          <ChevronLeftIcon className="rtl:-scale-x-100" />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Next month" disabled={!!max && addMonths(month, months) > max} onClick={() => setMonth(addMonths(month, 1))}>
          <ChevronRightIcon className="rtl:-scale-x-100" />
        </Button>
      </div>
      {shown.map((current) => {
        const weeks = monthGrid(current, weekStartsOn);
        return (
          <table key={isoDay(current)} aria-label={title.format(current)} onKeyDown={onKeyDown} onPointerLeave={() => setHover(undefined)} className="border-collapse text-[13px]">
            <caption className="h-7 px-2 text-start text-sm/7 font-medium" aria-live="polite">
              {title.format(current)}
            </caption>
            <thead>
              <tr>
                {weeks[0]!.map((date) => (
                  <th key={date.getDay()} scope="col" className="h-8 w-9 pt-1 text-xs font-normal text-muted-foreground">
                    <abbr title={new Intl.DateTimeFormat(locale, { weekday: "long" }).format(date)} className="no-underline">
                      {new Intl.DateTimeFormat(locale, { weekday: "short" }).format(date).slice(0, 2)}
                    </abbr>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week) => (
                <tr key={isoDay(week[0]!)}>
                  {week.map((date) => {
                    const outside = date.getMonth() !== current.getMonth();
                    if (outside && months > 1) return <td key={isoDay(date)} className="size-9" />;
                    const isStart = sameDay(date, from);
                    const isEnd = sameDay(date, end);
                    const between = !!from && !!end && date > from && date < end;
                    const picked = isStart || sameDay(date, to);
                    return (
                      <td
                        key={isoDay(date)}
                        className={cn(
                          "h-9 w-9 p-0",
                          (between || (end && !sameDay(from, end) && (isStart || isEnd))) && "bg-[linear-gradient(var(--fill),var(--fill))] bg-[length:100%_32px] bg-center bg-no-repeat [--fill:color-mix(in_oklab,var(--brand)_11%,transparent)]",
                          isStart && "rounded-s-lg",
                          isEnd && "rounded-e-lg",
                        )}
                      >
                        <button
                          type="button"
                          data-day={isoDay(date)}
                          data-outside={outside || undefined}
                          tabIndex={!outside && sameDay(date, tabStop) ? 0 : -1}
                          disabled={blocked(date)}
                          aria-label={long.format(date)}
                          aria-pressed={picked}
                          aria-current={sameDay(date, today) ? "date" : undefined}
                          onClick={() => choose(date)}
                          onPointerEnter={() => setHover(date)}
                          className={cn(
                            "relative mx-auto grid size-8 cursor-default place-items-center rounded-lg tabular-nums transition-[background-color,color,scale] duration-150 ease-out outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring active:scale-94 disabled:pointer-events-none disabled:text-muted-foreground/60 disabled:line-through",
                            outside && "text-muted-foreground",
                            sameDay(date, today) && "font-semibold text-brand after:absolute after:bottom-1 after:size-1 after:rounded-full after:bg-current",
                            picked && "bg-brand text-brand-foreground hover:bg-brand",
                          )}
                        >
                          {date.getDate()}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        );
      })}
    </div>
  );
}
