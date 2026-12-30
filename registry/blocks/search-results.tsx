"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { List, ListItem } from "@/components/ui/list-item";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { ArrowUpRightIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";

export type SearchResultsProps = Omit<
  ComponentProps<"section">,
  "heading" | "results" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  results?: [string, string, string][];
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};
export function SearchResults({
  heading = "Search the studio",
  results = [
    ["Cover proof checklist", "Guides", "/guides/cover"],
    ["Estuary proof", "Jobs", "/jobs/42"],
    ["How to approve a proof", "Guides", "/guides/approve"],
    ["Paper stock list", "Files", "/files/stock"],
  ],
  value,
  defaultValue = "proof",
  onValueChange,
  className,
  ...rest
}: SearchResultsProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [type, setType] = useState("All");
  const matches = results.filter(
    ([title, t]) => (type === "All" || type === t) && title.toLowerCase().includes(current.trim().toLowerCase()),
  );
  return (
    <section
      data-slot="search-results"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <Input
        type="search"
        className="my-6"
        aria-label="Search"
        value={current}
        onChange={(e) => change(e.target.value)}
      />
      <div className="flex flex-wrap gap-2">
        {["All", ...new Set(results.map((r) => r[1]))].map((t) => (
          <Button
            variant={t === type ? "secondary" : "ghost"}
            aria-pressed={type === t}
            key={t}
            onClick={() => setType(t)}
          >
            {t}
          </Button>
        ))}
      </div>
      <p className="my-5 text-muted-foreground" role="status">
        {matches.length ? matches.length + " results" : "No results. Try another term or category."}
      </p>
      {matches.length > 0 && (
        <List>
          {matches.map(([title, category, url]) => (
            <ListItem
              key={url}
              title={title}
              description={category}
              render={<a href={url} />}
              trailing={<ArrowUpRightIcon />}
            />
          ))}
        </List>
      )}
    </section>
  );
}
