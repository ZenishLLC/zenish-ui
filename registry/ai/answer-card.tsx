"use client";
import { type ComponentProps } from "react";
import { InlineCitations } from "@/components/ai/inline-citations";
import { SourceCards } from "@/components/ai/source-cards";
import { cn } from "@/lib/utils";

export type AnswerCardProps = Omit<ComponentProps<"div">, keyof AnswerCardData> & AnswerCardData;
type AnswerCardData = { question: string; answer: string; sources: ComponentProps<typeof SourceCards>["sources"] };
export function AnswerCard({ question, answer, sources, className, ...props }: AnswerCardProps) {
  return (
    <div data-slot="answer-card" className={cn("w-full max-w-md text-sm wrap-anywhere", className)} {...props}>
      <h3 className="text-base font-medium">{question}</h3>
      <p className="mt-2 mb-4 leading-6">
        {answer} <InlineCitations sources={sources} />
      </p>
      <SourceCards sources={sources} />
    </div>
  );
}
