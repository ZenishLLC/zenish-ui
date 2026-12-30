"use client";

import { ArrowRightIcon } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { StatusButton } from "@/components/ui/status-button";
import { cn } from "@/lib/utils";

export type HeroCenteredProps = Omit<ComponentProps<"section">, "title"> & {
  /** Links to one piece of news under the form. */
  news?: { label: string; href: string };
  title?: string;
  description?: string;
  actionLabel?: string;
  /** Receives a checked email address. */
  onStart?: (email: string) => Promise<unknown>;
  /** The passage under the form. Text in **stars** is highlighted. */
  passage?: { text: string; source: string };
};

export function HeroCentered({
  news = { label: "New this week: shared reading lists", href: "/updates/lists" },
  title = "Remember what you read",
  description = "Marginal saves your highlights from books, articles and podcasts, then brings one back each morning.",
  actionLabel = "Start reading",
  onStart = () => new Promise((done) => setTimeout(done, 900)),
  passage = {
    text: "The keeper wrote the weather down twice a day for thirty years. Nobody had asked for it. **He said the habit was the point, and the record was what was left over.**",
    source: "The Kiosk Notebook, page 41",
  },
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
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 pt-20 text-center sm:pt-28">
        <h1 className="text-5xl/[1.02] font-medium tracking-[-0.04em] text-balance sm:text-[4.25rem]/[1]">{title}</h1>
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
        <p id="hero-error" role="alert" className="mt-2 h-6 text-[13px] text-destructive">
          {error ? "Enter an email address, such as you@example.com." : ""}
        </p>
        <a href={news.href} className="group/news inline-flex items-center gap-1.5 rounded-md text-[13px] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
          {news.label}
          <ArrowRightIcon className="size-3.5 transition-transform duration-200 ease-out group-hover/news:translate-x-0.5 rtl:-scale-x-100" />
        </a>
      </div>
      <figure className="mx-auto mt-16 max-w-2xl px-4 sm:mt-20">
        <div className="rounded-t-3xl border border-b-0 border-border bg-card px-7 pt-10 pb-12 shadow-lg sm:px-14 sm:pt-14">
          <blockquote className="text-lg/8 text-pretty sm:text-xl/9">
            {passage.text.split("**").map((part, i) => (i % 2 ? <mark key={i} className="rounded-xs bg-chart-3/35 box-decoration-clone px-0.5 text-foreground">{part}</mark> : part))}
          </blockquote>
          <figcaption className="mt-6 text-[13px] text-muted-foreground">{passage.source}</figcaption>
        </div>
      </figure>
    </section>
  );
}
