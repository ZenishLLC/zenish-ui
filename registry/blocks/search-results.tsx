"use client";

import { ArrowUpRightIcon, BookOpenIcon, FileTextIcon, MessageSquareIcon, SearchIcon, WrenchIcon, XIcon } from "lucide-react";
import { type ComponentProps, type ReactNode, useMemo, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, InputGroup } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type SearchResultItem = {
  id: string;
  title: string;
  category: "Docs" | "Issues" | "Threads" | "Files";
  href: string;
  excerpt: string;
  path: string;
  author: string;
  updated: string;
  daysAgo: number;
};

export type SearchResultsProps = Omit<
  ComponentProps<"section">,
  "heading" | "results" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  /** Supports rich SearchResultItem entries or legacy [title, category, url] tuples. */
  results?: (SearchResultItem | [string, string, string])[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};

const defaultResults: SearchResultItem[] = [
  { id: "r1", title: "Webhook signing and retry verification", category: "Docs", href: "#doc-webhook", excerpt: "Verify HMAC-SHA256 webhook signatures with constant-time comparison and exponential retry windows.", path: "Guides / Developers / Webhooks", author: "Hannah Cho", updated: "2 hours ago", daysAgo: 1 },
  { id: "r2", title: "ALD-141 · Audit webhook retry backoff window", category: "Issues", href: "#iss-141", excerpt: "Cap webhook delivery retries at six attempts over 12 hours and surface dead-letter payloads in the dashboard.", path: "Alder / Sprint 19", author: "Hannah Cho", updated: "5 hours ago", daysAgo: 1 },
  { id: "r3", title: "Webhook delivery latency postmortem (Feb 24)", category: "Threads", href: "#thr-24", excerpt: "Queue workers scaled from 6 to 14 after a burst of webhook timeouts from a downstream partner.", path: "Incidents / 2027", author: "Sam Osei", updated: "2 days ago", daysAgo: 2 },
  { id: "r4", title: "webhook-payload-schemas-v2.json", category: "Files", href: "#file-schema", excerpt: "OpenAPI and JSON Schema definitions for invoice.paid, dispute.opened and payout.sent webhook events.", path: "Assets / API Specs", author: "Devon Brooks", updated: "4 days ago", daysAgo: 4 },
  { id: "r5", title: "Testing local webhook handlers with CLI forwarding", category: "Docs", href: "#doc-cli", excerpt: "Forward live test-mode webhook events to localhost using kestrel listen and replay failed deliveries.", path: "Guides / CLI", author: "Priya Nair", updated: "6 days ago", daysAgo: 6 },
  { id: "r6", title: "Idempotency keys for billing webhook consumers", category: "Docs", href: "#doc-idem", excerpt: "Prevent duplicate ledger entries when the same webhook event is delivered more than once.", path: "Guides / Billing", author: "Sam Osei", updated: "12 days ago", daysAgo: 12 },
  { id: "r7", title: "ALD-118 · Add per-endpoint webhook pause toggle", category: "Issues", href: "#iss-118", excerpt: "Allow admins to pause an endpoint without deleting its signing secret or subscribed event list.", path: "Alder / Sprint 18", author: "Claire Lin", updated: "18 days ago", daysAgo: 18 },
  { id: "r8", title: "Customer migration notes · Harborline webhook cutover", category: "Threads", href: "#thr-hl", excerpt: "Switched Harborline staging and production webhook endpoints to TLS 1.3 with zero dropped events.", path: "Accounts / Harborline", author: "Devon Brooks", updated: "24 days ago", daysAgo: 24 },
];

const categoryIcons: Record<string, typeof BookOpenIcon> = {
  Docs: BookOpenIcon,
  Issues: WrenchIcon,
  Threads: MessageSquareIcon,
  Files: FileTextIcon,
};

function highlightMatch(text: string, query: string): ReactNode {
  const clean = query.trim();
  if (!clean) return text;
  const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === clean.toLowerCase() ? (
      <mark key={i} className="rounded-xs bg-brand/16 px-0.5 font-medium text-foreground">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export function SearchResults({
  heading = "Workspace search",
  results: provided = defaultResults,
  value,
  defaultValue = "webhook",
  onValueChange,
  className,
  ...rest
}: SearchResultsProps) {
  const items = useMemo<SearchResultItem[]>(
    () =>
      provided.map((entry, idx) =>
        Array.isArray(entry)
          ? { id: `res-${idx}`, title: entry[0], category: (entry[1] as SearchResultItem["category"]) || "Docs", href: entry[2], excerpt: entry[1], path: entry[1], author: "Team", updated: "Recent", daysAgo: 1 }
          : entry,
      ),
    [provided],
  );

  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedAuthors, setSelectedAuthors] = useState<string[]>([]);
  const [timeframe, setTimeframe] = useState("all");
  const [sort, setSort] = useState("relevance");

  const categories = useMemo(() => Array.from(new Set(items.map((i) => i.category))), [items]);
  const authors = useMemo(() => Array.from(new Set(items.map((i) => i.author))), [items]);

  const matches = useMemo(() => {
    const q = current.trim().toLowerCase();
    const list = items.filter((item) => {
      if (selectedCategories.length && !selectedCategories.includes(item.category)) return false;
      if (selectedAuthors.length && !selectedAuthors.includes(item.author)) return false;
      if (timeframe === "7d" && item.daysAgo > 7) return false;
      if (timeframe === "30d" && item.daysAgo > 30) return false;
      if (!q) return true;
      return `${item.title} ${item.excerpt} ${item.path} ${item.author}`.toLowerCase().includes(q);
    });
    if (sort === "newest") return [...list].sort((a, b) => a.daysAgo - b.daysAgo);
    return list;
  }, [items, current, selectedCategories, selectedAuthors, timeframe, sort]);

  const activeFilterCount = selectedCategories.length + selectedAuthors.length + (timeframe !== "all" ? 1 : 0);

  return (
    <section
      data-slot="search-results"
      className={cn("mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <header className="flex flex-col gap-3">
        <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
        <div className="flex flex-wrap items-center gap-2.5">
          <InputGroup
            leading={<SearchIcon />}
            trailing={
              current ? (
                <Button variant="ghost" size="icon-xs" aria-label="Clear search" onClick={() => change("")}>
                  <XIcon />
                </Button>
              ) : null
            }
            className="h-10 min-w-56 flex-1 rounded-xl"
          >
            <Input
              type="search"
              aria-label="Search workspace"
              placeholder="Search docs, issues, threads and files..."
              value={current}
              onValueChange={change}
            />
          </InputGroup>
          <div className="w-40">
            <Select
              aria-label="Sort results"
              value={sort}
              onValueChange={(v) => v && setSort(v)}
              options={[
                { value: "relevance", label: "Best match" },
                { value: "newest", label: "Most recent" },
              ]}
            />
          </div>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-[14.5rem_minmax(0,1fr)]">
        {/* Facets */}
        <aside aria-label="Search filters" className="flex flex-col gap-5">
          <Card className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-medium text-muted-foreground">Category</h2>
              {activeFilterCount > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategories([]);
                    setSelectedAuthors([]);
                    setTimeframe("all");
                  }}
                  className="text-xs text-brand hover:underline"
                >
                  Reset
                </button>
              ) : null}
            </div>
            <div className="flex flex-col gap-2">
              {categories.map((cat) => {
                const count = items.filter((i) => i.category === cat).length;
                return (
                  <div key={cat} className="flex items-center justify-between gap-2">
                    <Checkbox
                      checked={selectedCategories.includes(cat)}
                      onCheckedChange={(on) =>
                        setSelectedCategories((prev) => (on ? [...prev, cat] : prev.filter((c) => c !== cat)))
                      }
                    >
                      {cat}
                    </Checkbox>
                    <span className="text-xs text-muted-foreground tabular-nums">{count}</span>
                  </div>
                );
              })}
            </div>

            <h2 className="mt-5 mb-2.5 border-t border-border pt-4 text-xs font-medium text-muted-foreground">Updated</h2>
            <Select
              size="sm"
              aria-label="Filter by time range"
              value={timeframe}
              onValueChange={(v) => v && setTimeframe(v)}
              options={[
                { value: "all", label: "Any time" },
                { value: "7d", label: "Past 7 days" },
                { value: "30d", label: "Past 30 days" },
              ]}
            />

            <h2 className="mt-5 mb-2.5 border-t border-border pt-4 text-xs font-medium text-muted-foreground">Author</h2>
            <div className="flex flex-col gap-2">
              {authors.map((author) => (
                <Checkbox
                  key={author}
                  checked={selectedAuthors.includes(author)}
                  onCheckedChange={(on) =>
                    setSelectedAuthors((prev) => (on ? [...prev, author] : prev.filter((a) => a !== author)))
                  }
                >
                  {author}
                </Checkbox>
              ))}
            </div>
          </Card>
        </aside>

        {/* Results */}
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground tabular-nums" role="status">
              {matches.length} {matches.length === 1 ? "result" : "results"}
              {current.trim() ? ` for “${current.trim()}”` : ""}
            </p>
            {selectedCategories.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {selectedCategories.map((cat) => (
                  <Badge key={cat} tone="brand" size="sm">
                    {cat}
                  </Badge>
                ))}
              </div>
            ) : null}
          </div>

          {matches.length ? (
            <div className="flex flex-col gap-2.5">
              {matches.map((item) => {
                const Icon = categoryIcons[item.category] ?? FileTextIcon;
                return (
                  <Card key={item.id} className="p-4 transition-colors hover:border-foreground/20">
                    <a href={item.href} className="group/res flex flex-col gap-2 outline-none">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <Badge tone="outline" size="sm">
                            <Icon className="size-3" aria-hidden />
                            {item.category}
                          </Badge>
                          <span className="truncate text-xs text-muted-foreground">{item.path}</span>
                        </div>
                        <ArrowUpRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-hover/res:translate-x-0.5 group-hover/res:-translate-y-0.5" aria-hidden />
                      </div>
                      <h2 className="text-[15px] font-medium group-hover/res:text-brand">
                        {highlightMatch(item.title, current)}
                      </h2>
                      <p className="text-[13px]/5.5 text-muted-foreground">
                        {highlightMatch(item.excerpt, current)}
                      </p>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                        <Avatar name={item.author} size="xs" />
                        <span>{item.author}</span>
                        <span>·</span>
                        <span className="tabular-nums">{item.updated}</span>
                      </div>
                    </a>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card>
              <EmptyState
                className="py-14"
                icon={<SearchIcon />}
                title="No matching results"
                description="Try fewer keywords or clear active category filters."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      change("");
                      setSelectedCategories([]);
                      setSelectedAuthors([]);
                      setTimeframe("all");
                    }}
                  >
                    Clear search and filters
                  </Button>
                }
              />
            </Card>
          )}
        </div>
      </div>
    </section>
  );
}
