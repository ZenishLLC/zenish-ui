"use client";

import { GitPullRequestIcon, KeyRoundIcon, RocketIcon, SearchIcon, ShieldCheckIcon } from "lucide-react";
import { type ComponentProps, useMemo, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, InputGroup } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Timeline } from "@/components/ui/timeline";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type ActivityEvent = {
  id: string;
  day: string;
  actor: string;
  action: string;
  target: string;
  detail?: string;
  time: string;
  category: "Deploys" | "Reviews" | "Access";
  tone?: "success" | "warning" | "brand" | "destructive";
};

export type ActivityFeedProps = Omit<
  ComponentProps<"section">,
  "heading" | "events" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  workspace?: string;
  /** Supports rich ActivityEvent entries or legacy [actor, action, time] tuples. */
  events?: (ActivityEvent | [string, string, string])[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};

const defaultEvents: ActivityEvent[] = [
  { id: "a1", day: "Today", actor: "Hannah Cho", action: "deployed release v4.2.1 to", target: "prod-us-west", detail: "Zero-downtime rollout completed in 42s · Commit 8f31c0a", time: "11:42", category: "Deploys", tone: "success" },
  { id: "a2", day: "Today", actor: "Priya Nair", action: "merged pull request", target: "PR #418 · Safari SSO fix", detail: "+142 −28 across 4 files · Approved by Sam Osei", time: "10:15", category: "Reviews", tone: "brand" },
  { id: "a3", day: "Today", actor: "Sam Osei", action: "rotated signing secret for", target: "Production webhook", detail: "Old secret expires automatically in 24 hours.", time: "09:30", category: "Access", tone: "warning" },
  { id: "a4", day: "Today", actor: "Devon Brooks", action: "approved design spec", target: "ALD-138 Keyboard reorder", time: "08:50", category: "Reviews", tone: "success" },
  { id: "a5", day: "Yesterday", actor: "Claire Lin", action: "invited 2 teammates to", target: "Design team", detail: "rachel.kim@ and lucas.mora@ assigned Editor role.", time: "17:20", category: "Access" },
  { id: "a6", day: "Yesterday", actor: "Hannah Cho", action: "rolled back canary build on", target: "staging-eu-central", detail: "Elevated 502 rate on queue consumer; resolved in v4.2.0-rc3.", time: "15:08", category: "Deploys", tone: "destructive" },
  { id: "a7", day: "Yesterday", actor: "Priya Nair", action: "enabled SAML enforcement on", target: "Oakridge Workspace", time: "11:14", category: "Access", tone: "success" },
  { id: "a8", day: "May 11", actor: "Sam Osei", action: "completed database migration", target: "ledger_v2_backfill", detail: "1.4M rows verified with zero drift.", time: "16:40", category: "Deploys", tone: "success" },
  { id: "a9", day: "May 11", actor: "Devon Brooks", action: "opened pull request", target: "PR #412 · Audit CSV stream", detail: "Streams filtered audit entries without buffering in memory.", time: "13:05", category: "Reviews", tone: "brand" },
];

const categoryIcon = {
  Deploys: RocketIcon,
  Reviews: GitPullRequestIcon,
  Access: KeyRoundIcon,
};

export function ActivityFeed({
  heading = "Activity feed",
  workspace = "Oakridge Engineering",
  events: provided = defaultEvents,
  value,
  defaultValue = "Everyone",
  onValueChange,
  className,
  ...rest
}: ActivityFeedProps) {
  const items = useMemo<ActivityEvent[]>(
    () =>
      provided.map((entry, idx) =>
        Array.isArray(entry)
          ? { id: `ev-${idx}`, day: "Today", actor: entry[0], action: entry[1], target: "", time: entry[2], category: "Reviews" }
          : entry,
      ),
    [provided],
  );

  const [person, setPerson] = useAgentValue(value, defaultValue, onValueChange);
  const [category, setCategory] = useState<"all" | "Deploys" | "Reviews" | "Access">("all");
  const [query, setQuery] = useState("");

  const people = useMemo(() => ["Everyone", ...Array.from(new Set(items.map((e) => e.actor)))], [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((e) => {
      if (person !== "Everyone" && e.actor !== person) return false;
      if (category !== "all" && e.category !== category) return false;
      if (!q) return true;
      return `${e.actor} ${e.action} ${e.target} ${e.detail ?? ""}`.toLowerCase().includes(q);
    });
  }, [items, person, category, query]);

  const days = useMemo(() => Array.from(new Set(filtered.map((e) => e.day))), [filtered]);

  return (
    <section
      data-slot="activity-feed"
      className={cn("mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 text-muted-foreground">{workspace} · Deployments, pull requests and security events.</p>
        </div>
        <Badge tone="success" dot="pulse">Live feed</Badge>
      </header>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <SegmentedControl
            size="sm"
            aria-label="Filter by event category"
            value={category}
            onValueChange={(next) => setCategory(next as "all" | "Deploys" | "Reviews" | "Access")}
            options={[
              { value: "all", label: "All" },
              { value: "Deploys", label: "Deploys" },
              { value: "Reviews", label: "Reviews" },
              { value: "Access", label: "Access" },
            ]}
          />
          <InputGroup leading={<SearchIcon />} className="w-full sm:ms-auto sm:max-w-60">
            <Input
              type="search"
              aria-label="Filter activity"
              placeholder="Search events"
              value={query}
              onValueChange={setQuery}
            />
          </InputGroup>
        </div>

        <div role="group" aria-label="Filter by teammate" className="flex max-w-full items-center gap-1.5 overflow-x-auto py-0.5 [scrollbar-width:none]">
          {people.map((name) => {
            const on = person === name;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={on}
                onClick={() => setPerson(name)}
                className={cn(
                  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border text-[13px] font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                  name === "Everyone" ? "px-3" : "ps-1 pe-2.5",
                  on ? "border-brand/40 bg-brand/10 text-brand" : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {name !== "Everyone" ? <Avatar name={name} size="xs" /> : null}
                <span>{name === "Everyone" ? "Everyone" : name.split(" ")[0]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {days.length ? (
        <div className="flex flex-col gap-5">
          {days.map((day) => {
            const dayEvents = filtered.filter((e) => e.day === day);
            return (
              <Card key={day} className="p-4 sm:p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-[13px] font-medium text-muted-foreground">{day}</h2>
                  <span className="text-xs text-muted-foreground tabular-nums">{dayEvents.length} events</span>
                </div>
                <Timeline
                  events={dayEvents.map((e) => {
                    const Icon = categoryIcon[e.category] ?? ShieldCheckIcon;
                    return {
                      id: e.id,
                      time: e.time,
                      tone: e.tone,
                      title: (
                        <span className="inline-flex flex-wrap items-center gap-1.5 text-[13px]">
                          <Avatar name={e.actor} size="xs" />
                          <span className="font-medium">{e.actor}</span>
                          <span className="text-muted-foreground">{e.action}</span>
                          {e.target ? (
                            <Badge tone="outline" size="sm">
                              <Icon className="size-3" aria-hidden />
                              {e.target}
                            </Badge>
                          ) : null}
                        </span>
                      ),
                      content: e.detail ? (
                        <p className="mt-1 rounded-lg bg-tray px-3 py-2 text-xs text-muted-foreground">{e.detail}</p>
                      ) : undefined,
                    };
                  })}
                />
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <EmptyState
            className="py-12"
            icon={<SearchIcon />}
            title="No matching activity"
            description="Adjust the category, teammate or search filter."
          />
        </Card>
      )}
    </section>
  );
}
