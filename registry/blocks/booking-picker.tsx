"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { type ComponentProps, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAgentValue } from "@/hooks/use-agent-value";
import { plainSpaces } from "@/lib/date";
import { cn } from "@/lib/utils";

export type Booking = { start: Date; minutes: number; name: string; email: string; notes: string };

export type BookingPickerProps = Omit<ComponentProps<"section">, "defaultValue"> & {
  heading?: string;
  description?: string;
  host?: { name: string; role: string; src?: string };
  minDate?: Date;
  /** Where the host works. `slots` are in this zone. */
  zone?: string;
  /** Free times on the chosen day, such as "09:30". */
  slots?: string[];
  /** Lengths to choose from, in minutes. */
  lengths?: number[];
  /** Zones people can read the times in. */
  zones?: { value: string; label: string }[];
  /** Throw when the time is gone, and people can choose another. */
  onBook?: (booking: Booking) => void | Promise<void>;
  /** The chosen day. */
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (next: Date) => void;
};

/** Minutes between a zone and UTC at one moment. */
function offset(at: number, zone: string) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(at).map((part) => [part.type, Number(part.value)]));
  return (Date.UTC(parts.year!, parts.month! - 1, parts.day, parts.hour, parts.minute) - Math.floor(at / 60_000) * 60_000) / 60_000;
}
/** The moment a clock in `zone` shows this day and time. */
function moment(day: Date, time: string, zone: string) {
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  const guess = Date.UTC(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute);
  return new Date(guess - offset(guess - offset(guess, zone) * 60_000, zone) * 60_000);
}

export function BookingPicker({
  heading = "Talk through your kitchen",
  description = "Tell us how you cook and what has to stay. Have a few photos and rough sizes ready.",
  host = { name: "Claire Lindholm", role: "Lindholm Kitchens" },
  minDate,
  zone = "America/Los_Angeles",
  slots = ["09:00", "09:30", "10:30", "11:00", "13:30", "14:30", "16:00"],
  lengths = [15, 30, 60],
  zones = [
    { value: "America/Los_Angeles", label: "Los Angeles" },
    { value: "America/New_York", label: "New York" },
    { value: "Europe/London", label: "London" },
    { value: "Asia/Tokyo", label: "Tokyo" },
  ],
  onBook,
  value,
  defaultValue = minDate ?? new Date(2027, 4, 12),
  onValueChange,
  className,
  ...props
}: BookingPickerProps) {
  const [day, setDay] = useAgentValue(value, defaultValue, onValueChange);
  const [minutes, setMinutes] = useState(lengths[1] ?? lengths[0] ?? 30);
  const [viewZone, setViewZone] = useState(zone);
  const [slot, setSlot] = useState(slots[1] ?? slots[0] ?? "");
  const [step, setStep] = useState<"pick" | "details" | "done">("pick");
  const [guest, setGuest] = useState({ name: "", email: "", notes: "" });
  const [error, setError] = useState<{ field?: "name" | "email"; text: string }>();
  const [busy, setBusy] = useState(false);

  const start = moment(day, slot, zone);
  const clock = (at: Date) => plainSpaces(at.toLocaleTimeString("en-US", { timeZone: viewZone, hour: "numeric", minute: "2-digit" }));
  const date = (at: Date) => at.toLocaleDateString("en-US", { timeZone: viewZone, weekday: "long", month: "long", day: "numeric" });
  const zoneName = zones.find((entry) => entry.value === viewZone)?.label ?? viewZone;
  const change = (key: keyof typeof guest) => (next: string) => {
    setGuest((current) => ({ ...current, [key]: next }));
    setError(undefined);
  };

  async function book() {
    if (!guest.name.trim()) return setError({ field: "name", text: "Enter your name." });
    if (!/^\S+@\S+\.\S+$/.test(guest.email.trim())) return setError({ field: "email", text: "Enter a full email address." });
    setBusy(true);
    try {
      await onBook?.({ start, minutes, name: guest.name.trim(), email: guest.email.trim(), notes: guest.notes.trim() });
      setStep("done");
    } catch {
      setError({ text: "Someone just took that time. Go back and choose another." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section data-slot="booking-picker" className={cn("grid min-h-dvh w-full place-items-center px-4 py-8 text-sm [overflow-wrap:anywhere] sm:px-6", className)} {...props}>
      <Card className="w-full max-w-5xl md:grid md:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="flex flex-col p-6 border-border max-md:border-b md:border-e md:p-7">
          <div className="flex items-center gap-3">
            <Avatar name={host.name} src={host.src} size="lg" />
            <p>
              <span className="block font-medium">{host.name}</span>
              <span className="block text-[13px] text-muted-foreground">{host.role}</span>
            </p>
          </div>
          <h1 className="mt-6 text-xl font-medium tracking-tight text-balance">{heading}</h1>
          <p className="mt-2 text-pretty text-muted-foreground">{description}</p>
          {step === "pick" ? (
            <div className="mt-6 grid gap-5 md:mt-auto md:pt-8">
              <Field label="How long">
                <SegmentedControl aria-label="How long" value={String(minutes)} onValueChange={(next) => setMinutes(Number(next))} options={lengths.map((length) => ({ value: String(length), label: `${length} min` }))} />
              </Field>
              <Field label="Show times for">
                <Select aria-label="Show times for" value={viewZone} onValueChange={(next) => setViewZone(next ?? zone)} options={zones} />
              </Field>
            </div>
          ) : (
            <dl className="mt-6 grid gap-1 border-t border-border pt-5 md:mt-8">
              <dt className="sr-only">When</dt>
              <dd className="font-medium">{date(start)}</dd>
              <dd className="tabular-nums">{clock(start)} to {clock(new Date(start.getTime() + minutes * 60_000))}</dd>
              <dd className="text-muted-foreground">{zoneName} time</dd>
            </dl>
          )}
        </div>

        {step === "pick" ? (
          <div className="grid gap-x-8 gap-y-6 p-6 sm:grid-cols-[auto_minmax(0,1fr)] md:p-7">
            <Calendar className="mx-auto self-start" min={minDate} value={day} onValueChange={setDay} />
            <div className="flex min-w-0 flex-col">
              <h2 className="mb-3 font-medium">{day.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</h2>
              <RadioGroup aria-label="Free times" value={slot} onValueChange={(next) => setSlot(next as string)} className="grid grid-cols-2 gap-2">
                {slots.map((entry) => {
                  const at = moment(day, entry, zone);
                  const otherDay = at.toLocaleDateString("en-US", { timeZone: viewZone }) !== day.toLocaleDateString("en-US");
                  return (
                    <Radio.Root
                      key={entry}
                      value={entry}
                      className="flex h-10 cursor-default items-center justify-center gap-1.5 rounded-xl border border-input tabular-nums transition-[background-color,color,border-color] duration-150 outline-none hover:border-foreground/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground"
                    >
                      {clock(at)}
                      {otherDay ? <span className="text-xs opacity-75">{at.toLocaleDateString("en-US", { timeZone: viewZone, weekday: "short" })}</span> : null}
                    </Radio.Root>
                  );
                })}
              </RadioGroup>
              <Button size="lg" className="mt-6" disabled={!slot || !!(minDate && day < minDate)} onClick={() => setStep("details")}>
                Continue with {clock(start)}
              </Button>
            </div>
          </div>
        ) : step === "details" ? (
          <form
            method="post"
            noValidate
            className="grid content-start gap-4 p-6 md:p-7"
            onSubmit={(event) => {
              event.preventDefault();
              if (!busy) void book();
            }}
          >
            <h2 className="text-base font-medium">Who is coming?</h2>
            <Field label="Your name" error={error?.field === "name" ? error.text : undefined}>
              <Input autoFocus inputSize="lg" autoComplete="name" value={guest.name} onValueChange={change("name")} />
            </Field>
            <Field label="Email" error={error?.field === "email" ? error.text : undefined}>
              <Input inputSize="lg" type="email" autoComplete="email" value={guest.email} onValueChange={change("email")} />
            </Field>
            <Field label="Anything we should know?">
              <Textarea rows={3} value={guest.notes} onChange={(event) => change("notes")(event.target.value)} />
            </Field>
            {error && !error.field ? <p role="alert" className="text-[13px] text-destructive">{error.text}</p> : null}
            <div className="mt-2 flex justify-between gap-2">
              <Button variant="ghost" size="lg" className="-ms-4" onClick={() => setStep("pick")}>Back</Button>
              <Button type="submit" size="lg" loading={busy}>Confirm booking</Button>
            </div>
          </form>
        ) : (
          <div role="status" className="grid content-center p-6 md:p-10">
            <h2 className="text-3xl font-medium tracking-tight text-balance">See you on {date(start).split(",")[0]}</h2>
            <p className="mt-3 max-w-sm text-base/7 text-pretty text-muted-foreground">
              We sent the details to <span className="text-foreground">{guest.email}</span>. You can move or cancel from there.
            </p>
          </div>
        )}
      </Card>
    </section>
  );
}
