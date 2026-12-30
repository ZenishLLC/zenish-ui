"use client";

import { ThumbsUpIcon } from "lucide-react";
import { type ComponentProps, type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { Rating } from "@/components/ui/rating";
import { Select } from "@/components/ui/select";
import { useAgentValue } from "@/hooks/use-agent-value";
import { ProductArt } from "@/lib/product-art";
import { cn } from "@/lib/utils";

export type ReviewEntry = {
  id: string;
  author: string;
  score: number;
  title: string;
  text: string;
  /** Written out, such as "May 8, 2027". */
  date: string;
  /** What they bought. */
  variant?: string;
  /** How many people found it helpful. */
  helpful?: number;
  /** `<img>` elements or your own picture component. */
  photos?: ReactNode[];
};

export type ReviewListProps = Omit<ComponentProps<"section">, "defaultValue"> & {
  heading?: string;
  /** Newest first. */
  reviews?: ReviewEntry[];
  /** Stars to show, from "1" to "5", or "all". */
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
  onHelpful?: (id: string, helpful: boolean) => void;
};

const kettleReviews: ReviewEntry[] = [
  { id: "nadia", author: "Nadia Kowalski", score: 5, title: "Slow and steady, exactly what I wanted", text: "I make one cup at a time and the pour never runs away from me. It boils quickly on our induction stove and does not rattle.", date: "May 8, 2027", variant: "Graphite, 0.9 liters", helpful: 18, photos: [<ProductArt key="a" name="kettle" viewBox="40 130 220 220" />, <ProductArt key="b" name="cups" viewBox="80 200 220 220" />] },
  { id: "kenji", author: "Kenji Takahashi", score: 5, title: "The lid finally stays on", text: "Two older kettles dropped their lids into my cup. This one sits tight to the last drop, and the steam comes out away from your hand.", date: "May 2, 2027", variant: "Steel, 1.2 liters", helpful: 11 },
  { id: "clara", author: "Clara Lindqvist", score: 4, title: "Lovely, but mind the base", text: "It looks great on the stove and wipes clean in seconds. The metal near the base stays hot for a while, so keep to the wooden handle.", date: "April 24, 2027", variant: "Moss, 0.9 liters", helpful: 9, photos: [<ProductArt key="a" name="kettle" color="oklch(0.46 0.045 145)" viewBox="90 140 240 240" />] },
  { id: "owen", author: "Owen Gallagher", score: 3, title: "Too slow for a big pot", text: "Perfect for one or two cups. Filling a large French press takes patience, because the neck is so narrow.", date: "March 29, 2027", variant: "Graphite, 0.9 liters", helpful: 6 },
  { id: "amina", author: "Amina Diallo", score: 5, title: "Just as good for tea", text: "The larger one fills two mugs with some left to warm the pot.", date: "March 6, 2027", variant: "Steel, 1.2 liters", helpful: 5 },
];

export function ReviewList({ heading = "Reviews", reviews = kettleReviews, value, defaultValue = "all", onValueChange, onHelpful, className, ...props }: ReviewListProps) {
  const [stars, setStars] = useAgentValue(value, defaultValue, onValueChange);
  const [photosOnly, setPhotosOnly] = useState(false);
  const [sort, setSort] = useState("helpful");
  const [voted, setVoted] = useState<string[]>([]);
  const average = reviews.reduce((sum, review) => sum + review.score, 0) / (reviews.length || 1);

  const matching = reviews.filter((review) => (stars === "all" || review.score === Number(stars)) && (!photosOnly || review.photos?.length));
  const shown = sort === "newest" ? matching : matching.toSorted((a, b) => (sort === "lowest" ? a.score - b.score : (b.helpful ?? 0) - (a.helpful ?? 0)));

  return (
    <section data-slot="review-list" className={cn("mx-auto grid w-full max-w-5xl gap-x-16 gap-y-10 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10 lg:grid-cols-[15rem_minmax(0,1fr)]", className)} {...props}>
      <aside className="self-start lg:sticky lg:top-10">
        <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
        <p className="mt-6 flex items-end gap-3">
          <span className="text-6xl/[0.85] font-medium tracking-[-0.05em] tabular-nums">{average.toFixed(1)}</span>
          <span className="text-[13px] text-muted-foreground">
            <Rating readOnly value={average} size="sm" />
            <span className="mt-1 block tabular-nums">{reviews.length} reviews</span>
          </span>
        </p>
        <div role="group" aria-label="Show reviews by stars" className="mt-6 grid">
          {[5, 4, 3, 2, 1].map((score) => {
            const count = reviews.filter((review) => review.score === score).length;
            const on = stars === String(score);
            return (
              <button
                key={score}
                type="button"
                aria-pressed={on}
                disabled={!count}
                onClick={() => setStars(on ? "all" : String(score))}
                className="-mx-2 grid cursor-default grid-cols-[0.75rem_minmax(0,1fr)_1.25rem] items-center gap-3 rounded-lg px-2 py-1.5 text-[13px] tabular-nums transition-colors outline-none not-disabled:hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring disabled:text-muted-foreground aria-pressed:bg-foreground/6"
              >
                <span>{score}<span className="sr-only"> {score === 1 ? "star" : "stars"},</span></span>
                <span className="h-1 overflow-hidden rounded-full bg-foreground/9">
                  <span className="block h-full rounded-full bg-foreground" style={{ width: `${(count / (reviews.length || 1)) * 100}%` }} />
                </span>
                <span className="text-end text-muted-foreground">{count}<span className="sr-only"> {count === 1 ? "review" : "reviews"}</span></span>
              </button>
            );
          })}
        </div>
      </aside>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-foreground pb-3">
          <Checkbox checked={photosOnly} onCheckedChange={setPhotosOnly}>
            With photos
          </Checkbox>
          <div className="w-36">
            <Select aria-label="Sort reviews" value={sort} onValueChange={(next) => setSort(next ?? "helpful")} options={[{ value: "helpful", label: "Most helpful" }, { value: "newest", label: "Newest" }, { value: "lowest", label: "Lowest rated" }]} />
          </div>
        </div>
        {shown.length ? (
          <ul>
            {shown.map((review) => {
              const mine = voted.includes(review.id);
              return (
                <li key={review.id} className="border-b border-border py-7">
                  <div className="flex items-center justify-between gap-4">
                    <Rating readOnly value={review.score} size="sm" />
                    <p className="text-[13px] text-muted-foreground">{review.date}</p>
                  </div>
                  <h2 className="mt-3 text-base font-medium text-pretty">{review.title}</h2>
                  <p className="mt-1.5 max-w-xl text-sm/6 text-pretty">{review.text}</p>
                  {review.photos?.length ? (
                    <div className="mt-4 flex gap-2">
                      {review.photos.map((photo, i) => (
                        <div key={i} role="img" aria-label={`Photo by ${review.author}`} className="size-24 overflow-hidden rounded-xl bg-tray [&>*]:size-full [&>*]:object-cover">{photo}</div>
                      ))}
                    </div>
                  ) : null}
                  <div className="mt-4 flex items-center justify-between gap-4 text-[13px]">
                    <p>
                      {review.author} {review.variant ? <span className="ms-2 text-muted-foreground max-sm:ms-0 max-sm:block">{review.variant}</span> : null}
                    </p>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-pressed={mine}
                      className={cn("-me-2.5 tabular-nums", !mine && "text-muted-foreground")}
                      onClick={() => {
                        setVoted(mine ? voted.filter((id) => id !== review.id) : [...voted, review.id]);
                        onHelpful?.(review.id, !mine);
                      }}
                    >
                      <ThumbsUpIcon className={cn(mine && "fill-current")} /> Helpful {(review.helpful ?? 0) + Number(mine)}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState className="py-20" title="No reviews here" description="Choose other stars, or include reviews without photos." />
        )}
      </div>
    </section>
  );
}
