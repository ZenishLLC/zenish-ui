"use client";

import { SearchIcon, XIcon } from "lucide-react";
import { type ComponentProps, Fragment, type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, InputGroup } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type SearchResultItem = {
  id: string;
  title: string;
  /** The kind of thing: a page, a photo, a message. */
  category: string;
  href: string;
  excerpt: string;
  /** Where it lives. */
  path: string;
  author: string;
  updated: string;
  daysAgo: number;
};

export type SearchResultsProps = Omit<ComponentProps<"section">, "defaultValue" | "results"> & {
  results?: SearchResultItem[];
  /** The search text. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};

const garden: SearchResultItem[] = [
  { id: "r1", title: "When to plant tomatoes", category: "Guides", href: "#plant", excerpt: "Wait until nights stay above 50°F. Tomatoes planted too early sit still for weeks, and later ones overtake them.", path: "Vegetables", author: "Hannah Cho", updated: "2 hours ago", daysAgo: 0 },
  { id: "r2", title: "Why are my tomatoes splitting?", category: "Questions", href: "#split", excerpt: "Heavy rain after a dry week makes tomatoes swell faster than the skin can stretch. Water a little every day instead.", path: "Plant problems", author: "Sam Osei", updated: "Yesterday", daysAgo: 1 },
  { id: "r3", title: "Seed order for spring", category: "Files", href: "#seeds", excerpt: "Four kinds of tomatoes, two beans, one squash. Prices include delivery.", path: "Shared orders", author: "Devon Brooks", updated: "4 days ago", daysAgo: 4 },
  { id: "r4", title: "Tying up tall plants", category: "Guides", href: "#tie", excerpt: "Cucumbers climb by themselves. Tomatoes need a soft tie every foot or so, loose enough for the stem to thicken.", path: "Tools and supports", author: "Priya Nair", updated: "6 days ago", daysAgo: 6 },
  { id: "r5", title: "Swap: basil for tomato seedlings", category: "Questions", href: "#swap", excerpt: "I have twelve strong basil plants and no tomatoes. Bed 14, most evenings after six.", path: "Swaps", author: "Claire Lin", updated: "12 days ago", daysAgo: 12 },
  { id: "r6", title: "Saving seeds from your best plants", category: "Guides", href: "#save", excerpt: "Pick a ripe tomato from the strongest plant. Rinse the seeds, dry them on a plate and write the year on the packet.", path: "Vegetables", author: "Hannah Cho", updated: "18 days ago", daysAgo: 18 },
  { id: "r7", title: "Bed plan 2027", category: "Files", href: "#beds", excerpt: "Move the tomatoes to the south beds this year, and give the old ones to beans.", path: "Planning", author: "Sam Osei", updated: "24 days ago", daysAgo: 24 },
  { id: "r8", title: "What grows well next to tomatoes", category: "Guides", href: "#next", excerpt: "Basil, onions and marigolds are good neighbors. Keep potatoes on the other side of the garden.", path: "Vegetables", author: "Priya Nair", updated: "5 weeks ago", daysAgo: 35 },
];

const ages: Record<string, { label: string; days: number }> = {
  any: { label: "Any time", days: Infinity },
  week: { label: "Past week", days: 7 },
  month: { label: "Past month", days: 30 },
};

function mark(text: string, words: string): ReactNode {
  const clean = words.trim();
  if (!clean) return text;
  const parts = text.split(new RegExp(`(${clean.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
  return parts.map((part, i) => (i % 2 ? <mark key={i} className="rounded-xs bg-chart-3/30 text-inherit">{part}</mark> : <Fragment key={i}>{part}</Fragment>));
}

export function SearchResults({ results = garden, value, defaultValue = "tomato", onValueChange, className, ...props }: SearchResultsProps) {
  const [query, setQuery] = useAgentValue(value, defaultValue, onValueChange);
  const [kinds, setKinds] = useState<string[]>([]);
  const [age, setAge] = useState("any");
  const [sort, setSort] = useState("best");

  const words = query.trim().toLowerCase();
  const found = results.filter((item) => `${item.title} ${item.excerpt} ${item.path} ${item.author}`.toLowerCase().includes(words) && item.daysAgo <= ages[age]!.days);
  const inKind = found.filter((item) => !kinds.length || kinds.includes(item.category));
  const shown = sort === "newest" ? inKind.toSorted((a, b) => a.daysAgo - b.daysAgo) : inKind;

  return (
    <section data-slot="search-results" className={cn("mx-auto w-full max-w-5xl px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10", className)} {...props}>
      <InputGroup
        leading={<SearchIcon />}
        trailing={
          query ? (
            <Button variant="ghost" size="icon-sm" aria-label="Clear the search" onClick={() => setQuery("")}>
              <XIcon />
            </Button>
          ) : null
        }
        className="h-11 rounded-xl"
      >
        <Input type="search" aria-label="Search" placeholder="Search guides, questions and files" value={query} onValueChange={setQuery} className="[&::-webkit-search-cancel-button]:hidden" />
      </InputGroup>

      <div className="mt-8 grid items-start gap-x-16 gap-y-8 md:grid-cols-[11rem_minmax(0,1fr)]">
        <aside aria-label="Filters" className="grid gap-7 max-md:grid-cols-2 md:sticky md:top-8">
          <fieldset>
            <legend className="mb-3 font-medium">Show</legend>
            <div className="grid gap-2.5">
              {[...new Set(results.map((item) => item.category))].map((kind) => (
                <div key={kind} className="flex items-center justify-between gap-2">
                  <Checkbox checked={kinds.includes(kind)} onCheckedChange={(on) => setKinds(on ? [...kinds, kind] : kinds.filter((entry) => entry !== kind))}>
                    {kind}
                  </Checkbox>
                  <span aria-hidden className="text-[13px] text-muted-foreground tabular-nums">{found.filter((item) => item.category === kind).length}</span>
                </div>
              ))}
            </div>
          </fieldset>
          <div>
            <p className="mb-3 font-medium">Changed</p>
            <RadioGroup aria-label="Changed" className="gap-2.5" value={age} onValueChange={setAge} options={Object.entries(ages).map(([key, entry]) => ({ value: key, label: entry.label }))} />
          </div>
        </aside>

        <div className="min-w-0">
          <div className="flex items-center justify-between gap-4 border-b border-border pb-3">
            <p role="status" className="text-muted-foreground tabular-nums">
              {shown.length} {shown.length === 1 ? "result" : "results"}
            </p>
            <div className="w-32">
              <Select aria-label="Sort results" value={sort} onValueChange={(next) => setSort(next ?? "best")} options={[{ value: "best", label: "Best match" }, { value: "newest", label: "Newest" }]} />
            </div>
          </div>
          {shown.length ? (
            <ol>
              {shown.map((item) => (
                <li key={item.id} className="group/result relative border-b border-border py-5">
                  <h2 className="text-base font-medium">
                    <a href={item.href} className="underline-offset-4 outline-none group-hover/result:underline after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-ring">
                      {mark(item.title, query)}
                    </a>
                  </h2>
                  <p className="mt-1 max-w-xl text-pretty">{mark(item.excerpt, query)}</p>
                  <div className="mt-2.5 grid grid-cols-2 gap-x-4 text-[13px] text-muted-foreground sm:grid-cols-[6rem_9rem_1fr_auto]">
                    <span>{item.category}</span>
                    <span className="max-sm:hidden">{item.path}</span>
                    <span className="max-sm:hidden">{item.author}</span>
                    <span className="text-end tabular-nums">{item.updated}</span>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState
              className="py-20"
              title={words ? `Nothing for “${query.trim()}”` : "Nothing here"}
              description="Check the spelling, or search everything."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setKinds([]);
                    setAge("any");
                  }}
                >
                  Clear the filters
                </Button>
              }
            />
          )}
        </div>
      </div>
    </section>
  );
}
