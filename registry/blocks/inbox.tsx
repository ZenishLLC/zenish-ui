"use client";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ListItem } from "@/components/ui/list-item";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { type ComponentProps, useState } from "react";

export type InboxProps = Omit<
  ComponentProps<"section">,
  "heading" | "messages" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  messages?: [string, string, string][];
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};
export function Inbox({
  heading = "Inbox",
  messages = [
    [
      "Sana Bell",
      "Binding sample",
      "The linen sample is ready. Can you check the spine width before I trim the jackets?",
    ],
    ["Mio Reed", "Map proofs", "Both maps are on the light table. The second version has wider margins."],
    ["Lea Ford", "Courier booked", "The driver will collect all six cartons at the loading entrance on Friday."],
  ],
  value,
  defaultValue = messages[0]?.[1] ?? "",
  onValueChange,
  className,
  ...rest
}: InboxProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const active = messages.find((m) => m[1] === current);
  const [read, setRead] = useState([current]);
  return (
    <section
      data-slot="inbox"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-5xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      {messages.length ? (
        <div className="mt-7 grid overflow-hidden rounded-2xl border bg-card shadow-sm md:grid-cols-[18rem_1fr]">
          <div className="divide-y border-b md:border-e md:border-b-0">
            {messages.map(([sender, subject]) => (
              <ListItem
                key={subject}
                className={cn(subject === current && "bg-tray")}
                render={
                  <button
                    type="button"
                    aria-pressed={subject === current}
                    onClick={() => {
                      change(subject);
                      setRead([...new Set([...read, subject])]);
                    }}
                  />
                }
                title={sender}
                description={subject}
                trailing={!read.includes(subject) && subject !== current ? <Badge tone="brand">New</Badge> : null}
              />
            ))}
          </div>
          {active && (
            <article className="p-6 sm:p-9">
              <h3 className="text-2xl font-medium tracking-tight">{active[1]}</h3>
              <ListItem className="my-5 px-0" media={<Avatar name={active[0]} />} title={active[0]} />
              <p className="max-w-lg leading-7">{active[2]}</p>
            </article>
          )}
        </div>
      ) : (
        <p className="mt-6">Your inbox is empty.</p>
      )}
    </section>
  );
}
