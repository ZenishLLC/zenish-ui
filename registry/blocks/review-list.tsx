"use client";
import { Avatar } from "@/components/ui/avatar";
import { Rating } from "@/components/ui/rating";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export type ReviewListProps = Omit<
  ComponentProps<"section">,
  "heading" | "reviews" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  reviews?: [string, number, string][];
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};
export function ReviewList({
  heading = "Reader reviews",
  reviews = [
    ["Lea Ford", 5, "The atlas opens flat, even at the first spread."],
    ["Sana Bell", 4, "Beautiful paper. I wish the map key were a little larger."],
    ["Mio Reed", 5, "It fits inside my field notebook and the stitching has held up all summer."],
  ],
  value,
  defaultValue = "All",
  onValueChange,
  className,
  ...rest
}: ReviewListProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const average = reviews.reduce((n, r) => n + r[1], 0) / (reviews.length || 1);
  const visible = reviews.filter(
    ([, score]) => current === "All" || (current === "1–3 stars" ? score <= 3 : score === parseInt(current)),
  );
  return (
    <section
      data-slot="review-list"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <div className="my-7 flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-3">
          <Rating readOnly value={average} />
          <span>
            {average.toFixed(1)} · {reviews.length} reviews
          </span>
        </div>
        <SegmentedControl
          aria-label="Stars"
          options={["All", "5 stars", "4 stars", "1–3 stars"].map((label) => ({ label, value: label }))}
          value={current}
          onValueChange={change}
        />
      </div>
      <div className="divide-y border-t">
        {visible.map(([name, score, text], i) => (
          <article key={i} className="py-6">
            <div className="flex items-center gap-3">
              <Avatar name={name} />
              <h3 className="flex-1 font-medium">{name}</h3>
              <Rating readOnly value={score} size="sm" />
            </div>
            <p className="mt-4 leading-6">{text}</p>
          </article>
        ))}
      </div>
      {!visible.length && (
        <p role="status" className="mt-4">
          No reviews for this rating.
        </p>
      )}
    </section>
  );
}
