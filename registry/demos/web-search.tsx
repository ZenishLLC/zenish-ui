"use client";
import { WebSearch } from "@/components/ai/web-search";
export default function WebSearchDemo() {
  return (
    <WebSearch
      query="overnight permits valley loop"
      results={[
        {
          title: "Valley loop permits",
          href: "https://example.org/permits",
          snippet: "Reserve campsites up to 30 days in advance.",
        },
        {
          title: "Ranger station hours",
          href: "https://example.org/hours",
          snippet: "Collect your permit before the office closes at 5 pm.",
        },
      ]}
    />
  );
}
