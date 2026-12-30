"use client";

import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "lucide-react";
import { type ComponentProps, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Select } from "@/components/ui/select";
import { useAgentValue } from "@/hooks/use-agent-value";
import { addDays, isoDay, plainSpaces, weekStart } from "@/lib/date";
import { cn } from "@/lib/utils";

export type CalendarEvent = {
  id: string;
  /** Such as 2027-05-10. */
  date: string;
  /** 24-hour time, such as "09:30". */
  start: string;
  end: string;
  title: string;
  /** The name of the calendar it is in. */
  category: string;
  location?: string;
  attendees?: string[];
  notes?: string;
  allDay?: boolean;
};

export type WeekCalendarProps = Omit<ComponentProps<"section">, "defaultValue"> & {
  /** Read to people who cannot see the page. */
  heading?: string;
  events?: CalendarEvent[];
  onEventsChange?: (events: CalendarEvent[]) => void;
  /** One color each, from the theme. */
  calendars?: { name: string; color: string }[];
  /** First day of the week shown. */
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (next: Date) => void;
  /** Fixes the current time, for previews and tests. Follows the clock when left out. */
  now?: Date;
};

const START_HOUR = 8;
const END_HOUR = 18;
const ROW_HEIGHT = 60;
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);
const time = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
const TIMES = Array.from({ length: HOURS.length * 2 + 1 }, (_, i) => time(START_HOUR * 60 + i * 30));

const potStudio: CalendarEvent[] = [
  { id: "cool", date: "2027-05-10", start: "00:00", end: "23:59", title: "Kiln cooling, keep shut", category: "Kiln", allDay: true },
  { id: "market", date: "2027-05-15", start: "00:00", end: "23:59", title: "Market in town", category: "Studio", allDay: true },
  { id: "first", date: "2027-05-10", start: "09:00", end: "11:00", title: "First time at the wheel", category: "Classes", location: "Front room", attendees: ["Mina Sato", "Callum Reid", "Tessa Ward"], notes: "Eight people. Put out the small bats and two extra aprons." },
  { id: "clay", date: "2027-05-10", start: "13:00", end: "14:00", title: "Clay delivery", category: "Studio", location: "Back door" },
  { id: "school", date: "2027-05-11", start: "10:00", end: "11:30", title: "School visit", category: "Visits", location: "Front room", attendees: ["Callum Reid", "Nora Hayes"], notes: "Twenty children, age nine. They will make pinch pots." },
  { id: "glaze", date: "2027-05-11", start: "13:30", end: "15:30", title: "Glazing evening bowls", category: "Classes", location: "Glaze room", attendees: ["Mina Sato"] },
  { id: "open", date: "2027-05-12", start: "09:00", end: "12:00", title: "Open studio", category: "Classes", location: "Whole studio", attendees: ["Mina Sato", "Ravi Patel"] },
  { id: "shop", date: "2027-05-12", start: "11:00", end: "12:30", title: "Museum shop", category: "Visits", location: "Office", attendees: ["Nora Hayes"], notes: "They want forty mugs for the summer show. Agree on a price." },
  { id: "load", date: "2027-05-12", start: "15:00", end: "16:30", title: "Load the kiln", category: "Kiln", location: "Kiln room", attendees: ["Ravi Patel", "Tessa Ward"] },
  { id: "second", date: "2027-05-13", start: "10:00", end: "12:00", title: "Tall shapes", category: "Classes", location: "Front room", attendees: ["Mina Sato", "Callum Reid"] },
  { id: "unload", date: "2027-05-13", start: "14:00", end: "15:00", title: "Unload the kiln", category: "Kiln", location: "Kiln room", attendees: ["Ravi Patel"] },
  { id: "birthday", date: "2027-05-14", start: "10:30", end: "12:30", title: "Birthday, twelve guests", category: "Visits", location: "Front room", attendees: ["Nora Hayes", "Tessa Ward"] },
  { id: "tidy", date: "2027-05-14", start: "15:00", end: "16:00", title: "Tidy and order clay", category: "Studio", attendees: ["Mina Sato", "Callum Reid", "Ravi Patel", "Nora Hayes"] },
  { id: "family", date: "2027-05-15", start: "10:00", end: "12:00", title: "Family morning", category: "Classes", location: "Front room", attendees: ["Callum Reid", "Mina Sato"] },
];

function toMinutes(time: string) {
  const [h = 9, m = 0] = time.split(":").map(Number);
  return h * 60 + m;
}

export type PlacedEvent = CalendarEvent & { col: number; cols: number; top: number; height: number };

/** Groups overlapping events into clusters and assigns side-by-side lanes. */
export function layoutDayEvents(dayEvents: CalendarEvent[]): PlacedEvent[] {
  const sorted = [...dayEvents].sort((a, b) => toMinutes(a.start) - toMinutes(b.start) || toMinutes(b.end) - toMinutes(a.end));
  const placed: PlacedEvent[] = [];
  let cluster: CalendarEvent[] = [];
  let clusterEnd = -1;

  const flush = () => {
    if (!cluster.length) return;
    const laneEnds: number[] = [];
    const lanes: number[] = [];
    for (const item of cluster) {
      const start = toMinutes(item.start);
      const end = Math.max(start + 30, toMinutes(item.end));
      let lane = laneEnds.findIndex((lastEnd) => lastEnd <= start);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(end);
      } else {
        laneEnds[lane] = end;
      }
      lanes.push(lane);
    }
    const cols = laneEnds.length;
    cluster.forEach((item, index) => {
      const startMin = Math.max(START_HOUR * 60, toMinutes(item.start));
      const endMin = Math.min(END_HOUR * 60, Math.max(startMin + 30, toMinutes(item.end)));
      placed.push({
        ...item,
        col: lanes[index]!,
        cols,
        top: ((startMin - START_HOUR * 60) / 60) * ROW_HEIGHT,
        height: Math.max(28, ((endMin - startMin) / 60) * ROW_HEIGHT - 2),
      });
    });
    cluster = [];
    clusterEnd = -1;
  };

  for (const item of sorted) {
    const start = toMinutes(item.start);
    const end = Math.max(start + 30, toMinutes(item.end));
    if (cluster.length && start >= clusterEnd) flush();
    cluster.push(item);
    clusterEnd = Math.max(clusterEnd, end);
  }
  flush();
  return placed;
}

const clock = (at: string) => {
  const minutes = toMinutes(at);
  return `${((Math.floor(minutes / 60) + 11) % 12) + 1}${minutes % 60 ? `:${String(minutes % 60).padStart(2, "0")}` : ""} ${minutes < 720 ? "AM" : "PM"}`;
};
const longDay = (iso: string) => new Date(`${iso}T00:00`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
const tint = (color: string) => ({ "--event": color }) as React.CSSProperties;
const chip = "bg-[color-mix(in_oklab,var(--event)_14%,var(--card))]";

export function WeekCalendar({
  heading = "Studio calendar",
  events = potStudio,
  onEventsChange,
  calendars = [
    { name: "Classes", color: "var(--chart-1)" },
    { name: "Visits", color: "var(--chart-2)" },
    { name: "Kiln", color: "var(--chart-3)" },
    { name: "Studio", color: "var(--muted-foreground)" },
  ],
  value,
  defaultValue = new Date(2027, 4, 10),
  onValueChange,
  now,
  className,
  ...props
}: WeekCalendarProps) {
  const [first, setFirst] = useAgentValue(value, defaultValue, onValueChange);
  const [items, setItems] = useState(events);
  const [hidden, setHidden] = useState<string[]>([]);
  const [phoneDay, setPhoneDay] = useState<number>();
  const [live, setLive] = useState<Date>();
  const [draft, setDraft] = useState<Pick<CalendarEvent, "date" | "start" | "end" | "title" | "category" | "location">>();
  const [notice, setNotice] = useState("");
  const added = useRef(0);

  // Read after mount, so the server and the first client render match.
  useEffect(() => {
    const tick = () => setLive(new Date());
    tick();
    const timer = setInterval(tick, 60_000);
    return () => clearInterval(timer);
  }, []);

  const at = now ?? live;
  const today = at ? isoDay(at) : undefined;
  const hour = at ? at.getHours() + at.getMinutes() / 60 : -1;
  const days = Array.from({ length: 7 }, (_, i) => addDays(first, i));
  const last = days[6]!;
  const open = phoneDay ?? Math.max(0, days.findIndex((day) => isoDay(day) === today));
  const shown = items.filter((event) => !hidden.includes(event.category));
  const colorOf = (name: string) => calendars.find((entry) => entry.name === name)?.color ?? "var(--muted-foreground)";
  const month = (day: Date) => day.toLocaleDateString("en-US", { month: "long" });
  const range = plainSpaces(`${month(first)} ${first.getDate()} to ${month(first) === month(last) ? "" : `${month(last)} `}${last.getDate()}, ${last.getFullYear()}`);
  const anyAllDay = days.some((day) => shown.some((event) => event.allDay && event.date === isoDay(day)));

  function commit(next: CalendarEvent[], message: string) {
    setItems(next);
    setNotice(message);
    onEventsChange?.(next);
  }
  const create = (date: string, start = "10:00") => setDraft({ date, start, end: time(Math.min(END_HOUR * 60, toMinutes(start) + 60)), title: "", category: calendars[0]?.name ?? "", location: "" });
  function save() {
    if (!draft?.title.trim()) return;
    commit([...items, { ...draft, id: `added-${++added.current}`, title: draft.title.trim(), location: draft.location?.trim() || undefined }], `${draft.title.trim()} added`);
    setDraft(undefined);
  }

  const allDayOf = (iso: string) =>
    shown
      .filter((event) => event.date === iso && event.allDay)
      .map((event) => (
        <p key={event.id} style={tint(colorOf(event.category))} className={cn("rounded-md px-2 py-1 text-xs/4 font-medium text-pretty", chip)}>
          {event.title}
        </p>
      ));

  const hourLabels = (
    <div aria-hidden className="shrink-0">
      {HOURS.map((label) => (
        <div key={label} style={{ height: ROW_HEIGHT }} className="pe-3 text-end text-xs text-muted-foreground tabular-nums">
          <span className={cn("relative -top-2", label === START_HOUR && "top-1")}>{clock(time(label * 60))}</span>
        </div>
      ))}
    </div>
  );

  const column = (day: Date) => {
    const iso = isoDay(day);
    return (
      <div key={iso} className="relative min-w-0 flex-1 border-s border-border" style={{ height: HOURS.length * ROW_HEIGHT }}>
        {HOURS.map((label) => (
          <button
            key={label}
            type="button"
            tabIndex={-1}
            aria-label={`Add an event on ${longDay(iso)} at ${clock(time(label * 60))}`}
            onClick={() => create(iso, time(label * 60))}
            style={{ height: ROW_HEIGHT }}
            className="block w-full cursor-default border-b border-border/60 transition-colors outline-none hover:bg-foreground/3"
          />
        ))}
        {iso === today && hour >= START_HOUR && hour <= END_HOUR ? (
          <div aria-hidden style={{ top: (hour - START_HOUR) * ROW_HEIGHT }} className="pointer-events-none absolute inset-x-0 z-2 h-px bg-destructive before:absolute before:-start-1 before:-top-[3.5px] before:size-2 before:rounded-full before:bg-destructive" />
        ) : null}
        {layoutDayEvents(shown.filter((event) => event.date === iso && !event.allDay)).map((event) => (
          <Popover key={event.id}>
            <PopoverTrigger
              style={{ ...tint(colorOf(event.category)), top: event.top + 1, height: event.height, insetInlineStart: `calc(${(event.col / event.cols) * 100}% + 3px)`, width: `calc(${100 / event.cols}% - 6px)` }}
              className={cn("absolute z-1 flex cursor-default flex-col overflow-hidden rounded-lg px-2 py-1.5 text-start text-xs/4 transition-[background-color] outline-none hover:bg-[color-mix(in_oklab,var(--event)_22%,var(--card))] focus-visible:outline-2 focus-visible:outline-ring data-popup-open:bg-[color-mix(in_oklab,var(--event)_26%,var(--card))]", chip)}
            >
              <span className={cn("font-medium text-pretty", event.height < 56 ? "truncate" : "line-clamp-3")}>{event.title}</span>
              <span className="truncate tabular-nums opacity-70">{clock(event.start)}</span>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-72 p-5">
              <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
                <span aria-hidden style={{ background: colorOf(event.category) }} className="size-2 rounded-full" /> {event.category}
              </p>
              <PopoverTitle className="mt-2 text-base">{event.title}</PopoverTitle>
              <p className="mt-1 tabular-nums">
                {longDay(event.date)}
                <span className="block">{clock(event.start)} to {clock(event.end)}</span>
              </p>
              {event.location ? <p className="text-muted-foreground">{event.location}</p> : null}
              {event.notes ? <p className="mt-3 text-pretty">{event.notes}</p> : null}
              {event.attendees?.length ? (
                <ul className="mt-4 grid gap-2 border-t border-border pt-4">
                  {event.attendees.map((person) => (
                    <li key={person} className="flex items-center gap-2.5"><Avatar name={person} size="sm" /> {person}</li>
                  ))}
                </ul>
              ) : null}
              <Button variant="outline" className="mt-4 w-full" onClick={() => commit(items.filter((entry) => entry.id !== event.id), `${event.title} removed`)}>
                Remove
              </Button>
            </PopoverContent>
          </Popover>
        ))}
      </div>
    );
  };

  return (
    <section data-slot="week-calendar" aria-label={heading} className={cn("flex min-h-dvh w-full flex-col bg-card text-sm [overflow-wrap:anywhere]", className)} {...props}>
      <p role="status" className="sr-only">{notice}</p>
      <header className="flex flex-wrap items-center gap-x-2 gap-y-3 border-b border-border px-4 py-4 sm:px-6">
        <h1 aria-live="polite" className="me-3 text-xl font-medium tracking-tight tabular-nums">{range}</h1>
        <div className="flex items-center">
          <Button variant="ghost" size="icon" aria-label="Previous week" onClick={() => setFirst(addDays(first, -7))}>
            <ChevronLeftIcon className="rtl:-scale-x-100" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Next week" onClick={() => setFirst(addDays(first, 7))}>
            <ChevronRightIcon className="rtl:-scale-x-100" />
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setFirst(weekStart(at ?? new Date(), first.getDay()));
              setPhoneDay(undefined);
            }}
          >
            Today
          </Button>
        </div>
        <div role="group" aria-label="Calendars" className="flex flex-wrap items-center gap-x-1 md:ms-auto md:me-3">
          {calendars.map((entry) => {
            const on = !hidden.includes(entry.name);
            return (
              <button
                key={entry.name}
                type="button"
                aria-pressed={on}
                onClick={() => setHidden(on ? [...hidden, entry.name] : hidden.filter((name) => name !== entry.name))}
                className="flex h-8 cursor-default items-center gap-2 rounded-lg px-2 text-[13px] transition-colors outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring not-aria-pressed:text-muted-foreground max-md:first:-ms-2"
              >
                <span aria-hidden style={{ background: on ? entry.color : undefined }} className="size-2.5 rounded-[3px] bg-foreground/15" />
                {entry.name}
              </button>
            );
          })}
        </div>
        <Button className="max-md:order-first max-md:ms-auto max-md:hidden" onClick={() => create(isoDay(days[open]!))}>
          <PlusIcon /> New event
        </Button>
      </header>

      <div className="md:hidden">
        <div role="group" aria-label="Day" className="grid grid-cols-7 border-b border-border px-2 py-2">
          {days.map((day, i) => (
            <button
              key={isoDay(day)}
              type="button"
              aria-pressed={i === open}
              onClick={() => setPhoneDay(i)}
              className="grid cursor-default justify-items-center gap-1 rounded-xl py-1 text-xs text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span aria-hidden>{day.toLocaleDateString("en-US", { weekday: "narrow" })}</span>
              <span className="sr-only">{day.toLocaleDateString("en-US", { weekday: "long" })}, {month(day)} </span>
              <span className={cn("grid size-9 place-items-center rounded-full text-sm text-foreground tabular-nums", isoDay(day) === today && "font-semibold", i === open && "bg-primary text-primary-foreground")}>{day.getDate()}</span>
              <span aria-hidden className={cn("size-1 rounded-full", shown.some((event) => event.date === isoDay(day)) && "bg-muted-foreground")} />
            </button>
          ))}
        </div>
        {days[open] && shown.some((event) => event.allDay && event.date === isoDay(days[open]!)) ? <div className="grid gap-1 border-b border-border px-4 py-2">{allDayOf(isoDay(days[open]!))}</div> : null}
        <div className="flex ps-4">
          {hourLabels}
          {column(days[open]!)}
        </div>
        <Button size="icon-lg" className="fixed end-4 bottom-4 z-3 rounded-full shadow-lg" aria-label="New event" onClick={() => create(isoDay(days[open]!))}>
          <PlusIcon />
        </Button>
      </div>

      <div className="flex-1 max-md:hidden">
        <div className="sticky top-0 z-3 grid grid-cols-[4.5rem_repeat(7,minmax(0,1fr))] border-b border-border bg-card">
          <span />
          {days.map((day) => (
            <div key={isoDay(day)} className="flex flex-col gap-2 border-s border-border p-1.5">
              <p className="flex items-center justify-between ps-1.5 text-[13px] text-muted-foreground">
                {day.toLocaleDateString("en-US", { weekday: "short" })}
                <span className={cn("grid size-8 place-items-center rounded-full text-base font-medium text-foreground tabular-nums", isoDay(day) === today && "bg-primary text-primary-foreground")}>{day.getDate()}</span>
              </p>
              {anyAllDay ? <div className="mt-auto grid min-h-6 gap-1">{allDayOf(isoDay(day))}</div> : null}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-[4.5rem_repeat(7,minmax(0,1fr))]">
          {hourLabels}
          {days.map(column)}
        </div>
      </div>

      <Dialog open={!!draft} onOpenChange={(next) => !next && setDraft(undefined)}>
        <DialogContent className="max-w-sm">
          {draft ? (
            <form
              method="post"
              onSubmit={(event) => {
                event.preventDefault();
                save();
              }}
            >
              <DialogHeader>
                <DialogTitle>{longDay(draft.date)}</DialogTitle>
              </DialogHeader>
              <DialogBody className="grid gap-4">
                <Field label="Title">
                  <Input autoFocus required value={draft.title} onValueChange={(title) => setDraft({ ...draft, title })} />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Starts">
                    <Select value={draft.start} options={TIMES.slice(0, -1).map((entry) => ({ value: entry, label: clock(entry) }))} onValueChange={(start) => start && setDraft({ ...draft, start, end: draft.end > start ? draft.end : time(Math.min(END_HOUR * 60, toMinutes(start) + 60)) })} />
                  </Field>
                  <Field label="Ends">
                    <Select value={draft.end} options={TIMES.filter((entry) => entry > draft.start).map((entry) => ({ value: entry, label: clock(entry) }))} onValueChange={(end) => end && setDraft({ ...draft, end })} />
                  </Field>
                  <Field label="Calendar">
                    <Select value={draft.category} options={calendars.map((entry) => ({ value: entry.name, label: entry.name }))} onValueChange={(category) => category && setDraft({ ...draft, category })} />
                  </Field>
                  <Field label="Where">
                    <Input value={draft.location} onValueChange={(location) => setDraft({ ...draft, location })} />
                  </Field>
                </div>
              </DialogBody>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
                <Button type="submit" disabled={!draft.title.trim()}>Add event</Button>
              </DialogFooter>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
