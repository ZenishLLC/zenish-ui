"use client";

import { ArrowRightIcon } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { AvatarGroup } from "@/components/ui/avatar";
import { DotField } from "@/components/ui/dot-field";
import { Input } from "@/components/ui/input";
import { Rating } from "@/components/ui/rating";
import { StatusButton } from "@/components/ui/status-button";
import { cn } from "@/lib/utils";

export type HeroCenteredProps = Omit<ComponentProps<"section">, "title"> & {
  /** Links to one piece of news above the headline. */
  news?: { label: string; href: string };
  title?: string;
  description?: string;
  actionLabel?: string;
  /** Receives a checked email address. */
  onStart?: (email: string) => Promise<unknown>;
  people?: { name: string; src?: string }[];
  rating?: { value: number; label: string };
};

export function HeroCentered({
  news = { label: "Shared reading lists are here", href: "/updates/lists" },
  title = "Remember what you read",
  description = "Marginal saves your highlights from books, articles and podcasts, then brings one back each morning.",
  actionLabel = "Start reading",
  onStart = () => new Promise((done) => setTimeout(done, 900)),
  people = ["Ada Okafor", "Lee Chen", "Mara Lindholm", "Priya Raman", "Jonas Weber"].map((name) => ({ name })),
  rating = { value: 4.8, label: "from 2,310 readers" },
  className,
  ...props
}: HeroCenteredProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState(false);
  const start = () => {
    if (/^\S+@\S+\.\S+$/.test(email)) return onStart(email);
    setError(true);
    return Promise.reject(new Error("invalid email"));
  };
  return (
    <section data-slot="hero-centered" className={cn("relative isolate w-full overflow-hidden", className)} {...props}>
      <DotField className="-z-1 [mask-image:radial-gradient(ellipse_70%_75%_at_50%_45%,transparent_35%,black)]" />
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center sm:py-36">
        <a href={news.href} className="group/news mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 ps-3.5 pe-2.5 text-[13px] shadow-xs transition-shadow outline-none hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          {news.label}
          <ArrowRightIcon className="size-3.5 text-muted-foreground transition-transform duration-200 ease-out group-hover/news:translate-x-0.5 rtl:-scale-x-100" />
        </a>
        <h1 className="text-5xl/[1.02] font-medium tracking-[-0.04em] text-balance sm:text-7xl/[0.98]">{title}</h1>
        <p className="mt-6 max-w-lg text-base/7 text-pretty text-muted-foreground sm:text-lg/8">{description}</p>
        <form method="post" noValidate onSubmit={(event) => event.preventDefault()} className="mt-9 flex w-full max-w-md flex-col gap-2 sm:flex-row">
          <Input
            type="email"
            name="email"
            autoComplete="email"
            inputSize="lg"
            aria-label="Email address"
            aria-invalid={error || undefined}
            aria-describedby={error ? "hero-error" : undefined}
            placeholder="you@example.com"
            value={email}
            onValueChange={(next) => {
              setEmail(next);
              setError(false);
            }}
          />
          <StatusButton type="submit" size="lg" action={start} busyLabel="Sending link" doneLabel="Check your email" failedLabel={error ? actionLabel : "Try again"} variant="primary" className="shrink-0">
            {actionLabel}
          </StatusButton>
        </form>
        <p id="hero-error" role="alert" className="mt-2 h-5 text-[13px] text-destructive">
          {error ? "Enter an email address, such as you@example.com." : ""}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-3 text-[13px] text-muted-foreground">
          <AvatarGroup people={people} max={5} size="sm" />
          <span className="flex items-center gap-2">
            <Rating readOnly size="sm" value={rating.value} aria-label="Average rating" />
            <span>
              <span className="font-medium text-foreground tabular-nums">{rating.value}</span> {rating.label}
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}
