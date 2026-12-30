"use client";

import { MoreHorizontalIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type NoticeCategory = "mention" | "approval" | "system";
export type NoticeItem = {
  id: string;
  day: string;
  actor: string;
  /** Reads on from the name: "mentioned you in Summer menu". */
  title: string;
  body: string;
  time: string;
  category: NoticeCategory;
  /** Shows Approve and Decline. */
  actionable?: boolean;
  resolved?: "approved" | "declined";
};

export type NotificationCenterProps = Omit<ComponentProps<"section">, "value" | "defaultValue"> & {
  heading?: string;
  /** Full entries, or short [title, body] pairs. */
  notices?: (NoticeItem | [string, string])[];
  /** Ids that have been read. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (next: string[]) => void;
  /** Saves an answer. Throw when it fails. */
  onDecide?: (id: string, outcome: "approved" | "declined") => void | Promise<void>;
};

const defaultNotices: NoticeItem[] = [
  { id: "n1", day: "Today", actor: "Priya Nair", title: "needs your approval for the summer menu", body: "It goes to the printer at 5 PM.", time: "12 min ago", category: "approval", actionable: true },
  { id: "n2", day: "Today", actor: "Hannah Cho", title: "mentioned you in Terrace bookings", body: "Can we keep two tables free for walk-ins on Fridays?", time: "44 min ago", category: "mention" },
  { id: "n3", day: "Today", actor: "Devon Brooks", title: "wants to edit the budget", body: "To check the numbers for the second quarter.", time: "2 hours ago", category: "approval", actionable: true },
  { id: "n4", day: "Today", actor: "Marlow Kitchen", title: "is taking card payments again", body: "Payments were down for 6 minutes this morning.", time: "4 hours ago", category: "system" },
  { id: "n5", day: "Yesterday", actor: "Claire Lin", title: "replied to you in Photo shoot", body: "Uploaded the last twelve. The bread ones are my favorite.", time: "4:20 PM", category: "mention" },
  { id: "n6", day: "Yesterday", actor: "Sam Osei", title: "mentioned you in Staff rota", body: "Could you check the bank holiday weekend?", time: "11:05 AM", category: "mention" },
];
const filters = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "mention", label: "Mentions" },
  { value: "approval", label: "Approvals" },
] as const;
const defaultRead = ["n4", "n6"];

export function NotificationCenter({ heading = "Notifications", notices = defaultNotices, value, defaultValue = defaultRead, onValueChange, onDecide, className, ...rest }: NotificationCenterProps) {
  const [items, setItems] = useState(() => notices.map((entry): NoticeItem => (Array.isArray(entry) ? { id: entry[0], day: "Today", actor: entry[0], title: "", body: entry[1], time: "", category: "system" } : entry)));
  const [read, setRead] = useAgentValue(value, defaultValue, onValueChange);
  const [filter, setFilter] = useState<(typeof filters)[number]["value"]>("all");
  const [busy, setBusy] = useState("");
  const [failed, setFailed] = useState("");
  const [notice, setNotice] = useState("");
  const isRead = (item: NoticeItem) => read.includes(item.id);
  const unread = items.filter((item) => !isRead(item)).length;
  const shown = items.filter((item) => filter === "all" || (filter === "unread" ? !isRead(item) : item.category === filter));

  async function decide(id: string, outcome: "approved" | "declined") {
    if (busy) return;
    if (onDecide) {
      setBusy(`${id}-${outcome}`);
      setFailed("");
      try {
        await onDecide(id, outcome);
      } catch {
        return setFailed(id);
      } finally {
        setBusy("");
      }
    }
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, resolved: outcome } : item)));
    if (!read.includes(id)) setRead([...read, id]);
    setNotice(outcome === "approved" ? "Request approved." : "Request declined.");
  }

  return (
    <section data-slot="notification-center" className={cn("mx-auto w-full max-w-2xl px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10", className)} {...rest}>
      <p role="status" className="sr-only">{notice}</p>
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
        <Menu>
          <MenuTrigger render={<Button variant="ghost" size="icon" className="-me-2" aria-label="Actions for all notifications" />}>
            <MoreHorizontalIcon />
          </MenuTrigger>
          <MenuContent align="end">
            <MenuItem
              disabled={!unread}
              onClick={() => {
                setRead(items.map((item) => item.id));
                setNotice("Everything is marked as read.");
              }}
            >
              Mark all as read
            </MenuItem>
            <MenuItem
              disabled={unread === items.length}
              onClick={() => {
                setItems((prev) => prev.filter((item) => !isRead(item)));
                setNotice("Removed what you have read.");
              }}
            >
              Remove what I have read
            </MenuItem>
          </MenuContent>
        </Menu>
      </header>
      <SegmentedControl aria-label="Show" className="mt-4" value={filter} onValueChange={setFilter} options={filters.map((item) => ({ ...item, label: item.value === "unread" && unread ? `Unread (${unread})` : item.label }))} />

      {shown.length ? (
        [...new Set(shown.map((item) => item.day))].map((day) => (
          <section key={day} aria-label={day} className="mt-7">
            <h2 className="mb-2.5 font-medium">{day}</h2>
            <Card>
              <ul className="divide-y divide-border">
                {shown.filter((item) => item.day === day).map((item) => (
                  <li key={item.id} className="relative grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3.5 px-(--pad) py-4">
                    {isRead(item) ? null : <span aria-hidden className="absolute start-[7px] top-[29px] size-1.5 rounded-full bg-brand" />}
                    <Avatar name={item.actor} />
                    <div className="min-w-0">
                      <p className={cn("text-pretty", isRead(item) && "text-muted-foreground")}>
                        {isRead(item) ? null : <span className="sr-only">Unread: </span>}
                        <span className="font-medium text-foreground">{item.actor}</span> {item.title}
                      </p>
                      <p className="mt-0.5 text-pretty text-muted-foreground">{item.body}</p>
                      {item.resolved ? (
                        <Badge dot tone={item.resolved === "approved" ? "success" : "neutral"} className="mt-1.5 text-[13px]">{item.resolved === "approved" ? "Approved" : "Declined"}</Badge>
                      ) : item.actionable ? (
                        <div className="mt-3 flex gap-2">
                          <Button size="sm" loading={busy === `${item.id}-approved`} onClick={() => void decide(item.id, "approved")}>Approve</Button>
                          <Button size="sm" variant="outline" loading={busy === `${item.id}-declined`} onClick={() => void decide(item.id, "declined")}>Decline</Button>
                        </div>
                      ) : null}
                      {failed === item.id ? <p role="alert" className="mt-2 text-[13px] text-destructive">Your answer was not saved. Try again.</p> : null}
                      <time className="mt-1.5 block text-[13px] text-muted-foreground tabular-nums sm:hidden">{item.time}</time>
                    </div>
                    <div className="flex items-start gap-2">
                      <time className="text-[13px]/5 text-muted-foreground tabular-nums max-sm:hidden">{item.time}</time>
                      <Menu>
                        <MenuTrigger render={<Button variant="ghost" size="icon-sm" className="-me-1.5 -mt-1 text-muted-foreground" aria-label={`Actions for ${item.actor} ${item.title}`} />}>
                          <MoreHorizontalIcon />
                        </MenuTrigger>
                        <MenuContent align="end">
                          <MenuItem onClick={() => setRead(isRead(item) ? read.filter((id) => id !== item.id) : [...read, item.id])}>{isRead(item) ? "Mark as unread" : "Mark as read"}</MenuItem>
                          <MenuItem
                            onClick={() => {
                              setItems((prev) => prev.filter((other) => other.id !== item.id));
                              setNotice("Notification removed.");
                            }}
                          >
                            Remove
                          </MenuItem>
                        </MenuContent>
                      </Menu>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          </section>
        ))
      ) : (
        <Card className="mt-7">
          <EmptyState title="You are all caught up" description="New messages and requests will show up here." />
        </Card>
      )}
    </section>
  );
}
