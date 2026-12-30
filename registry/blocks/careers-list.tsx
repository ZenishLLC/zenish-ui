"use client";
import { List, ListItem } from "@/components/ui/list-item";
import { cn } from "@/lib/utils";
import { ArrowUpRightIcon } from "lucide-react";
import { type ComponentProps } from "react";

export type CareersListProps = Omit<ComponentProps<"section">, "heading" | "jobs"> & {
  heading?: string;
  jobs?: [string, string, string][];
};
export function CareersList({
  heading = "Work at East Pier",
  jobs = [
    ["Production coordinator", "Portland · Full time", "/jobs/coordinator"],
    ["Bindery apprentice", "Portland · Part time", "/jobs/apprentice"],
    ["Editorial designer", "Remote · Contract", "/jobs/designer"],
  ],
  className,
  ...rest
}: CareersListProps) {
  return (
    <section
      data-slot="careers-list"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-3xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      {jobs.length ? (
        <List className="mt-8">
          {jobs.map(([title, detail, href]) => (
            <ListItem
              key={href}
              title={title}
              description={detail}
              trailing={<ArrowUpRightIcon />}
              render={<a href={href} />}
            />
          ))}
        </List>
      ) : (
        <p className="mt-5">There are no openings right now.</p>
      )}
    </section>
  );
}
