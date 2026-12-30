"use client";
import { SourceCards } from "@/components/ai/source-cards";
export default function SourceCardsDemo() {
  return (
    <SourceCards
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
