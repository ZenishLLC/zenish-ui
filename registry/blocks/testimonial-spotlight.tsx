"use client";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export type TestimonialSpotlightProps = Omit<
  ComponentProps<"section">,
  "heading" | "quote" | "author" | "company"
> & { heading?: string; quote?: string; author?: string; company?: string };
export function TestimonialSpotlight({
  heading = "Studio stories",
  quote = "I can hand a job to the night shift without writing another email.",
  author = "Lea Ford",
  company = "Bindery Studio",
  className,
  ...rest
}: TestimonialSpotlightProps) {
  return (
    <section
      data-slot="testimonial-spotlight"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-6xl grid items-center gap-10 md:grid-cols-[2fr_3fr] lg:gap-20",
        className,
      )}
      {...rest}
    >
      <h2 className="sr-only">{heading}</h2>
      <div className="rounded-3xl bg-tray py-8">
        <svg
          aria-hidden
          viewBox="0 0 400 320"
          className="w-full text-foreground"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        >
          <circle cx="280" cy="94" r="49" fill="currentColor" />
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} d={`M0 ${125 + i * 5} Q82 ${30 + i * 9} 184 ${154 + i * 5} T400 ${136 + i * 6}`} />
          ))}
        </svg>
      </div>
      <figure>
        <blockquote className="text-balance text-3xl leading-tight font-medium tracking-tight sm:text-4xl">“{quote}”</blockquote>
        <figcaption className="mt-8 font-medium">
          {author} · {company}
        </figcaption>
      </figure>
    </section>
  );
}
