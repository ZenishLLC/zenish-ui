"use client";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { type ComponentProps, useState } from "react";

export type IntegrationsGridProps = Omit<
  ComponentProps<"section">,
  "heading" | "apps" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  apps?: [string, string][];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (next: string[]) => void;
};
export function IntegrationsGrid({
  heading = "Connect your tools",
  apps = [
    ["Inkbox", "Send a message when proofs arrive."],
    ["Daylist", "Add delivery dates to your calendar."],
    ["Ledgerly", "Turn approved quotes into invoices."],
    ["Cabinet", "Archive finished artwork."],
    ["Stockroom", "Check paper availability."],
    ["Relay", "Track parcels after dispatch."],
  ],
  value,
  defaultValue = ["Daylist"],
  onValueChange,
  className,
  ...rest
}: IntegrationsGridProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [query, setQuery] = useState("");
  const found = apps.filter(([name]) => name.toLowerCase().includes(query.toLowerCase()));
  return (
    <section
      data-slot="integrations-grid"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-5xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <Input
        aria-label="Find integrations"
        type="search"
        placeholder="Search integrations"
        className="my-7 max-w-xs"
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {found.map(([name, copy]) => (
          <Card key={name} className="p-5">
            <div className="mb-6 flex items-center justify-between">
              <Avatar name={name} />
              <Switch
                aria-label={name}
                checked={current.includes(name)}
                onCheckedChange={(v) => change(v ? [...current, name] : current.filter((n) => n !== name))}
              />
            </div>
            <h3 className="font-medium">{name}</h3>
            <p className="mt-1 text-muted-foreground">{copy}</p>
          </Card>
        ))}
      </div>
      {!found.length && <p role="status">No integrations found. Try another name.</p>}
    </section>
  );
}
