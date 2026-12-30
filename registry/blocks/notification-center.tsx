"use client";

import { BellIcon, CheckCheckIcon, CheckIcon, MessageSquareIcon, RocketIcon, ShieldAlertIcon, Trash2Icon, UserPlusIcon, XIcon } from "lucide-react";
import { type ComponentProps, useMemo, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type NoticeCategory = "mention" | "approval" | "system";
export type NoticeItem = {
  id: string;
  day: string;
  actor: string;
  title: string;
  body: string;
  time: string;
  category: NoticeCategory;
  actionable?: boolean;
  resolved?: "approved" | "declined";
};

export type NotificationCenterProps = Omit<
  ComponentProps<"section">,
  "heading" | "notices" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  /** Supports rich NoticeItem entries or legacy [id, body] tuples. */
  notices?: (NoticeItem | [string, string])[];
  /** List of read notification IDs. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (next: string[]) => void;
};

const defaultNotices: NoticeItem[] = [
  { id: "n1", day: "Today", actor: "Priya Nair", title: "Requested approval to deploy v4.2.1", body: "Production rollout for Safari SSO callback fix in us-west and eu-central.", time: "12 min ago", category: "approval", actionable: true },
  { id: "n2", day: "Today", actor: "Hannah Cho", title: "Mentioned you in ALD-141", body: "@maya Can we keep the retry backoff cap at 6 attempts for webhook consumers?", time: "44 min ago", category: "mention" },
  { id: "n3", day: "Today", actor: "Devon Brooks", title: "Requested Editor access to Billing Ledger", body: "Needs read/write access to verify Q2 proration fixtures.", time: "2 hours ago", category: "approval", actionable: true },
  { id: "n4", day: "Today", actor: "Build Monitor", title: "Canary latency recovered on staging", body: "p95 response time returned to 118 ms after queue worker scale-up.", time: "4 hours ago", category: "system" },
  { id: "n5", day: "Yesterday", actor: "Claire Lin", title: "Commented on Mobile Empty States", body: "Uploaded the updated 360px layout measurements and keyboard focus order.", time: "Yesterday, 16:20", category: "mention" },
  { id: "n6", day: "Yesterday", actor: "Sam Osei", title: "Mentioned you in Incident #24 postmortem", body: "Added action items for dead-letter alerts — please review section 3.", time: "Yesterday, 11:05", category: "mention" },
  { id: "n7", day: "Earlier", actor: "Security Desk", title: "API key “Ledger nightly sync” expires in 14 days", body: "Rotate the credential before June 2 to avoid interruption.", time: "May 10", category: "system" },
];

const catIcons: Record<NoticeCategory, typeof BellIcon> = {
  mention: MessageSquareIcon,
  approval: UserPlusIcon,
  system: ShieldAlertIcon,
};

export function NotificationCenter({
  heading = "Notifications",
  notices: provided = defaultNotices,
  value,
  defaultValue = ["n4", "n6", "n7"],
  onValueChange,
  className,
  ...rest
}: NotificationCenterProps) {
  const initialItems = useMemo<NoticeItem[]>(
    () =>
      provided.map((entry) =>
        Array.isArray(entry)
          ? { id: entry[0], day: "Today", actor: "Workspace", title: entry[0], body: entry[1], time: "Just now", category: "system" }
          : entry,
      ),
    [provided],
  );

  const [items, setItems] = useState<NoticeItem[]>(initialItems);
  const [readIds, setReadIds] = useAgentValue(value, defaultValue, onValueChange);
  const [filter, setFilter] = useState<"all" | "unread" | "mention" | "approval">("all");
  const [notice, setNotice] = useState("");

  const unreadCount = items.filter((item) => !readIds.includes(item.id)).length;

  const visible = useMemo(
    () =>
      items.filter((item) => {
        if (filter === "unread") return !readIds.includes(item.id);
        if (filter === "mention") return item.category === "mention";
        if (filter === "approval") return item.category === "approval";
        return true;
      }),
    [items, readIds, filter],
  );

  const days = useMemo(() => Array.from(new Set(visible.map((item) => item.day))), [visible]);

  function toggleRead(id: string) {
    const isRead = readIds.includes(id);
    setReadIds(isRead ? readIds.filter((x) => x !== id) : [...readIds, id]);
  }

  function decide(id: string, outcome: "approved" | "declined") {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, resolved: outcome } : item)));
    if (!readIds.includes(id)) setReadIds([...readIds, id]);
    setNotice(outcome === "approved" ? "Request approved." : "Request declined.");
  }

  function dismiss(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setNotice("Notification dismissed.");
  }

  return (
    <section
      data-slot="notification-center"
      className={cn("mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <p role="status" className="sr-only">{notice}</p>

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          {unreadCount > 0 ? <Badge tone="brand">{unreadCount} unread</Badge> : null}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={unreadCount === 0}
            onClick={() => {
              setReadIds(items.map((item) => item.id));
              setNotice("All notifications marked as read.");
            }}
          >
            <CheckCheckIcon /> Mark all read
          </Button>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl
          size="sm"
          aria-label="Filter notifications"
          value={filter}
          onValueChange={(next) => setFilter(next as typeof filter)}
          options={[
            { value: "all", label: `All (${items.length})` },
            { value: "unread", label: `Unread (${unreadCount})` },
            { value: "mention", label: "Mentions" },
            { value: "approval", label: "Approvals" },
          ]}
        />
        {readIds.length > 0 ? (
          <Button
            variant="ghost"
            size="xs"
            onClick={() => {
              setItems((prev) => prev.filter((i) => !readIds.includes(i.id)));
              setReadIds([]);
              setNotice("Cleared read notifications.");
            }}
          >
            <Trash2Icon /> Clear read
          </Button>
        ) : null}
      </div>

      {days.length ? (
        <div className="flex flex-col gap-4">
          {days.map((day) => {
            const group = visible.filter((item) => item.day === day);
            return (
              <Card key={day} className="overflow-hidden">
                <div className="border-b border-border bg-tray/60 px-4 py-2 text-xs font-medium text-muted-foreground">
                  {day}
                </div>
                <ul className="divide-y divide-border">
                  {group.map((item) => {
                    const isRead = readIds.includes(item.id);
                    const CatIcon = catIcons[item.category] ?? RocketIcon;
                    return (
                      <li key={item.id} className={cn("flex items-start gap-3 px-4 py-3.5 transition-colors", !isRead && "bg-brand/4")}>
                        <div className="relative mt-0.5 shrink-0">
                          <Avatar name={item.actor} size="sm" />
                          <span className="absolute -end-1 -bottom-1 grid size-4 place-items-center rounded-full border border-card bg-tray text-muted-foreground">
                            <CatIcon className="size-2.5" aria-hidden />
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className={cn("text-[13px]", !isRead ? "font-medium text-foreground" : "text-foreground/85")}>
                              {!isRead ? (
                                <>
                                  <span className="sr-only">Unread: </span>
                                  <span aria-hidden className="me-1.5 inline-block size-2 rounded-full bg-brand align-middle" />
                                </>
                              ) : null}
                              <span className="font-medium">{item.actor}</span> · {item.title}
                            </p>
                            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{item.time}</span>
                          </div>
                          <p className="mt-1 text-xs/5 text-muted-foreground">{item.body}</p>

                          <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            {item.actionable && !item.resolved ? (
                              <>
                                <Button size="xs" onClick={() => decide(item.id, "approved")}>
                                  <CheckIcon /> Approve
                                </Button>
                                <Button size="xs" variant="outline" onClick={() => decide(item.id, "declined")}>
                                  Decline
                                </Button>
                              </>
                            ) : item.resolved ? (
                              <Badge tone={item.resolved === "approved" ? "success" : "neutral"} size="sm" dot>
                                {item.resolved === "approved" ? "Approved" : "Declined"}
                              </Badge>
                            ) : null}
                            <button
                              type="button"
                              onClick={() => toggleRead(item.id)}
                              className="text-xs text-muted-foreground hover:text-foreground hover:underline"
                            >
                              {isRead ? "Mark unread" : "Mark read"}
                            </button>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          aria-label={`Dismiss ${item.title}`}
                          className="shrink-0 text-muted-foreground"
                          onClick={() => dismiss(item.id)}
                        >
                          <XIcon />
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <EmptyState
            className="py-14"
            icon={<BellIcon />}
            title="You are all caught up"
            description="No notifications match this filter right now."
          />
        </Card>
      )}
    </section>
  );
}
