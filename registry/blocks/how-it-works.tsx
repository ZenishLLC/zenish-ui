import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type HowItWorksProps = Omit<ComponentProps<"section">, "children"> & {
  heading?: string;
  steps?: { title: string; text: string; /** What someone has in hand after this step. */ result?: string }[];
};

const defaultSteps = [
  { title: "Tell us about the book", text: "Choose the paper, the binding and the size, then send your files.", result: "A price, the same day" },
  { title: "Check the proof", text: "We post you one bound copy. Write on it, or approve it as it is.", result: "A real copy, in a week" },
  { title: "Print the edition", text: "Say how many. We print, bind and pack them by hand.", result: "Boxes at your door, in three weeks" },
];

export function HowItWorks({ heading = "How a print run works", steps = defaultSteps, className, ...props }: HowItWorksProps) {
  return (
    <section data-slot="how-it-works" className={cn("mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28", className)} {...props}>
      <h2 className="max-w-lg text-3xl/[1.1] font-medium tracking-[-0.03em] text-balance sm:text-4xl/[1.08]">{heading}</h2>
      <ol className="mt-14 grid gap-x-10 gap-y-12 md:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.title} className="flex flex-col border-t border-foreground pt-5">
            <span aria-hidden className="text-4xl font-medium tracking-[-0.03em] tabular-nums">{i + 1}</span>
            <h3 className="mt-10 text-lg font-medium">{step.title}</h3>
            <p className="mt-1.5 text-pretty text-muted-foreground">{step.text}</p>
            {step.result ? <p className="mt-5">{step.result}</p> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
