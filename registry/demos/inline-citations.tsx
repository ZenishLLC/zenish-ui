"use client";
import { InlineCitations } from "@/components/ai/inline-citations";
export default function InlineCitationsDemo() {
  return (
    <p className="text-sm">
      The ridge trail reopens in May.{" "}
      <InlineCitations
        sources={[
          {
            title: "Trail conditions",
            href: "https://example.org/trails",
          },
          {
            title: "Shuttle timetable",
            href: "https://example.org/shuttle",
          },
        ]}
      />
    </p>
  );
}
