"use client";
import { type ComponentProps } from "react";
import { SendIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, fieldSurface, fieldFocus } from "@/components/ui/input";
import { useAgentValue } from "@/hooks/use-agent-value";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
type Draft = { to: string; subject: string; body: string };
export type EmailDraftProps = Omit<ComponentProps<"div">, keyof EmailDraftData> & EmailDraftData;
type EmailDraftData = {
  value?: Draft;
  defaultValue?: Draft;
  onValueChange?: (draft: Draft) => void;
  onSend: (draft: Draft) => void;
  sending?: boolean;
};
export function EmailDraft({
  value,
  defaultValue = { to: "", subject: "", body: "" },
  onValueChange,
  onSend,
  sending,
  className,
  ...props
}: EmailDraftProps) {
  const [draft, set] = useAgentValue(value, defaultValue, onValueChange);
  return (
    <Card
      data-slot="email-draft"
      className={cn(
        "w-full max-w-md min-w-0 px-(--pad) pt-2 pb-(--pad) text-sm wrap-anywhere",
        className,
      )}
      {...props}
    >
      <form
        method="post"
        onSubmit={(e) => {
          e.preventDefault();
          if (!sending) onSend(draft);
        }}
      >
        {(["to", "subject"] as const).map((key) => (
          <label key={key} className="flex items-center gap-3 border-b py-1 text-[13px] text-muted-foreground">
            <span className="w-14 shrink-0">{key === "to" ? "To" : "Subject"}</span>
            <Input
              required
              type={key === "to" ? "email" : "text"}
              className="border-none bg-transparent px-0 shadow-none"
              value={draft[key]}
              onChange={(e) => set({ ...draft, [key]: e.target.value })}
            />
          </label>
        ))}
        <textarea
          required
          aria-label="Email body"
          className={cn(
            fieldSurface,
            fieldFocus,
            "my-4 block min-h-28 w-full resize-y rounded-md border-0 p-0 shadow-none text-sm leading-6",
          )}
          value={draft.body}
          onChange={(e) => set({ ...draft, body: e.target.value })}
        />
        <div className="flex justify-end">
          <Button type="submit" loading={sending}>
            <SendIcon />
            Send email
          </Button>
        </div>
      </form>
    </Card>
  );
}
