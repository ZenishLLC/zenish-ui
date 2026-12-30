"use client";

import { BellOffIcon, ClockIcon, MailIcon, MessageSquareIcon, SmartphoneIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
};

export type NotificationPreferencesProps = Omit<
  ComponentProps<"section">,
  "heading" | "topics" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  workspace?: string;
  topics?: [string, string][];
  value?: { enabled: string[]; schedule: string };
  defaultValue?: { enabled: string[]; schedule: string };
  onValueChange?: (next: { enabled: string[]; schedule: string }) => void;
};

const defaultTopics: NotificationTopic[] = [
  { id: "mentions", group: "Collaboration", title: "Direct mentions", description: "Someone @mentions you in a thread or doc.", email: true, inApp: true, mobile: true },
  { id: "replies", group: "Collaboration", title: "Thread replies", description: "New replies on conversations you started or follow.", email: true, inApp: true, mobile: false },
  { id: "approvals", group: "Projects and releases", title: "Approval requests", description: "A teammate asks you to sign off on a launch.", email: true, inApp: true, mobile: true },
  { id: "milestones", group: "Projects and releases", title: "Milestone status changes", description: "A tracked milestone shifts dates or completes.", email: false, inApp: true, mobile: false },
  { id: "deploys", group: "Projects and releases", title: "Deployment failures", description: "A production build or migration halts with errors.", email: true, inApp: true, mobile: true },
  { id: "invoices", group: "Account and billing", title: "Invoices and receipts", description: "Monthly billing statements and payment updates.", email: true, inApp: false, mobile: false },
  { id: "security", group: "Account and billing", title: "New sign-ins and API keys", description: "Security events on your account (recommended).", email: true, inApp: true, mobile: true },
];

export function NotificationPreferences({
  heading = "Notification preferences",
  workspace = "Briarwood Workspace",
  topics: legacyTopics,
  value,
  defaultValue = { enabled: ["Direct mentions", "Thread replies", "Approval requests", "Deployment failures", "Invoices and receipts", "New sign-ins and API keys"], schedule: "Daily digest" },
  onValueChange,
  className,
  ...rest
}: NotificationPreferencesProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [rows, setRows] = useState<NotificationTopic[]>(() =>
    legacyTopics
      ? legacyTopics.map(([title, description], idx) => ({
          id: `t-${idx}`,
          group: "Updates",
          title,
          description,
          email: defaultValue.enabled.includes(title),
          inApp: true,
          mobile: false,
        }))
      : defaultTopics,
  );
  const [quietHours, setQuietHours] = useState(true);
  const [quietStart, setQuietStart] = useState("21:00");
  const [quietEnd, setQuietEnd] = useState("08:00");
  const [pauseWeekends, setPauseWeekends] = useState(true);
  const [notice, setNotice] = useState("");

  function toggleChannel(id: string, channel: "email" | "inApp" | "mobile", checked: boolean) {
    const nextRows = rows.map((r) => (r.id === id ? { ...r, [channel]: checked } : r));
    setRows(nextRows);
    if (channel === "email") {
      change({ ...current, enabled: nextRows.filter((r) => r.email).map((r) => r.title) });
    }
    setNotice("Updated notification routing.");
  }

  function muteNonUrgent() {
    const urgentIds = new Set(["deploys", "security"]);
    const nextRows = rows.map((r) => (urgentIds.has(r.id) ? r : { ...r, email: false, mobile: false }));
    setRows(nextRows);
    change({ ...current, enabled: nextRows.filter((r) => r.email).map((r) => r.title) });
    setNotice("Muted email and mobile alerts for non-urgent topics.");
  }

  const groups = Array.from(new Set(rows.map((r) => r.group)));

  return (
    <section
      data-slot="notification-preferences"
      className={cn("mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <p role="status" className="sr-only">
        {notice}
      </p>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 text-muted-foreground">{workspace} · Control how alerts route to email, in-app and mobile.</p>
        </div>
        <Button variant="outline" size="sm" onClick={muteNonUrgent}>
          <BellOffIcon /> Mute non-urgent
        </Button>
      </header>

      {/* Delivery destinations */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-medium"><MailIcon className="size-4 text-muted-foreground" aria-hidden /> Email</span>
            <Badge tone="success" size="sm" dot>Active</Badge>
          </div>
          <p className="mt-1.5 truncate text-xs text-muted-foreground">hannah@briarwood.example</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-medium"><MessageSquareIcon className="size-4 text-muted-foreground" aria-hidden /> Chat bridge</span>
            <Badge tone="brand" size="sm" dot>Connected</Badge>
          </div>
          <p className="mt-1.5 truncate text-xs text-muted-foreground">#product-alerts · Direct messages</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-medium"><SmartphoneIcon className="size-4 text-muted-foreground" aria-hidden /> Mobile push</span>
            <Badge tone="neutral" size="sm">2 devices</Badge>
          </div>
          <p className="mt-1.5 truncate text-xs text-muted-foreground">iPhone 16 · Studio iPad</p>
        </Card>
      </div>

      {/* Main layout: topic routing + schedule/quiet hours rail */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Topic routing</CardTitle>
            <CardDescription>Pick channels per event type. Urgent security alerts remain on.</CardDescription>
          </CardHeader>
          <div className="overflow-x-auto border-t border-border">
            <table className="w-full border-collapse text-start">
              <thead>
                <tr className="border-b border-border bg-tray/60 text-xs text-muted-foreground">
                  <th className="px-4 py-2.5 text-start font-medium">Event</th>
                  <th className="w-15 py-2.5 text-center font-medium">Email</th>
                  <th className="w-15 py-2.5 text-center font-medium">In-app</th>
                  <th className="w-15 py-2.5 text-center font-medium">Push</th>
                </tr>
              </thead>
              <tbody>
                {groups.map((group) => (
                  <TopicSection key={group} group={group} items={rows.filter((r) => r.group === group)} onToggle={toggleChannel} />
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Email cadence</CardTitle>
              <CardDescription>How often non-urgent emails batch.</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup
                variant="cards"
                aria-label="Email delivery cadence"
                value={current.schedule}
                onValueChange={(schedule) => {
                  change({ ...current, schedule });
                  setNotice(`Email cadence set to ${schedule}.`);
                }}
                options={[
                  { value: "Immediately", label: "Immediately", description: "Send as each event occurs." },
                  { value: "Hourly batch", label: "Hourly batch", description: "Group activity once per hour." },
                  { value: "Daily digest", label: "Daily digest", description: "One summary at 08:30 local." },
                  { value: "Weekly digest", label: "Weekly digest", description: "Monday morning recap only." },
                ]}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClockIcon className="size-4 text-muted-foreground" aria-hidden />
                Quiet hours
              </CardTitle>
              <CardDescription>Hold push and chat alerts overnight.</CardDescription>
              <div data-slot="card-action">
                <Switch aria-label="Enable quiet hours" checked={quietHours} onCheckedChange={setQuietHours} />
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-3.5">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">From</span>
                  <Select
                    size="sm"
                    disabled={!quietHours}
                    aria-label="Quiet hours start"
                    value={quietStart}
                    onValueChange={(v) => v && setQuietStart(v)}
                    options={["19:00", "20:00", "21:00", "22:00", "23:00"].map((t) => ({ value: t, label: t }))}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">Until</span>
                  <Select
                    size="sm"
                    disabled={!quietHours}
                    aria-label="Quiet hours end"
                    value={quietEnd}
                    onValueChange={(v) => v && setQuietEnd(v)}
                    options={["06:00", "07:00", "08:00", "09:00"].map((t) => ({ value: t, label: t }))}
                  />
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                <span className="text-xs font-medium">Pause on weekends</span>
                <Switch aria-label="Pause on weekends" disabled={!quietHours} checked={pauseWeekends} onCheckedChange={setPauseWeekends} />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}

function TopicSection({
  group,
  items,
  onToggle,
}: {
  group: string;
  items: NotificationTopic[];
  onToggle: (id: string, channel: "email" | "inApp" | "mobile", on: boolean) => void;
}) {
  return (
    <>
      <tr className="border-b border-border bg-tray/40">
        <td colSpan={4} className="px-4 py-2 text-xs font-medium text-muted-foreground">
          {group}
        </td>
      </tr>
      {items.map((item) => (
        <tr key={item.id} className="border-b border-border last:border-b-0">
          <td className="px-4 py-3">
            <p className="text-[13px] font-medium">{item.title}</p>
            <p className="text-xs text-muted-foreground">{item.description}</p>
          </td>
          {(["email", "inApp", "mobile"] as const).map((channel) => (
            <td key={channel} className="py-3 text-center">
              <div className="inline-flex justify-center">
                <Checkbox
                  aria-label={`${item.title} ${channel}`}
                  checked={item[channel]}
                  onCheckedChange={(on) => onToggle(item.id, channel, !!on)}
                />
              </div>
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
