"use client";

import { type ComponentProps, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MentionInput } from "@/components/ui/mention-input";
import { Reactions, type Reaction } from "@/components/ui/reactions";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type ThreadComment = {
  id: string;
  author: string;
  role?: string;
  time: string;
  /** Write a mention as "@" and the full name. */
  text: string;
  replyTo?: string;
  reactions?: Reaction[];
};

export type CommentThreadProps = Omit<ComponentProps<"section">, "value" | "defaultValue"> & {
  heading?: string;
  /** What the thread is about, such as a page or a drawing. */
  context?: string;
  author?: string;
  comments?: ThreadComment[];
  onSend?: (text: string) => void | Promise<void>;
  onResolvedChange?: (resolved: boolean) => void;
  /** Short form: a list of [author, text]. */
  value?: [string, string][];
  defaultValue?: [string, string][];
  onValueChange?: (next: [string, string][]) => void;
};

const defaultComments: ThreadComment[] = [
  {
    id: "c1",
    author: "Mina Sato",
    role: "Architect",
    time: "9:12 AM",
    text: "@Callum Reid can we space the timber slats on the north side a little wider, 22 cm in place of 18? The reading room would get noticeably more light on winter mornings.",
    reactions: [
      { emoji: "👍", label: "Thumbs up", count: 3, mine: true },
      { emoji: "👀", label: "Looking", count: 1 },
    ],
  },
  { id: "c2", author: "Callum Reid", role: "Engineer", time: "9:34 AM", replyTo: "c1", text: "Yes. I checked the wind load and the same cedar still holds with room to spare. We also save 11 meters of timber per bay.", reactions: [{ emoji: "🎉", label: "Celebrate", count: 2 }] },
  { id: "c3", author: "Ravi Patel", role: "Lighting", time: "10:02 AM", replyTo: "c1", text: "No glare on the desks either, even in the late afternoon.", reactions: [] },
  { id: "c4", author: "Nora Hayes", role: "Project manager", time: "10:18 AM", text: "Good. When @Mina Sato signs the drawing, I will add it to Thursday’s permit papers.", reactions: [] },
];
const link = "text-[13px] font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function CommentThread({
  heading = "Spacing of the north slats",
  context = "Oakview Library, drawing A-302",
  author = "You",
  comments: given = defaultComments,
  onSend,
  onResolvedChange,
  value,
  defaultValue,
  onValueChange,
  className,
  ...rest
}: CommentThreadProps) {
  const [pairs, setPairs] = useAgentValue(value, defaultValue ?? [], onValueChange);
  const [local, setLocal] = useState(given);
  const comments = value || defaultValue ? pairs.map(([name, text], i): ThreadComment => ({ id: `pair-${i}`, author: name, time: "", text })) : local;
  const [resolved, setResolved] = useState(false);
  const [replyTo, setReplyTo] = useState<ThreadComment>();
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const people = [...new Map(comments.filter((item) => item.author !== author).map((item) => [item.author, { id: item.author, name: item.author, detail: item.role }])).values()];
  const threads = comments.filter((item) => !comments.some((other) => other.id === item.replyTo));

  async function send() {
    const text = draft.trim();
    if (busy) return;
    if (!text) return setError("Write something first.");
    setBusy(true);
    setError("");
    try {
      await onSend?.(text);
      setLocal((prev) => [...prev, { id: `c-${Date.now()}`, author, time: "Just now", text, replyTo: replyTo?.id, reactions: [] }]);
      setPairs([...pairs, [author, text]]);
      setDraft("");
      setReplyTo(undefined);
      setNotice("Comment posted.");
    } catch {
      setError("Your comment was not posted. Try again.");
    } finally {
      setBusy(false);
    }
  }

  /** Sets the names of people in the thread in medium weight. */
  function withMentions(text: string) {
    const names = [...people.map((person) => person.name), author].map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    return text.split(new RegExp(`(@(?:${names.join("|")}))`)).map((part, i) => (i % 2 ? <span key={i} className="font-medium">{part}</span> : part));
  }

  const row = (item: ThreadComment, reply = false) => (
    <article key={item.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
      <Avatar name={item.author} size={reply ? "sm" : "md"} />
      <div className="min-w-0">
        <p className={cn("flex flex-wrap items-baseline gap-x-2", reply ? "pt-0.5" : "pt-1.5")}>
          <span className="font-medium">{item.author}</span>
          {item.role ? <span className="text-[13px] text-muted-foreground">{item.role}</span> : null}
          <time className="ms-auto text-[13px] text-muted-foreground tabular-nums">{item.time}</time>
        </p>
        <p className="mt-1 text-[15px]/6 text-pretty whitespace-pre-wrap">{withMentions(item.text)}</p>
        <div className="mt-2 flex items-center gap-3">
          <Reactions defaultValue={item.reactions} onValueChange={(reactions) => setLocal((prev) => prev.map((other) => (other.id === item.id ? { ...other, reactions } : other)))} />
          {reply ? null : (
            <button type="button" className={link} aria-label={`Reply to ${item.author}`} onClick={() => setReplyTo(item)}>
              Reply
            </button>
          )}
        </div>
      </div>
    </article>
  );

  return (
    <section data-slot="comment-thread" className={cn("mx-auto w-full max-w-2xl px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10", className)} {...rest}>
      <p role="status" className="sr-only">{notice}</p>
      <header className="flex items-start justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-medium tracking-tight text-balance">{heading}</h1>
          <p className="mt-1 text-muted-foreground">{context}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {resolved ? <Badge dot tone="success" className="text-[13px] max-sm:hidden">Resolved</Badge> : null}
          <Button
            variant="outline"
            onClick={() => {
              setResolved(!resolved);
              onResolvedChange?.(!resolved);
              setNotice(resolved ? "The thread is open again." : "The thread is resolved.");
            }}
          >
            {resolved ? "Reopen" : "Resolve"}
          </Button>
        </div>
      </header>

      <div role="log" aria-label="Comments" className="grid gap-7 py-7">
        {threads.map((item) => {
          const replies = comments.filter((other) => other.replyTo === item.id);
          return (
            <div key={item.id} className="grid gap-5">
              {row(item)}
              {replies.length ? <div className="grid gap-5 ps-11">{replies.map((other) => row(other, true))}</div> : null}
            </div>
          );
        })}
      </div>

      <form
        method="post"
        className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 border-t border-border pt-5"
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <Avatar name={author} />
        <div className="grid gap-2.5">
          {replyTo ? (
            <p className="flex justify-between gap-4 pt-1.5 text-[13px] text-muted-foreground">
              Replying to {replyTo.author}
              <button type="button" className={link} onClick={() => setReplyTo(undefined)}>Cancel</button>
            </p>
          ) : null}
          <MentionInput
            aria-label={replyTo ? `Reply to ${replyTo.author}` : "Write a comment"}
            people={people}
            placeholder="Write a comment, or type @ to mention someone"
            value={draft}
            onValueChange={(text) => {
              setDraft(text);
              setError("");
            }}
          />
          <div className="flex items-center justify-end gap-3">
            {error ? <p role="alert" className="me-auto text-[13px] text-destructive">{error}</p> : null}
            <Button type="submit" loading={busy}>Comment</Button>
          </div>
        </div>
      </form>
    </section>
  );
}
