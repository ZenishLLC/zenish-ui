"use client";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { List, ListItem } from "@/components/ui/list-item";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { LaptopIcon, MonitorIcon } from "lucide-react";
import { type ComponentProps } from "react";

export type SecuritySessionsProps = Omit<
  ComponentProps<"section">,
  "heading" | "device" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  device?: string;
  value?: [string, string][];
  defaultValue?: [string, string][];
  onValueChange?: (next: [string, string][]) => void;
};
export function SecuritySessions({
  heading = "Your sessions",
  device = "This browser · Portland",
  value,
  defaultValue = [
    ["Studio tablet", "Salem · 2 hours ago"],
    ["Press laptop", "Portland · Yesterday"],
  ],
  onValueChange,
  className,
  ...rest
}: SecuritySessionsProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  return (
    <section
      data-slot="security-sessions"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <List className="mt-7">
        <ListItem title={device} media={<LaptopIcon />} trailing={<Badge tone="success">Current</Badge>} />
        {current.map(([name, place]) => (
          <ListItem
            key={name}
            media={<MonitorIcon />}
            title={name}
            description={place}
            trailing={
              <AlertDialog
                trigger={<Button variant="outline">Sign out</Button>}
                title={"Sign out of " + name + "?"}
                description="You’ll need to sign in again on this device."
                confirmLabel="Sign out"
                onConfirm={() => change(current.filter(([n]) => n !== name))}
              />
            }
          />
        ))}
      </List>
    </section>
  );
}
