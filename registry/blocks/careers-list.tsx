import { ArrowUpRightIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type CareersJob = { title: string; href: string; place: string; hours: string; pay?: string };

export type CareersListProps = Omit<ComponentProps<"section">, "title"> & {
  title?: string;
  description?: string;
  jobs?: CareersJob[];
};

const openings: CareersJob[] = [
  { title: "Production coordinator", place: "Portland", hours: "Full time", pay: "$58,000 to $66,000", href: "/jobs/coordinator" },
  { title: "Bindery apprentice", place: "Portland", hours: "Three days a week", pay: "$27 an hour", href: "/jobs/apprentice" },
  { title: "Editorial designer", place: "Anywhere", hours: "Six month contract", pay: "$480 a day", href: "/jobs/designer" },
];

export function CareersList({
  title = "Work at East Pier",
  description = "We reply to everyone within a week, and pay for any trial work.",
  jobs = openings,
  className,
  ...props
}: CareersListProps) {
  return (
    <section data-slot="careers-list" className={cn("mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28", className)} {...props}>
      <h2 className="text-3xl/[1.1] font-medium tracking-[-0.03em] text-balance sm:text-4xl/[1.08]">{title}</h2>
      <p className="mt-4 max-w-md text-base/7 text-pretty text-muted-foreground">{description}</p>
      {jobs.length ? (
        <ul className="mt-12 border-t border-foreground">
          {jobs.map((job) => (
            <li key={job.href} className="group/job relative grid gap-x-8 gap-y-2 border-b border-border py-6 sm:grid-cols-[minmax(0,2.2fr)_1fr_1.3fr_1.4fr_1.25rem] sm:items-baseline">
              <h3 className="pe-8 text-xl font-medium tracking-[-0.02em] sm:pe-0 sm:text-2xl">
                <a href={job.href} className="underline decoration-transparent decoration-1 underline-offset-4 outline-none transition-colors duration-200 group-hover/job:decoration-current after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-ring">
                  {job.title}
                </a>
              </h3>
              <p className="flex flex-wrap gap-x-5 gap-y-0.5 text-sm text-muted-foreground sm:contents">
                <span>{job.place}</span>
                <span>{job.hours}</span>
                <span className="tabular-nums">{job.pay}</span>
              </p>
              <ArrowUpRightIcon
                aria-hidden
                className="absolute end-0 top-7 size-5 text-muted-foreground transition-[color,translate] duration-200 group-hover/job:translate-x-0.5 group-hover/job:-translate-y-0.5 group-hover/job:text-foreground sm:static sm:self-center rtl:-scale-x-100"
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-10 border-t border-border pt-6 text-sm">There are no openings right now.</p>
      )}
    </section>
  );
}
