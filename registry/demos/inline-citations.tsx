"use client";
import { Card } from "@/components/ui/card";
import { InlineCitations } from "@/components/ai/inline-citations";
export default function InlineCitationsDemo() {
  return (
    <Card className="w-full max-w-md gap-4 p-(--pad) text-sm">
      <h3 className="font-medium">Getting to North Ridge</h3>
      <p className="leading-7 text-pretty">
        The trail reopens in May. The first shuttle leaves the visitor center at 8 am and stops at the trailhead.{" "}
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
    </Card>
  );
}
