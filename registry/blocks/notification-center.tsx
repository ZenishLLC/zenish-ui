"use client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { List, ListItem } from "@/components/ui/list-item";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { type ComponentProps, useState } from "react";

export type NotificationCenterProps = Omit<
  ComponentProps<"section">,
  "heading" | "notices" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  notices?: [string, string][];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (next: string[]) => void;
};
export function NotificationCenter({
  heading = "Notifications",
  notices = [
    ["Binding sample", "The linen sample is ready. Can you check the spine width before I trim the jackets?"],
    ["Map proofs", "Both maps are on the light table. The second version has wider margins."],
    ["Courier booked", "The driver will collect all six cartons at the loading entrance on Friday."],
  ],
  value,
  defaultValue = [],
  onValueChange,
  className,
  ...rest
}: NotificationCenterProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [unread, setUnread] = useState(false);
  const visible = notices.filter(([id]) => !unread || !current.includes(id));
  return (
    <section
      data-slot="notification-center"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <div className="my-6 flex flex-wrap items-center justify-between gap-3">
        <Checkbox checked={unread} onCheckedChange={setUnread}>
          Unread only
        </Checkbox>
        <Button
          variant="outline"
          disabled={!notices.some(([id]) => !current.includes(id))}
          onClick={() => change(notices.map(([id]) => id))}
        >
          Mark all read
        </Button>
      </div>
      {visible.length ? (
        <List>
          {visible.map(([id, copy]) => (
            <ListItem
              key={id}
              title={id}
              description={copy}
              render={
                <button
                  type="button"
                  aria-pressed={current.includes(id)}
                  onClick={() => change(current.includes(id) ? current.filter((v) => v !== id) : [...current, id])}
                />
              }
              trailing={
                <Badge tone={current.includes(id) ? "neutral" : "brand"}>
                  {current.includes(id) ? "Read" : "New"}
                </Badge>
              }
            />
          ))}
        </List>
      ) : (
        <p role="status">You’re all caught up.</p>
      )}
    </section>
  );
}
