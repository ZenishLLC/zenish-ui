"use client";
import { Button } from "@/components/ui/button";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { ArrowUpRightIcon } from "lucide-react";
import { type ComponentProps } from "react";

export type BlogIndexProps = Omit<
  ComponentProps<"section">,
  "heading" | "posts" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  posts?: [string, string, string, string][];
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};
export function BlogIndex({
  heading = "The Fold journal",
  posts = [
    ["Choosing a grain direction", "Workshop", "How to tell which way a sheet wants to fold.", "/journal/grain"],
    [
      "A morning at East Pier",
      "Studios",
      "Inside a two-person shop that still sets type by hand.",
      "/journal/east-pier",
    ],
    [
      "The case for a blank dummy",
      "Workshop",
      "What an unprinted book can tell you about binding.",
      "/journal/dummy",
    ],
    ["Pocket atlases", "Editions", "Six maps that fit in the palm of your hand.", "/journal/maps"],
  ],
  value,
  defaultValue = "All",
  onValueChange,
  className,
  ...rest
}: BlogIndexProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const topics = ["All", ...new Set(posts.map((p) => p[1]))];
  return (
    <section
      data-slot="blog-index"
      className={cn(
        "mx-auto w-full max-w-6xl px-4 py-20 [overflow-wrap:anywhere] sm:px-6 sm:py-28",
        className,
      )}
      {...rest}
    >
      <h2 className="text-3xl/[1.1] font-medium tracking-[-0.03em] text-balance sm:text-4xl/[1.08]">{heading}</h2>
      <div className="my-8 flex flex-wrap gap-2">
        {topics.map((t) => (
          <Button
            key={t}
            variant={current === t ? "secondary" : "ghost"}
            aria-pressed={current === t}
            onClick={() => change(t)}
          >
            {t}
          </Button>
        ))}
      </div>
      <div className="divide-y border-y">
        {posts
          .filter((p) => current === "All" || p[1] === current)
          .map(([title, topic, summary, url]) => (
            <a key={url} href={url} className="group grid items-start gap-4 py-7 sm:grid-cols-[1fr_4fr_auto]">
              <span className="text-muted-foreground">{topic}</span>
              <div>
                <h3 className="text-2xl font-medium tracking-tight group-hover:underline">{title}</h3>
                <p className="mt-2 leading-6 text-muted-foreground">{summary}</p>
              </div>
              <ArrowUpRightIcon aria-hidden />
            </a>
          ))}
      </div>
    </section>
  );
}
