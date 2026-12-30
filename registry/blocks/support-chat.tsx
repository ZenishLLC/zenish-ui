"use client";

import { ArrowUpIcon, MessageCircleIcon, MinusIcon } from "lucide-react";
import { type ComponentProps, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type SupportChatProps = Omit<ComponentProps<"section">, "value" | "defaultValue"> & {
  heading?: string;
  description?: string;
  /** Answers beside the chat. */
  answers?: { question: string; answer: string }[];
  /** One-tap messages under the last reply. */
  topics?: string[];
  agent?: string;
  /** How soon people hear back. */
  availability?: string;
  author?: string;
  onSend?: (text: string) => void | Promise<void>;
  /** Messages as [sender, text]. */
  value?: [string, string][];
  defaultValue?: [string, string][];
  onValueChange?: (next: [string, string][]) => void;
};

const defaultMessages: [string, string][] = [
  ["Rae Chen", "Hi, this is Rae from Marlow Kitchen. What can I do for you?"],
  ["You", "Can I still change the address on order 4821?"],
  ["Rae Chen", "Yes, your kettle is still being packed. Where should it go?"],
];
const defaultAnswers = [
  { question: "When will my order ship?", answer: "The same day if you order before 2 PM on a weekday." },
  { question: "Can I send something back?", answer: "Yes, for 30 days. The label is already in the box." },
  { question: "Do you sell spare parts?", answer: "Handles, lids and seals for everything we have ever made." },
];

export function SupportChat({
  heading = "How can we help?",
  description = "Most answers are below. For anything else, write to us.",
  answers = defaultAnswers,
  topics = ["Change my address", "Track my order"],
  agent = "Rae Chen",
  availability = "Replies in about 2 minutes",
  author = "You",
  onSend,
  value,
  defaultValue = defaultMessages,
  onValueChange,
  className,
  ...rest
}: SupportChatProps) {
  const [messages, change] = useAgentValue(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(true);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages.length, open]);

  function toggle(next: boolean) {
    setOpen(next);
    // The button that was pressed goes away, so move focus to what replaces it.
    requestAnimationFrame(() => (next ? field.current : launcher.current)?.focus());
  }

  async function send(raw: string) {
    const text = raw.trim();
    if (!text || busy) return;
    setBusy(true);
    setFailed("");
    try {
      await onSend?.(text);
      change([...messages, [author, text]]);
      if (text === draft.trim()) setDraft("");
    } catch {
      setFailed(text);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section data-slot="support-chat" className={cn("grid min-h-dvh w-full place-items-center px-4 py-10 text-sm [overflow-wrap:anywhere] sm:px-6", className)} {...rest}>
      <div className="grid w-full max-w-5xl items-center gap-x-20 gap-y-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div>
          <h1 className="text-3xl font-medium tracking-tight text-balance">{heading}</h1>
          <p className="mt-2 text-pretty text-muted-foreground">{description}</p>
          <dl className="mt-8 divide-y divide-border border-y border-border">
            {answers.map((item) => (
              <div key={item.question} className="py-4">
                <dt className="font-medium">{item.question}</dt>
                <dd className="mt-0.5 text-pretty text-muted-foreground">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </div>

        {open ? (
          <Card role="region" aria-label={`Chat with ${agent}`} className="h-[34rem] max-h-[calc(100dvh-5rem)] overflow-hidden shadow-lg">
            <header className="flex items-center gap-3 border-b border-border px-(--pad) py-3">
              <Avatar name={agent} status="online" />
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-medium">{agent}</h2>
                <p className="truncate text-[13px] text-muted-foreground">{availability}</p>
              </div>
              <Button variant="ghost" size="icon" className="-me-2 text-muted-foreground" aria-label="Close chat" onClick={() => toggle(false)}>
                <MinusIcon />
              </Button>
            </header>

            <div ref={log} role="log" aria-label="Messages" tabIndex={0} className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto px-(--pad) py-5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
              {messages.map(([sender, text], i) => {
                const mine = sender === author;
                return (
                  <p key={i} className={cn("w-fit max-w-[85%] rounded-2xl px-3.5 py-2 text-pretty whitespace-pre-wrap", mine ? "ms-auto bg-primary text-primary-foreground" : "bg-foreground/[0.055]", i > 0 && messages[i - 1]![0] !== sender && "mt-2.5")}>
                    <span className="sr-only">{sender}: </span>
                    {text}
                  </p>
                );
              })}
              {topics.length ? (
                <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                  {topics.map((topic) => (
                    <Button key={topic} variant="outline" size="sm" shape="pill" disabled={busy} onClick={() => void send(topic)}>{topic}</Button>
                  ))}
                </div>
              ) : null}
            </div>

            <form
              method="post"
              className="border-t border-border p-3"
              onSubmit={(event) => {
                event.preventDefault();
                void send(draft);
              }}
            >
              {failed ? (
                <p role="alert" className="flex items-center justify-between gap-3 px-2 pb-2 text-[13px] text-destructive">
                  Your message was not sent.
                  <Button variant="ghost" size="xs" onClick={() => void send(failed)}>Try again</Button>
                </p>
              ) : null}
              <div className="flex items-end gap-2">
                <Textarea
                  ref={field}
                  aria-label="Your message"
                  rows={1}
                  maxRows={4}
                  readOnly={busy}
                  placeholder="Write a message"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
                    event.preventDefault();
                    void send(draft);
                  }}
                />
                <Button type="submit" size="icon" className="size-9" aria-label="Send" loading={busy} disabled={!draft.trim()}>
                  <ArrowUpIcon />
                </Button>
              </div>
            </form>
          </Card>
        ) : (
          <Button ref={launcher} size="lg" className="justify-self-start lg:justify-self-end" onClick={() => toggle(true)}>
            <MessageCircleIcon /> Chat with us
          </Button>
        )}
      </div>
    </section>
  );
}
