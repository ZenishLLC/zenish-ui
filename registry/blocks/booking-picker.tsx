"use client";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { RadioGroup } from "@/components/ui/radio-group";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { type ComponentProps, useState } from "react";
const firstDay = new Date(2027, 4, 10);
export type BookingPickerProps = Omit<
  ComponentProps<"section">,
  "heading" | "minDate" | "zone" | "slots" | "onBook" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  minDate?: Date;
  zone?: string;
  slots?: string[];
  onBook?: (date: Date, time: string) => void | Promise<void>;
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (next: Date) => void;
};
export function BookingPicker({
  heading = "Book a press check",
  minDate,
  zone = "Pacific time",
  slots = ["09:00", "10:30", "13:00", "15:30"],
  onBook,
  value,
  defaultValue = minDate ?? firstDay,
  onValueChange,
  className,
  ...rest
}: BookingPickerProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [time, setTime] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  return (
    <section
      data-slot="booking-picker"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-3xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <div inert={busy} className="mt-7 grid items-start gap-8 md:grid-cols-2">
        <Calendar
          className="mx-auto"
          min={minDate}
          value={current}
          onValueChange={(d) => {
            change(d);
            setTime("");
            setStatus("");
          }}
        />
        <div className="grid gap-4">
          <h3 className="font-medium">
            {current.toLocaleDateString("en-US", { dateStyle: "medium" })} · {zone}
          </h3>
          {slots.length ? (
            <RadioGroup
              aria-label="Time"
              variant="cards"
              options={slots.map((label) => ({ label, value: label }))}
              value={time}
              onValueChange={(v) => {
                setTime(v);
                setStatus("");
              }}
            />
          ) : (
            <p>No appointments available.</p>
          )}
          <Button
            disabled={Boolean(minDate && current < minDate) || !slots.includes(time) || status === "Booked"}
            loading={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onBook?.(current, time);
                setStatus("Booked");
              } catch {
                setStatus("Booking failed. Choose another time or try again.");
              } finally {
                setBusy(false);
              }
            }}
          >
            Confirm appointment
          </Button>
          <p role="status">{status}</p>
        </div>
      </div>
    </section>
  );
}
