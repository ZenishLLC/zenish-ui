"use client";
import { AnswerCard } from "@/components/ai/answer-card";
export default function AnswerCardDemo() {
  return (
    <AnswerCard
      question="Can we hike the ridge this weekend?"
      answer="The ridge is still closed. Take the shuttle to the valley loop instead."
      sources={[
        {
          title: "Trail conditions",
          site: "Park office",
          href: "https://example.org/trails",
          excerpt: "North ridge is closed until May.",
        },
        {
          title: "Shuttle timetable",
          site: "Valley transit",
          href: "https://example.org/shuttle",
          excerpt: "Buses run every 20 minutes.",
        },
      ]}
    />
  );
}
