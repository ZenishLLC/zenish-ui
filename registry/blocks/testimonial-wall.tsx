"use client";

import type { ComponentProps } from "react";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export type Testimonial = { quote: string; name: string; role: string; src?: string };
export type TestimonialWallProps = Omit<ComponentProps<"section">, "title"> & { title?: string; quotes?: Testimonial[]; /** Lets the columns drift. */ moving?: boolean };

const defaultQuotes: Testimonial[] = [
  { quote: "I stopped keeping a paper list on the fridge. That is the whole review.", name: "Ada Okafor", role: "Nurse and parent of three" },
  { quote: "We plan the season in an evening now. It used to eat a weekend, and somebody always forgot the oranges.", name: "Tomás Vega", role: "Youth football coach" },
  { quote: "My mother uses it. She has never asked me how.", name: "Lee Chen", role: "Accountant" },
  { quote: "The shared calendar ended an argument that had been going since 2019.", name: "Priya Raman", role: "Lives with four roommates" },
  { quote: "Reminders arrive when I am near the shop, not when I am in bed.", name: "Jonas Weber", role: "Carpenter" },
  { quote: "It does five things. I use all five.", name: "Mara Lindholm", role: "Ferry pilot" },
  { quote: "Our choir has 62 people and one spreadsheet nobody could open. Now it has neither problem.", name: "Nia Cole", role: "Choir director" },
  { quote: "I moved house with it. Nothing got lost except a lamp, and that was my fault.", name: "Ellis Lane", role: "Teacher" },
  { quote: "Fast, plain and it never sends me a newsletter.", name: "Sana Bell", role: "Bookbinder" },
];

/** Columns drift at different speeds and stop under the pointer. Reduced motion shows a still wall. */
export function TestimonialWall({ title = "Notes from full households", quotes = defaultQuotes, moving = true, className, ...props }: TestimonialWallProps) {
  const columns = [0, 1, 2].map((column) => quotes.filter((_, i) => i % 3 === column));
  return (
    <section data-slot="testimonial-wall" className={cn("mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28", className)} {...props}>
      <h2 className="mx-auto mb-12 max-w-md text-center text-4xl/[1.08] font-medium tracking-[-0.03em] text-balance">{title}</h2>
      <div className={cn("group/wall grid gap-4 sm:grid-cols-2 lg:grid-cols-3", moving && "h-136 overflow-hidden [mask-image:linear-gradient(transparent,black_14%,black_86%,transparent)] motion-reduce:h-auto motion-reduce:[mask-image:none]")}>
        {columns.map((column, c) => (
          <div
            key={c}
            className={cn("flex h-max flex-col", c === 1 && "max-sm:hidden", c === 2 && "max-lg:hidden", moving && "animate-[wall-drift_linear_infinite] group-focus-within/wall:[animation-play-state:paused] group-hover/wall:[animation-play-state:paused] motion-reduce:animate-none")}
            style={{ animationDuration: `${[46, 58, 50][c]}s`, animationDirection: c === 1 ? "reverse" : undefined }}
          >
            {(moving ? [0, 1] : [0]).map((copy) => (
              <ul key={copy} aria-hidden={copy > 0} className={cn("flex flex-col gap-4 pb-4", copy > 0 && "motion-reduce:hidden")}>
                {column.map((quote) => (
                  <li key={quote.name}>
                    <figure className="rounded-2xl border border-border bg-card p-5 shadow-xs">
                      <blockquote className="text-[15px]/6 text-pretty">{quote.quote}</blockquote>
                      <figcaption className="mt-5 flex items-center gap-2.5 text-[13px]">
                        <Avatar name={quote.name} src={quote.src} />
                        <span>
                          <span className="block font-medium">{quote.name}</span>
                          <span className="block text-muted-foreground">{quote.role}</span>
                        </span>
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
      <style href="zenish-wall-drift" precedence="default">{"@keyframes wall-drift{to{transform:translateY(-50%)}}"}</style>
    </section>
  );
}
