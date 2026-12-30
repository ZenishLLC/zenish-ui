"use client";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ListItem } from "@/components/ui/list-item";
import { cn } from "@/lib/utils";
import { ArrowRightIcon, LayersIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";

export type HeroProductProps = Omit<
  ComponentProps<"section">,
  "heading" | "description" | "jobs" | "action" | "href"
> & { heading?: string; description?: string; jobs?: [string, string, string][]; action?: string; href?: string };
export function HeroProduct({
  heading = "Know what’s on press.",
  description = "See which editions need a second look and which are ready to print.",
  jobs = [
    ["Estuary, issue 8", "Lea Ford", "At press"],
    ["North Pier map", "Mio Reed", "Proofing"],
    ["Garden almanac", "Sana Bell", "Approved"],
  ],
  action = "Start a print run",
  href = "/new",
  className,
  ...rest
}: HeroProductProps) {
  const [search, setSearch] = useState("");
  const found = jobs.filter((row) => row.join(" ").toLowerCase().includes(search.toLowerCase()));
  return (
    <section
      data-slot="hero-product"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-6xl",
        className,
      )}
      {...rest}
    >
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h2 className="text-balance text-5xl leading-[1.04] sm:text-7xl font-medium tracking-[-0.055em]">
            {heading}
          </h2>
          <p className="mt-3 max-w-lg text-pretty text-base leading-7  mt-6 text-muted-foreground">
            {description}
          </p>
        </div>
        <a className={buttonVariants({ size: "lg" })} href={href}>
          {action}
          <ArrowRightIcon className="rtl:-scale-x-100" />
        </a>
      </div>
      <div className="mt-12 rounded-3xl bg-tray p-3 sm:p-10">
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
            <h3 className="flex items-center gap-2 font-medium">
              <LayersIcon className="size-5" />
              Production
            </h3>
            <Input
              className="max-w-52"
              type="search"
              aria-label="Filter jobs"
              placeholder="Find a job"
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {found.map(([job, owner, status]) => (
            <ListItem
              key={job}
              title={job}
              description={owner}
              media={<Avatar name={owner} />}
              trailing={
                <Badge dot tone={status === "Approved" ? "success" : "brand"}>
                  {status}
                </Badge>
              }
            />
          ))}
          {!found.length && (
            <p className="p-5" role="status">
              No jobs match. Try a different title.
            </p>
          )}
        </Card>
      </div>
    </section>
  );
}
