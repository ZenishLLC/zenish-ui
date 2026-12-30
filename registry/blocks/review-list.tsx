"use client";

import { CameraIcon, CheckCircle2Icon, ThumbsUpIcon } from "lucide-react";
import { type ComponentProps, useMemo, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { Progress } from "@/components/ui/progress";
import { Rating } from "@/components/ui/rating";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type ReviewEntry = {
  id: string;
  author: string;
  score: number;
  title: string;
  text: string;
  date: string;
  variant: string;
  verified: boolean;
  helpful: number;
  photoKind?: "pour" | "counter" | "detail";
};

export type ReviewListProps = Omit<
  ComponentProps<"section">,
  "heading" | "reviews" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  /** Supports rich ReviewEntry records or legacy [author, score, text] tuples. */
  reviews?: (ReviewEntry | [string, number, string])[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};

const defaultReviews: ReviewEntry[] = [
  { id: "rv1", author: "Nadia Kowalski", score: 5, title: "Steady pour control even at a slow trickle", text: "The counterbalanced handle takes almost all wrist strain off a three-minute pour-over. Boils quickly on our induction range with zero rattle.", date: "May 8, 2027", variant: "0.9 L · Matte Graphite", verified: true, helpful: 18, photoKind: "pour" },
  { id: "rv2", author: "Kenji Takahashi", score: 5, title: "Machined lid stays tight when tilting", text: "Had two kettles where the lid slipped near empty. This one seats flush with a soft silicone ring and steam vents away from your thumb.", date: "May 2, 2027", variant: "1.2 L · Brushed Steel", verified: true, helpful: 11, photoKind: "detail" },
  { id: "rv3", author: "Clara Lindqvist", score: 4, title: "Lovely finish, gets warm near the base collar", text: "Matte graphite wipes clean easily and looks great left on the stove. The lower collar warms up after boiling, so stick to the wooden grip.", date: "Apr 24, 2027", variant: "0.9 L · Matte Graphite", verified: true, helpful: 9, photoKind: "counter" },
  { id: "rv4", author: "Marcus Grant", score: 5, title: "Built to outlast electric kettles", text: "Replaced a dead electric base with this stovetop model. Heavy 304 steel gauge, balanced spout geometry and zero plastic contacting water.", date: "Apr 15, 2027", variant: "1.2 L · Sandstone", verified: true, helpful: 7 },
  { id: "rv5", author: "Amina Diallo", score: 4, title: "Great for tea and pour-over alike", text: "The 1.2 L holds enough for two mugs plus pre-warming. Would love a clip-on analog thermometer option down the line.", date: "Apr 6, 2027", variant: "1.2 L · Brushed Steel", verified: true, helpful: 5 },
  { id: "rv6", author: "Owen Gallagher", score: 3, title: "Pour rate is slower than expected for French press", text: "Super precise for V60 and Chemex, though filling a large carafe takes patience because of the narrow gooseneck bore.", date: "Mar 29, 2027", variant: "0.9 L · Matte Graphite", verified: true, helpful: 6 },
];

function ReviewPhotoStub({ kind }: { kind: NonNullable<ReviewEntry["photoKind"]> }) {
  return (
    <svg aria-hidden viewBox="0 0 120 80" className="h-20 w-28 rounded-xl border border-border bg-tray text-foreground" fill="none" stroke="currentColor" strokeWidth="1.4">
      {kind === "pour" ? (
        <>
          <path d="M22 52 L28 24 H54 L58 52 Z" fill="var(--card)" />
          <path d="M56 44 C70 40 72 28 82 26" />
          <path d="M84 30 Q86 48 84 64" stroke="var(--brand)" strokeWidth="2" strokeDasharray="3 2" />
          <rect x="70" y="54" width="28" height="16" rx="4" fill="var(--card)" />
        </>
      ) : kind === "counter" ? (
        <>
          <line x1="10" y1="62" x2="110" y2="62" opacity="0.35" />
          <path d="M36 62 L40 30 H70 L74 62 Z" fill="var(--card)" />
          <circle cx="55" cy="24" r="3" fill="var(--card)" />
          <rect x="82" y="42" width="18" height="20" rx="3" fill="var(--card)" />
        </>
      ) : (
        <>
          <path d="M26 66 L31 46 H89 L94 66" fill="var(--card)" />
          <path d="M31 46 Q60 24 89 46 Z" fill="var(--card)" />
          <rect x="53" y="22" width="14" height="11" rx="4" fill="var(--tray)" />
          <path d="M40 42 Q48 36 56 34" opacity="0.4" />
        </>
      )}
    </svg>
  );
}

export function ReviewList({
  heading = "Customer reviews",
  reviews: provided = defaultReviews,
  value,
  defaultValue = "All",
  onValueChange,
  className,
  ...rest
}: ReviewListProps) {
  const list = useMemo<ReviewEntry[]>(
    () =>
      provided.map((entry, idx) =>
        Array.isArray(entry)
          ? { id: `r-${idx}`, author: entry[0], score: entry[1], title: `${entry[1]} out of 5`, text: entry[2], date: "Recent", variant: "Standard", verified: false, helpful: 0 }
          : entry,
      ),
    [provided],
  );

  const [starFilter, setStarFilter] = useAgentValue(value, defaultValue, onValueChange);
  const [photosOnly, setPhotosOnly] = useState(false);
  const [sort, setSort] = useState("helpful");
  const [voted, setVoted] = useState<string[]>([]);

  const average = list.reduce((sum, r) => sum + r.score, 0) / (list.length || 1);
  const recommendPct = Math.round((list.filter((r) => r.score >= 4).length / (list.length || 1)) * 100);

  const visible = useMemo(() => {
    const filtered = list.filter((r) => {
      if (photosOnly && !r.photoKind) return false;
      if (starFilter === "All") return true;
      if (starFilter === "1–3 stars") return r.score <= 3;
      return r.score === parseInt(starFilter);
    });
    if (sort === "highest") return [...filtered].sort((a, b) => b.score - a.score);
    if (sort === "lowest") return [...filtered].sort((a, b) => a.score - b.score);
    if (sort === "newest") return filtered;
    return [...filtered].sort((a, b) => b.helpful - a.helpful);
  }, [list, starFilter, photosOnly, sort]);

  return (
    <section
      data-slot="review-list"
      className={cn("mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <header>
        <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
        <p className="mt-1 text-muted-foreground">No. 4 Gooseneck Stovetop Kettle · What buyers say</p>
      </header>

      {/* Rating breakdown summary */}
      <Card className="grid gap-6 p-5 sm:grid-cols-[14rem_minmax(0,1fr)] sm:items-center">
        <div className="flex flex-col items-start gap-1.5 sm:border-e sm:border-border sm:pe-6">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-medium tracking-tight tabular-nums">{average.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">out of 5</span>
          </div>
          <Rating readOnly value={average} />
          <p className="mt-1 text-xs text-muted-foreground tabular-nums">
            {list.length} {list.length === 1 ? "review" : "reviews"}, {list.filter((review) => review.verified).length} from verified buyers · {recommendPct}% recommend
          </p>
        </div>

        <div className="flex flex-col gap-2">
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = list.filter((r) => r.score === stars).length;
            const share = list.length ? (count / list.length) * 100 : 0;
            return (
              <div key={stars} className="grid grid-cols-[3.5rem_minmax(0,1fr)_2rem] items-center gap-3 text-xs">
                <span className="text-muted-foreground tabular-nums">{stars} {stars === 1 ? "star" : "stars"}</span>
                <Progress value={share} size="sm" aria-label={`${stars} star share`} />
                <span className="text-end text-muted-foreground tabular-nums">{count}</span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Filter & sort bar */}
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          size="sm"
          aria-label="Filter by rating"
          value={starFilter}
          onValueChange={setStarFilter}
          options={["All", "5 stars", "4 stars", "1–3 stars"].map((label) => ({ label, value: label }))}
        />
        <Checkbox checked={photosOnly} onCheckedChange={setPhotosOnly}>
          <span className="inline-flex items-center gap-1.5"><CameraIcon className="size-3.5" aria-hidden /> With photos</span>
        </Checkbox>
        <div className="ms-auto w-36">
          <Select
            size="sm"
            aria-label="Sort reviews"
            value={sort}
            onValueChange={(v) => v && setSort(v)}
            options={[
              { value: "helpful", label: "Most helpful" },
              { value: "newest", label: "Most recent" },
              { value: "highest", label: "Highest rated" },
              { value: "lowest", label: "Lowest rated" },
            ]}
          />
        </div>
      </div>

      {/* Reviews */}
      {visible.length ? (
        <div className="flex flex-col gap-3">
          {visible.map((rev) => {
            const isVoted = voted.includes(rev.id);
            const count = rev.helpful + (isVoted ? 1 : 0);
            return (
              <Card key={rev.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={rev.author} size="sm" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{rev.author}</span>
                        {rev.verified ? (
                          <span className="inline-flex items-center gap-1 text-xs text-success">
                            <CheckCircle2Icon className="size-3.5" aria-hidden /> Verified buyer
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-muted-foreground">{rev.variant} · {rev.date}</p>
                    </div>
                  </div>
                  <Rating readOnly value={rev.score} size="sm" />
                </div>

                <h2 className="mt-3.5 text-[15px] font-medium">{rev.title}</h2>
                <p className="mt-1.5 text-[13px]/6 text-foreground/85">{rev.text}</p>

                {rev.photoKind ? (
                  <div className="mt-3.5 flex items-center gap-2">
                    <ReviewPhotoStub kind={rev.photoKind} />
                    <Badge tone="outline" size="sm">Customer photo</Badge>
                  </div>
                ) : null}

                <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                  <button
                    type="button"
                    aria-pressed={isVoted}
                    onClick={() =>
                      setVoted((prev) => (isVoted ? prev.filter((id) => id !== rev.id) : [...prev, rev.id]))
                    }
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                      isVoted ? "border-brand/40 bg-brand/10 text-brand" : "border-border bg-card text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <ThumbsUpIcon className="size-3.5" aria-hidden />
                    Helpful ({count})
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <EmptyState className="py-12" title="No reviews match this filter" description="Choose another star rating or turn off the photo filter." />
        </Card>
      )}
    </section>
  );
}
