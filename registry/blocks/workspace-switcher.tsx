"use client";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { List, ListItem } from "@/components/ui/list-item";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { ArrowRightIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";

export type WorkspaceSwitcherProps = Omit<
  ComponentProps<"section">,
  "heading" | "workspaces" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  workspaces?: string[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};
export function WorkspaceSwitcher({
  heading = "Switch workspace",
  workspaces = ["Fold Studio", "Atlas Editions", "West Pier Books"],
  value,
  defaultValue = workspaces[0] ?? "",
  onValueChange,
  className,
  ...rest
}: WorkspaceSwitcherProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [query, setQuery] = useState("");
  const matches = workspaces.filter((w) => w.toLowerCase().includes(query.toLowerCase()));
  return (
    <section
      data-slot="workspace-switcher"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-lg",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <Input
        className="my-5"
        aria-label="Find workspace"
        type="search"
        placeholder="Find a workspace"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {matches.length ? (
        <List>
          {matches.map((w) => (
            <ListItem
              key={w}
              render={<button type="button" aria-pressed={current === w} onClick={() => change(w)} />}
              media={<Avatar name={w} />}
              title={w}
              trailing={current === w ? <Badge tone="brand">Active</Badge> : <ArrowRightIcon />}
            />
          ))}
        </List>
      ) : (
        <p role="status">No matches. Try a shorter name.</p>
      )}
    </section>
  );
}
