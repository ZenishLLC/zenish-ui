"use client";
import { Message } from "@/components/ai/message";
import { MessageScroller } from "@/components/ai/message-scroller";
export default function MessageScrollerDemo() {
  return (
    <MessageScroller className="h-72 max-w-md rounded-2xl border bg-card p-3 shadow-xs">
      {[
        "Where are the notes?",
        "In the research folder under Interviews.",
        "Summarize the main issue.",
        "Four people lost their filters when they refreshed the page.",
        "What should we change?",
        "Save the filter values in the URL so people can bookmark the view.",
      ].map((text, i) => (
        <Message key={text} author={i % 2 ? "assistant" : "user"} text={text} />
      ))}
    </MessageScroller>
  );
}
