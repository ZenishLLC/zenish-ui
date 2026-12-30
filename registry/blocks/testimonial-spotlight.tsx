"use client";

import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState, type ComponentProps } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type SpotlightQuote = { quote: string; name: string; role: string; src?: string; /** One result worth remembering. */ result?: { value: string; label: string } };
export type TestimonialSpotlightProps = Omit<ComponentProps<"section">, "title"> & { title?: string; quotes?: SpotlightQuote[] };

const defaultQuotes: SpotlightQuote[] = [
  { quote: "We used to close the month with a week of late nights. In February we were done before lunch on the second.", name: "Ada Okafor", role: "Finance lead, Fieldstone", result: { value: "6 days", label: "saved each month" } },
  { quote: "Refunds needed three people and a meeting. Now support handles them while the customer is still on the phone.", name: "Tomás Vega", role: "Support manager, Harbor & Pine", result: { value: "4 min", label: "from call to refund" } },
  { quote: "Our auditor asked how we did it. I showed her the export and she went home early.", name: "Lee Chen", role: "Controller, Ola Studio", result: { value: "0", label: "open audit questions" } },
];

export function TestimonialSpotlight({ title = "Customer stories", quotes = defaultQuotes, className, ...props }: TestimonialSpotlightProps) {
  const [at, setAt] = useState(0);
  const [way, setWay] = useState(1);
  const reduce = useReducedMotion();
  const quote = quotes[at];
  const go = (by: number) => {
    setWay(by);
    setAt((at + by + quotes.length) % quotes.length);
  };
  if (!quote) return null;
  return (
    <section data-slot="testimonial-spotlight" aria-roledescription="carousel" aria-label={title} className={cn("mx-auto w-full max-w-5xl px-4 py-20 sm:px-6 sm:py-28", className)} {...props}>
      <div className="grid" aria-live="polite">
        {/* Every quote holds its space, so the section never changes height. */}
        {quotes.map((entry) => (
          <p key={entry.name} aria-hidden className="invisible col-start-1 row-start-1 text-3xl/[1.2] font-medium tracking-[-0.025em] text-balance sm:text-5xl/[1.12]">
            {entry.quote}
          </p>
        ))}
        <AnimatePresence mode="popLayout" initial={false} custom={way}>
          <motion.blockquote
            key={quote.name}
            className="col-start-1 row-start-1 text-3xl/[1.2] font-medium tracking-[-0.025em] text-balance sm:text-5xl/[1.12]"
            initial={{ opacity: 0, x: way * 32, filter: "blur(6px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: way * -32, filter: "blur(6px)" }}
            transition={reduce ? instant : { ...motionPresets.settle, opacity: motionPresets.fade, filter: motionPresets.fade }}
          >
            {quote.quote}
          </motion.blockquote>
        </AnimatePresence>
      </div>
      <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-6 border-t border-border pt-6">
        <div className="flex min-w-56 items-center gap-3">
          <Avatar name={quote.name} src={quote.src} size="lg" />
          <div>
            <p className="font-medium">{quote.name}</p>
            <p className="text-[13px] text-muted-foreground">{quote.role}</p>
          </div>
        </div>
        {quote.result ? (
          <p className="flex items-baseline gap-2">
            <span className="text-2xl font-medium tracking-tight tabular-nums">{quote.result.value}</span>
            <span className="text-[13px] text-muted-foreground">{quote.result.label}</span>
          </p>
        ) : null}
        <div className="ms-auto flex items-center gap-2">
          <span className="me-2 text-[13px] text-muted-foreground tabular-nums">{at + 1} of {quotes.length}</span>
          <Button variant="outline" size="icon" shape="pill" aria-label="Previous story" onClick={() => go(-1)}>
            <ArrowLeftIcon className="rtl:-scale-x-100" />
          </Button>
          <Button variant="outline" size="icon" shape="pill" aria-label="Next story" onClick={() => go(1)}>
            <ArrowRightIcon className="rtl:-scale-x-100" />
          </Button>
        </div>
      </div>
    </section>
  );
}
