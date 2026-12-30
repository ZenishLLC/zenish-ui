"use client";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { SendIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";

export type CommentThreadProps = Omit<
  ComponentProps<"section">,
  "heading" | "author" | "onSend" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  author?: string;
  onSend?: (text: string) => void | Promise<void>;
  value?: [string, string][];
  defaultValue?: [string, string][];
  onValueChange?: (next: [string, string][]) => void;
};
export function CommentThread({
  heading = "Cover discussion",
  author = "You",
  onSend,
  value,
  defaultValue = [
    ["Mio Reed", "Can we move the title up a little? The last line sits on the fold."],
    ["Sana Bell", "I moved it up by 4 mm in the latest proof."],
  ],
  onValueChange,
  className,
  ...rest
}: CommentThreadProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <section
      data-slot="comment-thread"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <div role="log" aria-label="Conversation" className="my-6 grid gap-5">
        {current.map(([name, text], i) => (
          <div key={i} className="flex gap-3 border-b pb-5">
            <Avatar name={name} />
            <div>
              <p className="font-medium">{name}</p>
              <p className="mt-1 whitespace-pre-wrap leading-6 text-muted-foreground">{text}</p>
            </div>
          </div>
        ))}
      </div>
      <form
        className="grid gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          const text = draft.trim();
          if (!text) {
            setError("Write a reply first.");
            return;
          }
          setBusy(true);
          try {
            await onSend?.(text);
            change([...current, [author, text]]);
            setDraft("");
            setError("");
          } catch {
            setError("Reply failed. Try sending it again.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <Field label="Your reply" error={error}>
          <Textarea
            readOnly={busy}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setError("");
            }}
          />
        </Field>
        <Button type="submit" loading={busy} className="justify-self-end">
          <SendIcon />
          Send reply
        </Button>
      </form>
    </section>
  );
}
