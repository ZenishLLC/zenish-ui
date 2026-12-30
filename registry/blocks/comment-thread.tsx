"use client";

import { AtSignIcon, CheckCircle2Icon, CornerDownRightIcon, RotateCcwIcon, SendIcon } from "lucide-react";
import { type ComponentProps, type ReactNode, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Reactions, type Reaction } from "@/components/ui/reactions";
import { Textarea } from "@/components/ui/textarea";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type ThreadComment = {
  id: string;
  author: string;
  role?: string;
  time: string;
  text: string;
  replyTo?: string;
  reactions?: Reaction[];
};

export type CommentThreadProps = Omit<
  ComponentProps<"section">,
  "heading" | "author" | "onSend" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  context?: string;
  author?: string;
  onSend?: (text: string) => void | Promise<void>;
  /** Legacy tuple support: [author, text]. */
  value?: [string, string][];
  defaultValue?: [string, string][];
  onValueChange?: (next: [string, string][]) => void;
};

const mentionRoster = ["Mina Sato", "Callum Reid", "Ravi Patel", "Nora Hayes"];

const seedComments: ThreadComment[] = [
  {
    id: "c1",
    author: "Mina Sato",
    role: "Lead Architect",
    time: "Today, 09:12",
    text: "@Callum can we increase the vertical timber louver spacing on the north facade from 180 mm to 220 mm? Daylight studies show a 14% gain in winter morning light without glare.",
    reactions: [
      { emoji: "👍", label: "Thumbs up", count: 3, mine: true },
      { emoji: "👀", label: "Looking", count: 1 },
    ],
  },
  {
    id: "c2",
    author: "Callum Reid",
    role: "Structural Eng",
    time: "Today, 09:34",
    replyTo: "c1",
    text: "Checked the wind-load span for 220 mm spacing. The 40×120 cedar profile still holds with margin. We save 11 linear meters of timber per bay too.",
    reactions: [{ emoji: "🎉", label: "Celebrate", count: 2 }],
  },
  {
    id: "c3",
    author: "Ravi Patel",
    role: "Lighting",
    time: "Today, 10:02",
    replyTo: "c1",
    text: "@Mina updated the daylight simulation table in Elevations/v4. Peak afternoon lux stays comfortably below 450 on the reading desks.",
    reactions: [{ emoji: "👍", label: "Thumbs up", count: 2 }],
  },
  {
    id: "c4",
    author: "Nora Hayes",
    role: "Project Manager",
    time: "Today, 10:18",
    text: "Great, once @Mina signs off on the detail sheet I will include the revised louver schedule in Thursday's permit addendum.",
    reactions: [],
  },
];

function formatMentions(text: string): ReactNode {
  return text.split(/(@[A-Z][a-z]+)/g).map((part, idx) =>
    part.startsWith("@") ? (
      <span key={idx} className="rounded-xs bg-brand/10 px-1 font-medium text-brand">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

export function CommentThread({
  heading = "North facade louver spacing",
  context = "Oakview Library · Sheet A-302",
  author = "You",
  onSend,
  value,
  defaultValue,
  onValueChange,
  className,
  ...rest
}: CommentThreadProps) {
  const [legacy, setLegacy] = useAgentValue(value, defaultValue ?? [], onValueChange);
  const [comments, setComments] = useState<ThreadComment[]>(() =>
    defaultValue?.length
      ? defaultValue.map(([name, text], i) => ({ id: `l-${i}`, author: name, time: "Just now", text, reactions: [] }))
      : seedComments,
  );
  const [resolved, setResolved] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const showMentions = /(?:^|\s)@\w*$/.test(draft);

  function insertMention(person: string) {
    const first = person.split(" ")[0]!;
    setDraft((prev) => (showMentions ? prev.replace(/@\w*$/, `@${first} `) : `${prev}${prev && !prev.endsWith(" ") ? " " : ""}@${first} `));
  }

  async function submitReply() {
    if (busy) return;
    const text = draft.trim();
    if (!text) {
      setError("Write a reply before posting.");
      return;
    }
    setBusy(true);
    try {
      await onSend?.(text);
      const entry: ThreadComment = {
        id: `c-${Date.now()}`,
        author,
        role: "Reviewer",
        time: "Just now",
        text,
        replyTo: replyingTo ?? undefined,
        reactions: [],
      };
      setComments((prev) => [...prev, entry]);
      setLegacy([...legacy, [author, text]]);
      setDraft("");
      setReplyingTo(null);
      setError("");
      setNotice("Reply posted.");
    } catch {
      setError("Reply failed to send. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      data-slot="comment-thread"
      className={cn("mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <p role="status" className="sr-only">{notice}</p>

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border bg-tray/50">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-base">{heading}</CardTitle>
            <Badge tone={resolved ? "success" : "brand"} dot>
              {resolved ? "Resolved" : "Open"}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">{context} · {comments.length} comments</p>
          <div data-slot="card-action">
            <Button
              variant={resolved ? "outline" : "secondary"}
              size="sm"
              onClick={() => {
                const next = !resolved;
                setResolved(next);
                setNotice(next ? "Thread marked resolved." : "Thread reopened.");
              }}
            >
              {resolved ? <RotateCcwIcon /> : <CheckCircle2Icon />}
              {resolved ? "Reopen" : "Resolve"}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-4 pt-5">
          <div role="log" aria-label="Comment thread" className="flex flex-col gap-4">
            {comments.map((item) => {
              const isReply = Boolean(item.replyTo);
              return (
                <article
                  key={item.id}
                  className={cn(
                    "flex gap-3",
                    isReply && "ms-6 border-s-2 border-border ps-4 sm:ms-9",
                  )}
                >
                  <Avatar name={item.author} size="sm" className="mt-0.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-[13px] font-medium">{item.author}</span>
                      {item.role ? <Badge tone="neutral" size="sm">{item.role}</Badge> : null}
                      <span className="text-xs text-muted-foreground tabular-nums">{item.time}</span>
                    </div>
                    <p className="mt-1.5 text-sm/6 whitespace-pre-wrap text-foreground/90">{formatMentions(item.text)}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <Reactions
                        defaultValue={item.reactions}
                        onValueChange={(next) =>
                          setComments((prev) => prev.map((c) => (c.id === item.id ? { ...c, reactions: next } : c)))
                        }
                      />
                      {!isReply ? (
                        <button
                          type="button"
                          onClick={() => setReplyingTo(item.id)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
                        >
                          <CornerDownRightIcon className="size-3" aria-hidden /> Reply
                        </button>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <form
            method="post"
            className="flex flex-col gap-3 border-t border-border pt-4"
            onSubmit={(event) => {
              event.preventDefault();
              void submitReply();
            }}
          >
            {replyingTo ? (
              <div className="flex items-center justify-between rounded-lg bg-tray px-3 py-1.5 text-xs text-muted-foreground">
                <span>Replying to {comments.find((c) => c.id === replyingTo)?.author}</span>
                <button type="button" className="text-brand hover:underline" onClick={() => setReplyingTo(null)}>
                  Cancel
                </button>
              </div>
            ) : null}

            <Field label="Add to the discussion" error={error}>
              <Textarea
                rows={3}
                readOnly={busy}
                placeholder="Write a reply. Type @ to mention someone"
                value={draft}
                onChange={(event) => {
                  setDraft(event.target.value);
                  setError("");
                }}
              />
            </Field>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Quick mentions">
                <span className="me-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <AtSignIcon className="size-3.5" aria-hidden /> Mention:
                </span>
                {mentionRoster.map((person) => (
                  <button
                    key={person}
                    type="button"
                    onClick={() => insertMention(person)}
                    className={cn(
                      "rounded-full border border-border px-2 py-0.5 text-xs transition-colors hover:bg-accent",
                      showMentions ? "border-brand/40 bg-brand/8 text-brand" : "bg-tray text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {person.split(" ")[0]}
                  </button>
                ))}
              </div>
              <Button type="submit" size="sm" loading={busy}>
                <SendIcon /> Post reply
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}
