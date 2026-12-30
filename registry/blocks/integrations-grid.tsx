"use client";
import { Input, InputGroup } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { SearchIcon } from "lucide-react";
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
        "mx-auto w-full max-w-6xl px-4 py-20 [overflow-wrap:anywhere] sm:px-6 sm:py-28",
        className,
      )}
      {...rest}
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="text-3xl/[1.1] font-medium tracking-[-0.03em] text-balance sm:text-4xl/[1.08]">{heading}</h2>
        <InputGroup leading={<SearchIcon />} className="sm:max-w-60">
          <Input aria-label="Find integrations" type="search" placeholder="Search" value={query} onValueChange={setQuery} />
        </InputGroup>
      </div>
      {found.length ? (
        <ul className="mt-12 grid overflow-hidden rounded-2xl border border-border bg-card sm:grid-cols-2 lg:grid-cols-3">
          {found.map(([name, copy]) => (
            <li key={name} className="-me-px -mb-px flex flex-col border-e border-b border-border p-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-medium">{name}</h3>
                <Switch aria-label={name} checked={current.includes(name)} onCheckedChange={(on) => change(on ? [...current, name] : current.filter((entry) => entry !== name))} />
              </div>
              <p className="mt-1.5 max-w-52 text-pretty text-muted-foreground">{copy}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p role="status" className="mt-12 text-muted-foreground">Nothing matches “{query}”. Try another name.</p>
      )}
    </section>
  );
}
