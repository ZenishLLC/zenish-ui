"use client";
import { type ComponentProps, useState } from "react";
import { cn } from "@/lib/utils";

export type StreamingTextProps = Omit<ComponentProps<"span">, keyof StreamingTextData> & StreamingTextData;
type StreamingTextData = { text: string; streaming?: boolean; lines?: number };
export function StreamingText({ text, streaming = true, lines = 1, className, ...props }: StreamingTextProps) {
  // Only text that streamed is announced. Older messages stay plain, so a long chat has one live region.
  const [live, setLive] = useState(streaming);
  if (streaming && !live) setLive(true);
  if (!live) {
    return (
      <span
        data-slot="streaming-text"
        className={cn("block max-w-sm whitespace-pre-wrap text-sm leading-6 wrap-anywhere", className)}
        {...props}
      >
        {text}
      </span>
    );
  }
  return (
    <span
      data-slot="streaming-text"
      className={cn("block max-w-sm whitespace-pre-wrap text-sm leading-6 wrap-anywhere", className)}
      {...props}
    >
      <span aria-hidden className="block" style={{ minHeight: Math.max(1, lines) + "lh" }}>
        {text}
        {streaming && (
          <span aria-hidden className="relative">
            <span className="absolute start-0.5 bottom-0.5 h-3.5 w-0.5 animate-caret bg-brand" />
          </span>
        )}
      </span>
      <span className="sr-only" role="status">
        {streaming ? "Writing response" : text}
      </span>
    </span>
  );
}
