"use client";

import { type ComponentProps, Fragment, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type NotificationTopic = {
  id: string;
  group: string;
  title: string;
  description: string;
  email: boolean;
  inApp: boolean;
  mobile: boolean;
  /** Stays on when everything else is muted. */
  urgent?: boolean;
};
export type QuietHours = { on: boolean; from: string; until: string; weekends: boolean };

export type NotificationPreferencesProps = Omit<ComponentProps<"section">, "value" | "defaultValue"> & {
  heading?: string;
  topics?: (NotificationTopic | [string, string])[];
  /** Where each kind of message goes. */
  destinations?: { label: string; detail: string }[];
  /** `enabled` holds the titles that send email. */
  value?: { enabled: string[]; schedule: string };
  defaultValue?: { enabled: string[]; schedule: string };
  onValueChange?: (next: { enabled: string[]; schedule: string }) => void;
  /** Every channel of every topic, after each change. */
  onTopicsChange?: (topics: NotificationTopic[]) => void;
  onQuietHoursChange?: (next: QuietHours) => void;
};

const defaultTopics: NotificationTopic[] = [
  { id: "mentions", group: "Conversations", title: "Mentions", description: "Someone uses your name", email: true, inApp: true, mobile: true },
  { id: "replies", group: "Conversations", title: "Replies", description: "In threads you started or follow", email: true, inApp: true, mobile: false },
  { id: "approvals", group: "Projects", title: "Approvals", description: "Someone needs your sign-off", email: true, inApp: true, mobile: true },
  { id: "milestones", group: "Projects", title: "Date changes", description: "A milestone moves or is finished", email: false, inApp: true, mobile: false },
  { id: "problems", group: "Projects", title: "Problems", description: "Something you own has stopped working", email: true, inApp: true, mobile: true, urgent: true },
  { id: "invoices", group: "Account", title: "Invoices", description: "Monthly bills and receipts", email: true, inApp: false, mobile: false },
  { id: "security", group: "Account", title: "Security", description: "New sign-ins and password changes", email: true, inApp: true, mobile: true, urgent: true },
];
const defaultDestinations = [
  { label: "Email", detail: "hannah@briarwood.example" },
  { label: "Push", detail: "iPhone and studio iPad" },
];
const channels = [
  { key: "email", label: "Email" },
  { key: "inApp", label: "In app" },
  { key: "mobile", label: "Push" },
] as const;
const schedules = [
  { value: "Immediately", label: "Right away" },
  { value: "Hourly batch", label: "Once an hour" },
  { value: "Daily digest", label: "Every morning at 8:30" },
  { value: "Weekly digest", label: "Every Monday" },
];
const hours = (list: number[]) => list.map((hour) => ({ value: `${String(hour).padStart(2, "0")}:00`, label: `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}` }));

export function NotificationPreferences({
  heading = "Notifications",
  topics = defaultTopics,
  destinations = defaultDestinations,
  value,
  defaultValue,
  onValueChange,
  onTopicsChange,
  onQuietHoursChange,
  className,
  ...rest
}: NotificationPreferencesProps) {
  const [rows, setRows] = useState<NotificationTopic[]>(() => {
    const start = value ?? defaultValue;
    return topics.map((topic, i) => {
      const row = Array.isArray(topic) ? { id: `topic-${i}`, group: "", title: topic[0], description: topic[1], email: false, inApp: true, mobile: false } : topic;
      return start ? { ...row, email: start.enabled.includes(row.title) } : row;
    });
  });
  const [current, change] = useAgentValue(value, defaultValue ?? { enabled: rows.filter((row) => row.email).map((row) => row.title), schedule: "Daily digest" }, onValueChange);
  const [quiet, setQuiet] = useState<QuietHours>({ on: true, from: "21:00", until: "08:00", weekends: true });
  const [notice, setNotice] = useState("");

  function save(next: NotificationTopic[], said: string) {
    setRows(next);
    onTopicsChange?.(next);
    const enabled = next.filter((row) => row.email).map((row) => row.title);
    if (enabled.join() !== current.enabled.join()) change({ ...current, enabled });
    setNotice(said);
  }
  function saveQuiet(part: Partial<QuietHours>) {
    const next = { ...quiet, ...part };
    setQuiet(next);
    onQuietHoursChange?.(next);
  }

  return (
    <section data-slot="notification-preferences" className={cn("mx-auto w-full max-w-5xl px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10", className)} {...rest}>
      <p role="status" className="sr-only">{notice}</p>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 text-muted-foreground">Choose what reaches you, and when.</p>
        </div>
        <Button variant="outline" onClick={() => save(rows.map((row) => (row.urgent ? row : { ...row, email: false, mobile: false })), "Only urgent messages will reach your email and phone.")}>
          Only urgent
        </Button>
      </header>

      <div className="mt-6 grid items-start gap-x-6 gap-y-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <Card>
          <table className="w-full border-collapse">
            <thead>
              <tr className="text-xs text-muted-foreground">
                <th scope="col" className="ps-(--pad) text-start font-medium">Tell me about</th>
                {channels.map((channel, i) => (
                  <th key={channel.key} scope="col" className={cn("h-10 w-13 font-medium sm:w-18", i === 2 && "pe-2")}>{channel.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...new Set(rows.map((row) => row.group))].map((group) => (
                <Fragment key={group}>
                  {group ? (
                    <tr className="border-t border-border">
                      <th scope="colgroup" colSpan={4} className="px-(--pad) pt-5 pb-1 text-start text-[13px] font-normal text-muted-foreground">{group}</th>
                    </tr>
                  ) : null}
                  {rows.filter((row) => row.group === group).map((row) => (
                    <tr key={row.id}>
                      <th scope="row" className="py-2.5 ps-(--pad) pe-3 text-start font-medium">
                        {row.title}
                        <span className="block text-[13px] font-normal text-muted-foreground">{row.description}</span>
                      </th>
                      {channels.map((channel, i) => (
                        <td key={channel.key} className={cn("text-center", i === 2 && "pe-2")}>
                          <Checkbox
                            aria-label={`${row.title}, ${channel.label}`}
                            className="mx-auto"
                            checked={row[channel.key]}
                            onCheckedChange={(on) => save(rows.map((other) => (other.id === row.id ? { ...other, [channel.key]: on } : other)), `${row.title} by ${channel.label.toLowerCase()} is ${on ? "on" : "off"}.`)}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr aria-hidden><td className="h-2.5" /></tr>
                </Fragment>
              ))}
            </tbody>
          </table>
        </Card>

        <Card className="divide-y divide-border">
          <div className="p-(--pad)">
            <h2 className="mb-3.5 font-medium">Send emails</h2>
            <RadioGroup
              aria-label="Send emails"
              value={current.schedule}
              onValueChange={(schedule) => {
                change({ ...current, schedule });
                setNotice("Email schedule changed.");
              }}
              options={schedules}
            />
          </div>
          <div className="p-(--pad)">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-medium">Quiet hours</h2>
                <p className="text-[13px] text-muted-foreground">No push messages at night.</p>
              </div>
              <Switch aria-label="Quiet hours" checked={quiet.on} onCheckedChange={(on) => saveQuiet({ on })} />
            </div>
            <div className="mt-3.5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2.5 text-[13px] text-muted-foreground">
              <Select disabled={!quiet.on} aria-label="Quiet hours start" value={quiet.from} onValueChange={(from) => from && saveQuiet({ from })} options={hours([19, 20, 21, 22, 23])} />
              to
              <Select disabled={!quiet.on} aria-label="Quiet hours end" value={quiet.until} onValueChange={(until) => until && saveQuiet({ until })} options={hours([6, 7, 8, 9])} />
            </div>
            <div className="mt-3.5">
              <Checkbox disabled={!quiet.on} checked={quiet.weekends} onCheckedChange={(weekends) => saveQuiet({ weekends })}>And all weekend</Checkbox>
            </div>
          </div>
          {destinations.length ? (
            <dl className="grid gap-2.5 p-(--pad) text-[13px]">
              {destinations.map((item) => (
                <div key={item.label} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{item.label}</dt>
                  <dd className="min-w-0 truncate">{item.detail}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </Card>
      </div>
    </section>
  );
}
