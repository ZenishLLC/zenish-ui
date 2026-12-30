"use client";

import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, ClockIcon, MapPinIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { type ComponentProps, useEffect, useMemo, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Select } from "@/components/ui/select";
import { useAgentValue } from "@/hooks/use-agent-value";
import { addDays, isoDay, weekStart } from "@/lib/date";
import { cn } from "@/lib/utils";

export type CalendarCategory = "Client" | "Studio" | "Site" | "Deadline";
export type CalendarEvent = {
  id: string;
  date: string;
  start: string;
  end: string;
  title: string;
  category: CalendarCategory;
  location?: string;
  attendees?: string[];
  notes?: string;
  allDay?: boolean;
};

export type WeekCalendarProps = Omit<
  ComponentProps<"section">,
  "heading" | "events" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  /** Supports rich CalendarEvent items or legacy [date, time, title] tuples. */
  events?: (CalendarEvent | [string, string, string])[];
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (next: Date) => void;
  /** Fixes the current time, for previews and tests. Follows the clock when left out. */
  now?: Date;
};

const START_HOUR = 8;
const END_HOUR = 18;
const ROW_HEIGHT = 56;
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);

const defaultEvents: CalendarEvent[] = [
  { id: "ad-1", date: "2027-05-10", start: "00:00", end: "23:59", title: "Permit review window · Civic Annex", category: "Deadline", allDay: true, notes: "City planning feedback due before 17:00." },
  { id: "ad-2", date: "2027-05-12", start: "00:00", end: "23:59", title: "Eastside timber sample delivery", category: "Site", allDay: true, location: "Receiving bay" },
  { id: "ev-1", date: "2027-05-10", start: "09:00", end: "10:30", title: "Structural brief · Oakview Library", category: "Client", location: "Studio Room A", attendees: ["Mina Sato", "Callum Reid", "Tessa Ward"], notes: "Walk through roof truss span updates." },
  { id: "ev-2", date: "2027-05-10", start: "09:30", end: "11:00", title: "Acoustic modeling check-in", category: "Studio", location: "Call link", attendees: ["Ravi Patel", "Mina Sato"], notes: "Compare timber baffle absorption charts." },
  { id: "ev-3", date: "2027-05-11", start: "10:00", end: "11:30", title: "Site walkthrough · Mercer Loft", category: "Site", location: "410 Larkmoor St", attendees: ["Callum Reid", "Nora Hayes"], notes: "Bring laser measure and window schedule." },
  { id: "ev-4", date: "2027-05-11", start: "13:30", end: "15:00", title: "Client materials sign-off", category: "Client", location: "Sample table", attendees: ["Mina Sato", "Nora Hayes", "Daniel Osei"], notes: "Confirm terrazzo and cedar finish samples." },
  { id: "ev-5", date: "2027-05-12", start: "09:00", end: "10:00", title: "Weekly studio standup", category: "Studio", location: "Main studio", attendees: ["Mina Sato", "Callum Reid", "Ravi Patel", "Nora Hayes"] },
  { id: "ev-6", date: "2027-05-12", start: "11:00", end: "12:30", title: "Facade daylight review", category: "Studio", location: "Studio Room B", attendees: ["Ravi Patel", "Tessa Ward"] },
  { id: "ev-7", date: "2027-05-12", start: "11:30", end: "13:00", title: "Contractor bid Q&A", category: "Client", location: "Studio Room A", attendees: ["Callum Reid", "Daniel Osei"] },
  { id: "ev-8", date: "2027-05-13", start: "10:00", end: "11:30", title: "Lighting fixture spec check", category: "Studio", location: "Studio Room B", attendees: ["Ravi Patel", "Nora Hayes"] },
  { id: "ev-8b", date: "2027-05-13", start: "14:00", end: "16:00", title: "Zoning board prep session", category: "Deadline", location: "Studio Room A", attendees: ["Mina Sato", "Callum Reid", "Tessa Ward"], notes: "Finalize elevation boards and sightline slides." },
  { id: "ev-9", date: "2027-05-14", start: "10:30", end: "12:00", title: "Landscape grading alignment", category: "Site", location: "Call link", attendees: ["Nora Hayes", "Ravi Patel"] },
  { id: "ev-10", date: "2027-05-14", start: "15:00", end: "16:30", title: "Studio crit & archive review", category: "Studio", location: "Pin-up wall", attendees: ["Mina Sato", "Callum Reid", "Ravi Patel", "Nora Hayes"] },
  { id: "ev-11", date: "2027-05-15", start: "10:00", end: "11:30", title: "Open house · Mercer Loft", category: "Site", location: "410 Larkmoor St", attendees: ["Callum Reid", "Mina Sato"] },
];

const categoryStyle: Record<CalendarCategory, { surface: string; badge: "brand" | "success" | "warning" | "neutral" }> = {
  Client: { surface: "border-brand/35 bg-brand/10 text-foreground", badge: "brand" },
  Studio: { surface: "border-border bg-tray text-foreground", badge: "neutral" },
  Site: { surface: "border-success/35 bg-success/12 text-foreground", badge: "success" },
  Deadline: { surface: "border-chart-3/45 bg-chart-3/18 text-foreground", badge: "warning" },
};

function toMinutes(time: string) {
  const [h = 9, m = 0] = time.split(":").map(Number);
  return h * 60 + m;
}

function formatHour(hour: number) {
  return `${String(hour).padStart(2, "0")}:00`;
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

export function WeekCalendar({
  heading = "Solstice Studio schedule",
  events: providedEvents,
  value,
  defaultValue = new Date(2027, 4, 10),
  onValueChange,
  now,
  className,
  ...rest
}: WeekCalendarProps) {
  const initialEvents = useMemo<CalendarEvent[]>(() => {
    if (!providedEvents) return defaultEvents;
    return providedEvents.map((entry, idx) =>
      Array.isArray(entry)
        ? { id: `legacy-${idx}`, date: entry[0], start: entry[1], end: formatHour(Math.min(END_HOUR, Number(entry[1].split(":")[0]) + 1)), title: entry[2], category: "Studio" }
        : entry,
    );
  }, [providedEvents]);

  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [items, setItems] = useState<CalendarEvent[]>(initialEvents);
  const [category, setCategory] = useState<string>("all");
  const [phoneDayIndex, setPhoneDayIndex] = useState<number>();
  const [live, setLive] = useState<Date>();
  const [zone, setZone] = useState("");
  const added = useRef(0);
  const [draft, setDraft] = useState<{ date: string; start: string; end: string; title: string; category: CalendarCategory; location: string } | null>(null);
  const [notice, setNotice] = useState("");

  // Read after mount, so the server and the first client render match.
  useEffect(() => {
    setZone(new Intl.DateTimeFormat("en-US", { timeZoneName: "shortOffset" }).formatToParts(new Date()).find((part) => part.type === "timeZoneName")?.value ?? "");
    const tick = () => setLive(new Date());
    tick();
    const timer = setInterval(tick, 60_000);
    return () => clearInterval(timer);
  }, []);
  const clock = now ?? live;
  const today = clock ? isoDay(clock) : undefined;

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(current, i)), [current]);
  const phoneIndex = phoneDayIndex ?? Math.max(0, days.findIndex((day) => isoDay(day) === today));
  const filtered = useMemo(() => items.filter((e) => category === "all" || e.category === category), [items, category]);

  function openCreate(date: string, hour: number) {
    setDraft({
      date,
      start: formatHour(hour),
      end: formatHour(Math.min(END_HOUR, hour + 1)),
      title: "",
      category: "Client",
      location: "Studio Room A",
    });
  }

  function saveDraft() {
    if (!draft || !draft.title.trim()) return;
    const created: CalendarEvent = {
      id: `added-${++added.current}`,
      date: draft.date,
      start: draft.start,
      end: draft.end,
      title: draft.title.trim(),
      category: draft.category,
      location: draft.location.trim() || undefined,
      attendees: ["Mina Sato"],
    };
    setItems((prev) => [...prev, created]);
    setNotice(`Added ${created.title} on ${created.date} at ${created.start}`);
    setDraft(null);
  }

  function removeEvent(id: string, title: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setNotice(`Removed ${title}`);
  }

  const weekLabel = `${days[0]!.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${days[6]!.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
  const hour = clock ? clock.getHours() + clock.getMinutes() / 60 : 0;
  const nowTop = hour >= START_HOUR && hour <= END_HOUR ? (hour - START_HOUR) * ROW_HEIGHT : undefined;

  const renderDayColumn = (day: Date, fullWidth?: boolean) => {
    const dayIso = isoDay(day);
    const timed = layoutDayEvents(filtered.filter((e) => e.date === dayIso && !e.allDay));
    return (
      <div
        key={dayIso}
        data-day={dayIso}
        className={cn("relative border-s border-border bg-card", fullWidth ? "flex-1" : "min-w-0")}
        style={{ height: HOURS.length * ROW_HEIGHT }}
      >
        {HOURS.map((hour) => (
          <button
            key={hour}
            type="button"
            aria-label={`Add event on ${dayIso} at ${formatHour(hour)}`}
            onClick={() => openCreate(dayIso, hour)}
            className="block w-full border-b border-border/70 text-start transition-colors outline-none hover:bg-brand/4 focus-visible:bg-brand/8"
            style={{ height: ROW_HEIGHT }}
          />
        ))}

        {nowTop !== undefined && dayIso === today ? (
          <div aria-hidden style={{ top: nowTop }} className="pointer-events-none absolute inset-x-0 z-20 flex items-center">
            <span className="-ms-1 size-2 rounded-full bg-brand" />
            <span className="h-[1.5px] flex-1 bg-brand" />
          </div>
        ) : null}

        {timed.map((ev) => {
          const style = categoryStyle[ev.category];
          return (
            <Popover key={ev.id}>
              <PopoverTrigger
                data-event-id={ev.id}
                data-cols={ev.cols}
                data-col={ev.col}
                style={{
                  top: ev.top + 1,
                  height: ev.height,
                  insetInlineStart: `calc(${(ev.col / ev.cols) * 100}% + 2px)`,
                  width: `calc(${100 / ev.cols}% - 4px)`,
                }}
                className={cn(
                  "absolute z-10 flex flex-col overflow-hidden rounded-lg border px-2 py-1 text-start text-xs shadow-2xs transition-shadow outline-none hover:shadow-sm focus-visible:outline-2 focus-visible:outline-ring",
                  style.surface,
                )}
              >
                <span className="truncate font-medium leading-4">{ev.title}</span>
                <span className="truncate text-[11px] text-foreground/80 tabular-nums">
                  {ev.start}–{ev.end}
                </span>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-76">
                <div className="flex items-start justify-between gap-2">
                  <PopoverTitle>{ev.title}</PopoverTitle>
                  <Badge tone={style.badge} size="sm">{ev.category}</Badge>
                </div>
                <PopoverDescription className="mt-1 flex items-center gap-1.5 tabular-nums">
                  <ClockIcon className="size-3.5" aria-hidden />
                  {ev.date} · {ev.start} – {ev.end}
                </PopoverDescription>
                {ev.location ? (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPinIcon className="size-3.5 shrink-0" aria-hidden />
                    {ev.location}
                  </p>
                ) : null}
                {ev.notes ? <p className="mt-2.5 text-[13px]/5 text-foreground/85">{ev.notes}</p> : null}
                {ev.attendees?.length ? (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {ev.attendees.map((person) => (
                      <span key={person} className="inline-flex items-center gap-1 rounded-full bg-tray py-0.5 ps-0.5 pe-2 text-xs">
                        <Avatar name={person} size="xs" />
                        {person.split(" ")[0]}
                      </span>
                    ))}
                  </div>
                ) : null}
                <div className="mt-4 flex justify-end border-t border-border pt-3">
                  <Button variant="destructive-soft" size="xs" onClick={() => removeEvent(ev.id, ev.title)}>
                    <Trash2Icon /> Remove event
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          );
        })}
      </div>
    );
  };

  const phoneDay = days[phoneIndex]!;
  const phoneDayIso = isoDay(phoneDay);
  const phoneAllDay = filtered.filter((e) => e.date === phoneDayIso && e.allDay);

  return (
    <section
      data-slot="week-calendar"
      className={cn("flex min-h-dvh w-full flex-col bg-background text-sm [overflow-wrap:anywhere]", className)}
      {...rest}
    >
      <p role="status" className="sr-only">
        {notice}
      </p>

      <header className="sticky top-0 z-30 flex flex-wrap items-center gap-2.5 border-b border-border bg-background/90 px-4 py-3.5 backdrop-blur-lg sm:px-6">
        <div className="flex items-center gap-2">
          <CalendarIcon className="size-4 text-muted-foreground" aria-hidden />
          <h1 className="text-base font-medium tracking-tight">{heading}</h1>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm" aria-label="Previous week" onClick={() => change(addDays(current, -7))}>
            <ChevronLeftIcon className="rtl:-scale-x-100" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => {
              change(weekStart(clock ?? new Date(), current.getDay()));
              setPhoneDayIndex(undefined);
            }}>
            Today
          </Button>
          <Button variant="outline" size="icon-sm" aria-label="Next week" onClick={() => change(addDays(current, 7))}>
            <ChevronRightIcon className="rtl:-scale-x-100" />
          </Button>
        </div>
        <p aria-live="polite" className="text-[13px] font-medium text-muted-foreground tabular-nums">
          {weekLabel}
        </p>

        <div className="ms-auto flex flex-wrap items-center gap-2">
          <div className="hidden items-center gap-1 sm:flex" role="group" aria-label="Filter calendar">
            {(["all", "Client", "Studio", "Site", "Deadline"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={category === cat}
                onClick={() => setCategory(cat)}
                className={cn(
                  "h-7 rounded-full px-2.5 text-xs font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                  category === cat ? "bg-primary text-primary-foreground" : "bg-tray text-muted-foreground hover:text-foreground",
                )}
              >
                {cat === "all" ? "All" : cat}
              </button>
            ))}
          </div>
          <Button size="sm" onClick={() => openCreate(isoDay(days[phoneIndex]!), 10)}>
            <PlusIcon /> New event
          </Button>
        </div>
      </header>

      {/* Phone day switcher (<md) */}
      <div className="flex flex-col md:hidden">
        <div className="grid grid-cols-7 gap-1 border-b border-border bg-card px-2 py-2" role="tablist" aria-label="Select day">
          {days.map((day, idx) => {
            const dayIso = isoDay(day);
            const hasEvents = filtered.some((e) => e.date === dayIso);
            const active = idx === phoneIndex;
            return (
              <button
                key={dayIso}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPhoneDayIndex(idx)}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-xs outline-none focus-visible:outline-2 focus-visible:outline-ring",
                  active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent",
                )}
              >
                <span>{day.toLocaleDateString("en-US", { weekday: "narrow" })}</span>
                <span className="text-sm font-medium tabular-nums">{day.getDate()}</span>
                <span className={cn("size-1 rounded-full", hasEvents ? (active ? "bg-primary-foreground" : "bg-brand") : "bg-transparent")} />
              </button>
            );
          })}
        </div>

        {phoneAllDay.length ? (
          <div className="flex flex-col gap-1 border-b border-border bg-tray px-3 py-2">
            <span className="text-[11px] font-medium text-muted-foreground">All day</span>
            {phoneAllDay.map((ev) => (
              <div key={ev.id} className={cn("rounded-lg border px-2.5 py-1 text-xs font-medium", categoryStyle[ev.category].surface)}>
                {ev.title}
              </div>
            ))}
          </div>
        ) : null}

        <div className="flex bg-card">
          <div className="w-13 shrink-0 bg-background">
            {HOURS.map((hour) => (
              <div key={hour} style={{ height: ROW_HEIGHT }} className="pe-2 pt-1 text-end text-[11px] text-muted-foreground tabular-nums">
                {formatHour(hour)}
              </div>
            ))}
          </div>
          {renderDayColumn(phoneDay, true)}
        </div>
      </div>

      {/* Desktop 7-day grid (md+) */}
      <div className="hidden flex-1 flex-col md:flex">
        <div className="grid grid-cols-[4rem_repeat(7,minmax(0,1fr))] border-b border-border bg-card">
          <div className="p-2 text-end text-[11px] text-muted-foreground">{zone}</div>
          {days.map((day) => (
            <div key={isoDay(day)} className="border-s border-border px-2.5 py-2">
              <p className="text-xs text-muted-foreground">{day.toLocaleDateString("en-US", { weekday: "short" })}</p>
              <p className={cn("mt-0.5 inline-flex size-7 items-center justify-center rounded-full text-sm font-medium tabular-nums", isoDay(day) === today && "bg-brand text-brand-foreground")}>
                {day.getDate()}
              </p>
            </div>
          ))}
        </div>

        {/* All-day row */}
        <div className="grid grid-cols-[4rem_repeat(7,minmax(0,1fr))] border-b border-border bg-tray/70">
          <div className="flex items-center justify-end pe-2.5 text-[11px] text-muted-foreground">All day</div>
          {days.map((day) => {
            const dayIso = isoDay(day);
            const allDayItems = filtered.filter((e) => e.date === dayIso && e.allDay);
            return (
              <div key={dayIso} className="flex min-h-9 flex-col gap-1 border-s border-border p-1">
                {allDayItems.map((ev) => (
                  <div key={ev.id} className={cn("truncate rounded-md border px-2 py-0.5 text-xs font-medium", categoryStyle[ev.category].surface)}>
                    {ev.title}
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        {/* Time grid */}
        <div className="grid flex-1 grid-cols-[4rem_repeat(7,minmax(0,1fr))]">
          <div className="bg-background">
            {HOURS.map((hour) => (
              <div key={hour} style={{ height: ROW_HEIGHT }} className="pe-2.5 pt-1 text-end text-[11px] text-muted-foreground tabular-nums">
                {formatHour(hour)}
              </div>
            ))}
          </div>
          {days.map((day) => renderDayColumn(day))}
        </div>
      </div>

      {/* Create event dialog */}
      <Dialog open={!!draft} onOpenChange={(open) => !open && setDraft(null)}>
        <DialogContent className="max-w-sm">
          <form
            method="post"
            onSubmit={(event) => {
              event.preventDefault();
              saveDraft();
            }}
          >
            <DialogHeader>
              <DialogTitle>New schedule event</DialogTitle>
              <DialogDescription>Add a session to {draft?.date}.</DialogDescription>
            </DialogHeader>
            {draft ? (
              <DialogBody>
                <Field label="Event title">
                  <Input
                    autoFocus
                    required
                    placeholder="Design review"
                    value={draft.title}
                    onValueChange={(title) => setDraft({ ...draft, title })}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Start time">
                    <Select
                      value={draft.start}
                      onValueChange={(start) => start && setDraft({ ...draft, start, end: draft.end > start ? draft.end : formatHour(Number(start.slice(0, 2)) + 1) })}
                      options={HOURS.map((h) => ({ value: formatHour(h), label: formatHour(h) }))}
                    />
                  </Field>
                  <Field label="End time">
                    <Select
                      value={draft.end}
                      onValueChange={(end) => end && setDraft({ ...draft, end })}
                      options={HOURS.map((h) => formatHour(h + 1)).filter((end) => end > draft.start).map((end) => ({ value: end, label: end }))}
                    />
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Calendar">
                    <Select
                      value={draft.category}
                      onValueChange={(cat) => cat && setDraft({ ...draft, category: cat as CalendarCategory })}
                      options={[
                        { value: "Client", label: "Client" },
                        { value: "Studio", label: "Studio" },
                        { value: "Site", label: "Site" },
                        { value: "Deadline", label: "Deadline" },
                      ]}
                    />
                  </Field>
                  <Field label="Location">
                    <Input value={draft.location} onValueChange={(location) => setDraft({ ...draft, location })} />
                  </Field>
                </div>
              </DialogBody>
            ) : null}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDraft(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!draft?.title.trim()}>
                Create event
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
