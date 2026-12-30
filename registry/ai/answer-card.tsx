"use client";
import { type ComponentProps } from "react";
import { InlineCitations } from "@/components/ai/inline-citations";
import { SourceCards } from "@/components/ai/source-cards";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type AnswerCardProps = Omit<ComponentProps<"div">, keyof AnswerCardData> & AnswerCardData;
type AnswerCardData = { question: string; answer: string; sources: ComponentProps<typeof SourceCards>["sources"] };
export function AnswerCard({ question, answer, sources, className, ...props }: AnswerCardProps) {
  return (
    <Card data-slot="answer-card" className={cn("w-full max-w-md text-sm wrap-anywhere", className)} {...props}>
      <h3 className="px-(--pad) pt-(--pad) font-medium">{question}</h3>
      <p className="mt-1.5 mb-3 px-(--pad) leading-6 text-pretty">
        {answer} <InlineCitations sources={sources} />
      </p>
      <SourceCards className="rounded-t-none border-x-0 border-b-0 shadow-none" sources={sources} />
    </Card>
  );
}
