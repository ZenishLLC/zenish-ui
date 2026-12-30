"use client";
import { Avatar } from "@/components/ui/avatar";
import { ListItem } from "@/components/ui/list-item";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export type ArticlePageProps = Omit<
  ComponentProps<"section">,
  "heading" | "author" | "date" | "intro" | "sections"
> & { heading?: string; author?: string; date?: string; intro?: string; sections?: [string, string][] };
export function ArticlePage({
  heading = "Choosing a grain direction",
  author = "Lea Ford",
  date = "12 May 2026",
  intro = "Fold two scraps from the same sheet, one across and one down. The easier fold tells you where the fibres run.",
  sections = [
    [
      "Start with a gentle bend",
      "Bring opposite edges together without creasing the sheet. Turn the paper a quarter turn and repeat. The softer bend follows the grain. Mark that direction with a pencil before cutting.",
    ],
    [
      "Line up the spine",
      "Cut each section with the grain parallel to the spine. The pages will turn more easily and the book will lie flatter. Test the first section before trimming the rest of the stack.",
    ],
  ],
  className,
  ...rest
}: ArticlePageProps) {
  return (
    <section
      data-slot="article-page"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <article>
        <h1 className="text-5xl font-medium tracking-tight">{heading}</h1>
        <ListItem className="my-6 px-0" media={<Avatar name={author} />} title={author} description={date} />
        <p className="font-serif text-2xl leading-9">{intro}</p>
        <svg
          aria-hidden
          className="my-10 rounded-2xl bg-tray"
          viewBox="0 0 500 160"
          fill="none"
          stroke="currentColor"
        >
          {Array.from({ length: 22 }, (_, i) => (
            <path key={i} d={`M${48 + 7 * i} 24v112 M297 ${27 + 5 * i}h150`} />
          ))}
        </svg>
        {sections.map(([title, copy]) => (
          <div key={title} className="mt-8">
            <h3 className="text-xl font-medium">{title}</h3>
            <p className="mt-3 text-base leading-8">{copy}</p>
          </div>
        ))}
      </article>
    </section>
  );
}
