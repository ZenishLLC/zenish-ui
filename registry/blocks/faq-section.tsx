"use client";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export type FaqSectionProps = Omit<ComponentProps<"section">, "heading" | "questions"> & {
  heading?: string;
  questions?: [string, string][];
};
export function FaqSection({
  heading = "Before you print",
  questions = [
    [
      "Can I order a single proof?",
      "Yes. Choose one copy at checkout and we’ll use the same stock as the final run.",
    ],
    ["Which files do you accept?", "Send a print-ready PDF with embedded fonts and 3 mm of bleed."],
    [
      "Can I change the paper?",
      "Choose a different stock before you approve the proof. We’ll calculate a new estimate.",
    ],
    ["When will my order ship?", "Allow five working days after approval for binding and packing."],
  ],
  className,
  ...rest
}: FaqSectionProps) {
  return (
    <section
      data-slot="faq-section"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-5xl grid gap-8 md:grid-cols-[2fr_3fr]",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <Accordion>
        {questions.map(([question, answer]) => (
          <AccordionItem key={question} value={question} title={question}>
            {answer}
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
