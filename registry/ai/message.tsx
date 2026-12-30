"use client";
import { type ComponentProps, type ReactNode } from "react";
import { StreamingText } from "@/components/ai/streaming-text";
import { cn } from "@/lib/utils";

export type MessageProps = Omit<ComponentProps<"article">, keyof MessageData> & MessageData;
type MessageData = {
  author: "user" | "assistant";
  avatar?: ReactNode;
  text: string;
  streaming?: boolean;
  actions?: ReactNode;
};
export function Message({ author, avatar, text, streaming = false, actions, className, ...props }: MessageProps) {
  return (
    <article
      data-slot="message"
      className={cn("flex w-full items-start gap-3 ", author === "user" && "justify-end", className)}
      {...props}
    >
      <span className="sr-only">{author}</span>
      {avatar}
      <div className={cn("min-w-0", author === "user" && "max-w-[85%] rounded-2xl bg-foreground/[0.065] px-3.5 py-2")}>
        <StreamingText className="max-w-none" text={text} streaming={streaming} />
        {actions}
      </div>
    </article>
  );
}
