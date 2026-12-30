"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { ArrowLeftIcon, CalendarCheckIcon, ClockIcon, GlobeIcon, VideoIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

const firstDay = new Date(2027, 4, 12);

export type BookingPickerProps = Omit<
  ComponentProps<"section">,
  "heading" | "minDate" | "zone" | "slots" | "onBook" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  hostName?: string;
  hostRole?: string;
  minDate?: Date;
  zone?: string;
  slots?: string[];
  onBook?: (date: Date, time: string) => void | Promise<void>;
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (next: Date) => void;
};

const defaultSlots = ["09:00", "09:30", "10:30", "11:00", "13:30", "14:30", "16:00"];
const zones = [
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "Europe/London", label: "London (BST)" },
  { value: "Asia/Tokyo", label: "Tokyo (JST)" },
];

export function BookingPicker({
  heading = "Architecture review call",
  hostName = "Claire Lindholm",
  hostRole = "Principal Solutions Architect · Cedar Advisory",
  minDate,
  zone = "America/Los_Angeles",
  slots = defaultSlots,
  onBook,
  value,
  defaultValue = minDate ?? firstDay,
  onValueChange,
  className,
  ...rest
}: BookingPickerProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [duration, setDuration] = useState("30");
  const [timezone, setTimezone] = useState(zones.some((z) => z.value === zone) ? zone : "America/Los_Angeles");
  const [time, setTime] = useState(slots[1] ?? slots[0] ?? "");
  const [step, setStep] = useState<"pick" | "confirm" | "done">("pick");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestNotes, setGuestNotes] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const dateText = current.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  const zoneLabel = zones.find((z) => z.value === timezone)?.label ?? zone;

  async function confirmBooking() {
    if (!guestName.trim()) {
      setError("Enter your name to confirm the booking.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(guestEmail.trim())) {
      setError("Enter a valid email address for the calendar invite.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onBook?.(current, time);
      setStep("done");
    } catch {
      setError("That slot was just taken. Choose another time and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      data-slot="booking-picker"
      className={cn("flex min-h-dvh w-full items-center justify-center bg-background px-4 py-8 text-sm [overflow-wrap:anywhere] sm:px-6", className)}
      {...rest}
    >
      <Card className="w-full max-w-4xl overflow-hidden">
        <div className="grid md:grid-cols-[17.5rem_minmax(0,1fr)]">
          {/* Host & session summary rail */}
          <aside className="flex flex-col gap-5 border-b border-border bg-tray/60 p-5 md:border-e md:border-b-0">
            <div className="flex items-center gap-3">
              <Avatar name={hostName} size="md" />
              <div className="min-w-0">
                <p className="truncate font-medium">{hostName}</p>
                <p className="truncate text-xs text-muted-foreground">{hostRole}</p>
              </div>
            </div>

            <div>
              <h1 className="text-lg font-medium tracking-tight">{heading}</h1>
              <p className="mt-1.5 text-xs/5 text-muted-foreground">
                Walk through your deployment topology, security requirements and migration timeline.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-muted-foreground">Duration</span>
              <SegmentedControl
                size="sm"
                aria-label="Meeting duration"
                value={duration}
                onValueChange={setDuration}
                options={[
                  { value: "15", label: "15m" },
                  { value: "30", label: "30m" },
                  { value: "60", label: "60m" },
                ]}
              />
            </div>

            <div className="flex flex-col gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-2"><ClockIcon className="size-3.5" aria-hidden /> {duration} minutes</span>
              <span className="inline-flex items-center gap-2"><VideoIcon className="size-3.5" aria-hidden /> Video link sent on confirm</span>
            </div>

            <div className="mt-auto flex flex-col gap-1.5 border-t border-border pt-4">
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <GlobeIcon className="size-3.5" aria-hidden /> Time zone
              </span>
              <Select
                size="sm"
                aria-label="Time zone"
                value={timezone}
                onValueChange={(next) => next && setTimezone(next)}
                options={zones}
              />
            </div>
          </aside>

          {/* Right interactive area */}
          <div className="p-5 sm:p-6">
            {step === "pick" ? (
              <div className="grid gap-6 lg:grid-cols-[auto_minmax(0,1fr)]">
                <div className="flex flex-col items-center">
                  <Calendar
                    min={minDate}
                    value={current}
                    onValueChange={(d) => {
                      change(d);
                      setError("");
                    }}
                  />
                </div>
                <div className="flex min-w-0 flex-col gap-3">
                  <div>
                    <h2 className="text-[13px] font-medium">{dateText}</h2>
                    <p className="text-xs text-muted-foreground">{zoneLabel}</p>
                  </div>
                  <RadioGroup aria-label="Available times" value={time} onValueChange={(next) => setTime(next as string)} className="grid grid-cols-2 gap-2">
                    {slots.map((slot) => {
                      const active = time === slot;
                      return (
                        <Radio.Root
                          key={slot}
                          value={slot}
                          className={cn(
                            "grid h-9 cursor-default place-items-center rounded-lg border text-[13px] font-medium tabular-nums transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                            active
                              ? "border-brand bg-brand/10 text-brand shadow-[0_0_0_1px_var(--brand)]"
                              : "border-border bg-card text-foreground hover:border-foreground/25",
                          )}
                        >
                          {slot}
                        </Radio.Root>
                      );
                    })}
                  </RadioGroup>
                  <Button
                    className="mt-auto w-full"
                    disabled={!time || Boolean(minDate && current < minDate)}
                    onClick={() => setStep("confirm")}
                  >
                    Continue with {time}
                  </Button>
                </div>
              </div>
            ) : step === "confirm" ? (
              <form
                method="post"
                noValidate
                className="flex flex-col gap-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  void confirmBooking();
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setStep("pick")}>
                    <ArrowLeftIcon className="rtl:-scale-x-100" /> Change time
                  </Button>
                  <Badge tone="brand">{duration} min · {time}</Badge>
                </div>

                <div className="rounded-xl bg-tray px-3.5 py-2.5 text-xs">
                  <p className="font-medium text-foreground">{dateText} at {time}</p>
                  <p className="text-muted-foreground">{zoneLabel}</p>
                </div>

                <Field label="Your name">
                  <Input
                    autoFocus
                    autoComplete="name"
                    placeholder="Jordan Patel"
                    value={guestName}
                    onValueChange={(next) => { setGuestName(next); setError(""); }}
                  />
                </Field>
                <Field label="Work email">
                  <Input
                    type="email"
                    autoComplete="email"
                    placeholder="jordan@company.example"
                    value={guestEmail}
                    onValueChange={(next) => { setGuestEmail(next); setError(""); }}
                  />
                </Field>
                <Field label="Topics to cover (optional)">
                  <Textarea
                    rows={2}
                    placeholder="Share links or questions ahead of the call..."
                    value={guestNotes}
                    onChange={(event) => setGuestNotes(event.target.value)}
                  />
                </Field>

                {error ? <p role="alert" className="text-xs text-destructive">{error}</p> : null}

                <div className="flex justify-end gap-2 pt-1">
                  <Button type="button" variant="outline" onClick={() => setStep("pick")}>Back</Button>
                  <Button type="submit" loading={busy}>Confirm booking</Button>
                </div>
              </form>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-4 py-8 text-center" role="status">
                <span className="grid size-12 place-items-center rounded-full bg-success/12 text-success">
                  <CalendarCheckIcon className="size-6" aria-hidden />
                </span>
                <div>
                  <h2 className="text-lg font-medium tracking-tight">Booking confirmed</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Calendar invitation sent to <span className="font-medium text-foreground">{guestEmail}</span>
                  </p>
                </div>
                <div className="w-full max-w-xs rounded-xl border border-border bg-tray/60 p-3.5 text-start text-xs">
                  <p className="font-medium text-foreground">{heading} ({duration} min)</p>
                  <p className="mt-1 text-muted-foreground">{dateText} · {time}</p>
                  <p className="text-muted-foreground">{zoneLabel}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setStep("pick");
                    setGuestName("");
                    setGuestEmail("");
                    setGuestNotes("");
                  }}
                >
                  Schedule another session
                </Button>
              </div>
            )}
          </div>
        </div>
      </Card>
    </section>
  );
}
