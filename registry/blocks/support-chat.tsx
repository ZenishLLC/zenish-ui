"use client";

import { MessageCircleIcon, MinusIcon, RotateCcwIcon, SendIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type SupportChatProps = Omit<
  ComponentProps<"section">,
  "heading" | "author" | "onSend" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  agent?: string;
  author?: string;
  onSend?: (text: string) => void | Promise<void>;
  value?: [string, string][];
  defaultValue?: [string, string][];
  onValueChange?: (next: [string, string][]) => void;
};

const defaultMessages: [string, string][] = [
  ["Rae · Marlow Support", "Hi there, welcome to Marlow Kitchen support. How can we help with your order today?"],
  ["You", "Hi! Can I update the delivery address for order #MK-4821 before it leaves the warehouse?"],
  ["Rae · Marlow Support", "Let me check #MK-4821. Good news, your stovetop kettle is still in packing, so we can update the street address right away. What is the new destination?"],
];

const quickTopics = ["Change delivery address", "Track my parcel", "Request an exchange", "Wholesale inquiry"];

export function SupportChat({
  heading = "Marlow Support",
  agent = "Rae Chen",
  author = "You",
  onSend,
  value,
  defaultValue = defaultMessages,
  onValueChange,
  className,
  ...rest
}: SupportChatProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(true);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [failedText, setFailedText] = useState("");
  const [error, setError] = useState("");

  async function sendText(raw: string) {
    if (busy) return;
    const text = raw.trim();
    if (!text) {
      setError("Write a message before sending.");
      return;
    }
    setBusy(true);
    setError("");
    setFailedText("");
    try {
      await onSend?.(text);
      change([...current, [author, text]]);
      setDraft("");
    } catch {
      setFailedText(text);
      setError("Message did not go through. Check your connection and retry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      data-slot="support-chat"
      className={cn(
        "relative flex min-h-dvh w-full flex-col justify-between bg-tray/60 p-4 text-sm [overflow-wrap:anywhere] sm:p-8",
        className,
      )}
      {...rest}
    >
      {/* Subtle host page context so the floating launcher & window feel grounded */}
      <div className="mx-auto w-full max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-xs">
          <div>
            <p className="text-base font-medium">Marlow Kitchen · Help Center</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Order #MK-4821 · Stovetop kettle · Packing in Portland</p>
          </div>
          <Badge tone="success" dot="pulse">Support online</Badge>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            ["Shipping windows", "Orders placed before 14:00 Pacific ship the same business day."],
            ["30-day returns", "Unused cookware can be returned with a prepaid label."],
            ["Care & repairs", "Replacement handles and seals are stocked for every model."],
          ].map(([title, copy]) => (
            <div key={title} className="rounded-2xl border border-border bg-card/80 p-4">
              <p className="text-[13px] font-medium">{title}</p>
              <p className="mt-1 text-xs/5 text-muted-foreground">{copy}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Floating chat window + launcher bubble */}
      <div className="ms-auto mt-6 flex w-full max-w-sm flex-col items-end gap-3">
        {open ? (
          <Card role="dialog" aria-label={heading} className="flex w-full flex-col overflow-hidden rounded-3xl shadow-lg">
            {/* Chat header */}
            <header className="flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <Avatar name={agent} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium">{heading}</p>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="size-1.5 rounded-full bg-success" aria-hidden />
                    {agent} · Replies in ~2 min
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon-sm" aria-label="Minimize support chat" onClick={() => setOpen(false)}>
                <MinusIcon />
              </Button>
            </header>

            {/* Message log */}
            <div role="log" aria-label="Support conversation" className="flex max-h-96 flex-col gap-3 overflow-y-auto bg-background/60 p-4">
              {current.map(([sender, text], idx) => {
                const mine = sender === author;
                return (
                  <div key={idx} className={cn("flex flex-col gap-1", mine ? "items-end" : "items-start")}>
                    <span className="px-1 text-[11px] text-muted-foreground">{sender}</span>
                    <div
                      className={cn(
                        "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px]/5.5 whitespace-pre-wrap",
                        mine
                          ? "rounded-be-sm bg-primary text-primary-foreground"
                          : "rounded-bs-sm border border-border bg-card text-foreground shadow-2xs",
                      )}
                    >
                      {text}
                    </div>
                  </div>
                );
              })}

              {/* Quick topic chips */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {quickTopics.slice(0, 2).map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => void sendText(topic)}
                    className="rounded-full border border-border bg-card px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            {/* Composer */}
            <form
              method="post"
              className="flex flex-col gap-2 border-t border-border bg-card p-3"
              onSubmit={(event) => {
                event.preventDefault();
                void sendText(draft);
              }}
            >
              {error ? (
                <div role="alert" className="flex items-center justify-between gap-2 rounded-lg bg-destructive/10 px-2.5 py-1.5 text-xs text-destructive">
                  <span>{error}</span>
                  {failedText ? (
                    <Button type="button" variant="ghost" size="xs" onClick={() => void sendText(failedText)}>
                      <RotateCcwIcon /> Retry
                    </Button>
                  ) : null}
                </div>
              ) : null}
              <div className="flex items-end gap-2">
                <Textarea
                  aria-label="Message support"
                  rows={1}
                  maxRows={4}
                  readOnly={busy}
                  placeholder="Write a reply..."
                  value={draft}
                  onChange={(event) => {
                    setDraft(event.target.value);
                    setError("");
                  }}
                />
                <Button type="submit" size="icon" aria-label="Send message" loading={busy}>
                  <SendIcon />
                </Button>
              </div>
            </form>
          </Card>
        ) : null}

        {/* Launcher bubble */}
        <Button
          shape="pill"
          size="lg"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="shadow-md"
        >
          <MessageCircleIcon />
          {open ? "Hide chat" : "Chat with support"}
        </Button>
      </div>
    </section>
  );
}
