"use client";

import { SearchIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, InputGroup } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type ActivityEvent = {
  id: string;
  day: string;
  actor: string;
  /** Reads on from the name: "published". */
  action: string;
  target: string;
  /** Page of the target. */
  href?: string;
  detail?: string;
  time: string;
  /** Becomes a filter above the list. */
  category: string;
};

export type ActivityFeedProps = Omit<ComponentProps<"section">, "value" | "defaultValue"> & {
  heading?: string;
  /** Full entries, or short [actor, action, time] lists. */
  events?: (ActivityEvent | [string, string, string])[];
  /** The person shown, or "Everyone". */
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};

const defaultEvents: ActivityEvent[] = [
  { id: "a1", day: "Today", actor: "Hannah Cho", action: "published", target: "Spring menu", detail: "Now live in all six restaurants.", time: "11:42 AM", category: "Content" },
  { id: "a2", day: "Today", actor: "Priya Nair", action: "approved", target: "Terrace booking page", time: "10:15 AM", category: "Reviews" },
  { id: "a3", day: "Today", actor: "Sam Osei", action: "changed the password for", target: "Reservations account", detail: "Everyone else was signed out.", time: "9:30 AM", category: "Access" },
  { id: "a4", day: "Today", actor: "Devon Brooks", action: "asked for changes to", target: "Summer flyer", detail: "The opening hours are last year’s.", time: "8:50 AM", category: "Reviews" },
  { id: "a5", day: "Yesterday", actor: "Claire Lin", action: "invited two people to", target: "Design team", detail: "Rachel Kim and Lucas Mora can edit.", time: "5:20 PM", category: "Access" },
  { id: "a6", day: "Yesterday", actor: "Hannah Cho", action: "took down", target: "Winter menu", time: "3:08 PM", category: "Content" },
  { id: "a7", day: "Yesterday", actor: "Priya Nair", action: "turned on two-factor sign-in for", target: "Everyone", time: "11:14 AM", category: "Access" },
  { id: "a8", day: "May 11", actor: "Sam Osei", action: "uploaded 24 photos to", target: "Spring menu", time: "4:40 PM", category: "Content" },
  { id: "a9", day: "May 11", actor: "Devon Brooks", action: "started", target: "Terrace booking page", time: "1:05 PM", category: "Content" },
];

export function ActivityFeed({ heading = "Activity", events = defaultEvents, value, defaultValue = "Everyone", onValueChange, className, ...rest }: ActivityFeedProps) {
  const [person, setPerson] = useAgentValue(value, defaultValue, onValueChange);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const items = events.map((entry, i): ActivityEvent => (Array.isArray(entry) ? { id: `event-${i}`, day: "Today", actor: entry[0], action: entry[1], target: "", time: entry[2], category: "Other" } : entry));
  const categories = ["All", ...new Set(items.map((item) => item.category))];
  const people = ["Everyone", ...new Set(items.map((item) => item.actor))];
  const search = query.trim().toLowerCase();
  const shown = items.filter(
    (item) => (person === "Everyone" || item.actor === person) && (category === "All" || item.category === category) && `${item.actor} ${item.action} ${item.target} ${item.detail ?? ""}`.toLowerCase().includes(search),
  );

  return (
    <section data-slot="activity-feed" className={cn("mx-auto w-full max-w-4xl px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10", className)} {...rest}>
      <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        {categories.length > 2 ? <SegmentedControl aria-label="Kind of activity" value={category} onValueChange={setCategory} options={categories.map((name) => ({ value: name, label: name }))} /> : null}
        <div className="flex w-full gap-2.5 sm:ms-auto sm:w-88">
          <InputGroup leading={<SearchIcon />} className="min-w-0 flex-1">
            <Input type="search" aria-label="Find activity" placeholder="Find" value={query} onValueChange={setQuery} />
          </InputGroup>
          <div className="w-40 shrink-0">
            <Select aria-label="Person" value={person} onValueChange={(next) => next && setPerson(next)} options={people.map((name) => ({ value: name, label: name }))} />
          </div>
        </div>
      </div>

      {shown.length ? (
        [...new Set(shown.map((item) => item.day))].map((day) => (
          <section key={day} aria-label={day} className="mt-8 grid gap-x-6 gap-y-2.5 md:grid-cols-[6rem_minmax(0,1fr)]">
            <h2 className="font-medium md:pt-3.5">{day}</h2>
            <Card>
              <ol className="divide-y divide-border">
                {shown.filter((item) => item.day === day).map((item) => (
                  <li key={item.id} className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] gap-x-3 px-(--pad) py-3.5">
                    <Avatar name={item.actor} size="sm" className="-mt-0.5" />
                    <div>
                      <p className="text-pretty text-muted-foreground">
                        <span className="font-medium text-foreground">{item.actor}</span> {item.action}{" "}
                        {item.href ? <a href={item.href} className="text-foreground underline-offset-4 hover:underline">{item.target}</a> : <span className="text-foreground">{item.target}</span>}
                      </p>
                      {item.detail ? <p className="mt-0.5 text-[13px] text-muted-foreground">{item.detail}</p> : null}
                    </div>
                    <time className="text-[13px] text-muted-foreground tabular-nums">{item.time}</time>
                  </li>
                ))}
              </ol>
            </Card>
          </section>
        ))
      ) : (
        <Card className="mt-8">
          <EmptyState title="Nothing matches" description="Try another word, or show everyone." />
        </Card>
      )}
    </section>
  );
}
