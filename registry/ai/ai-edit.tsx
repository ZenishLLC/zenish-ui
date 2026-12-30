"use client";
import { type ComponentProps, useState, useRef } from "react";
import { CheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, fieldSurface, fieldFocus } from "@/components/ui/input";
import { useAgentValue } from "@/hooks/use-agent-value";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type AiEditProps = Omit<ComponentProps<"div">, keyof AiEditData> & AiEditData;
type AiEditData = {
  value?: string;
  defaultValue?: string;
  onValueChange?: (text: string) => void;
  onRewrite: (selection: string, instruction: string) => string | Promise<string>;
  onAccept?: (text: string) => void;
  onReject?: () => void;
};
export function AiEdit({
  value,
  defaultValue = "",
  onValueChange,
  onRewrite,
  onAccept,
  onReject,
  className,
  ...props
}: AiEditProps) {
  const [text, set] = useAgentValue(value, defaultValue, onValueChange);
  const field = useRef<HTMLTextAreaElement>(null);
  const [instruction, edit] = useState(""),
    [busy, wait] = useState(false),
    [error, fail] = useState(false);
  const [proposal, save] = useState<{ source: string; start: number; end: number; result: string } | null>(null);
  const preview = proposal?.source === text ? proposal : null;
  async function rewrite(e: import("react").FormEvent) {
    e.preventDefault();
    const el = field.current;
    if (!el || busy || !instruction.trim()) return;
    const selected = el.selectionEnd > el.selectionStart;
    const start = selected ? el.selectionStart : 0,
      end = selected ? el.selectionEnd : text.length;
    wait(true);
    fail(false);
    try {
      const result = await onRewrite(text.slice(start, end), instruction);
      save({ source: text, start, end, result });
    } catch {
      fail(true);
    } finally {
      wait(false);
    }
  }
  return (
    <Card data-slot="ai-edit" className={cn("w-full max-w-md min-w-0 p-(--pad) text-sm wrap-anywhere", className)} {...props}>
      <textarea
        aria-label="Original text"
        ref={field}
        readOnly={busy || !!preview}
        className={cn(
          fieldSurface,
          fieldFocus,
          "block min-h-24 w-full resize-y rounded-none border-0 p-0 shadow-none text-sm leading-6 selection:bg-brand/20",
        )}
        value={text}
        onChange={(e) => set(e.target.value)}
      />
      {preview ? (
        <div className="mt-3">
          <p role="status" className="rounded-xl bg-tray p-3 leading-6 whitespace-pre-wrap">
            {text.slice(0, preview.start)}
            <mark className="bg-brand/15 text-foreground">{preview.result}</mark>
            {text.slice(preview.end)}
          </p>
          <div className="mt-3 flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                save(null);
                onReject?.();
                field.current?.focus();
              }}
            >
              Reject
            </Button>
            <Button
              onClick={() => {
                const next = text.slice(0, preview.start) + preview.result + text.slice(preview.end);
                set(next);
                save(null);
                onAccept?.(next);
                field.current?.focus();
              }}
            >
              <CheckIcon />
              Accept
            </Button>
          </div>
        </div>
      ) : (
        <form method="post" className="mt-3 flex gap-2 border-t pt-4" onSubmit={rewrite}>
          <Input
            aria-label="Rewrite instructions"
            placeholder="Make it shorter"
            value={instruction}
            onChange={(e) => edit(e.target.value)}
            disabled={busy}
          />
          <Button type="submit" loading={busy} disabled={!text.trim() || !instruction.trim()}>
            Rewrite
          </Button>
        </form>
      )}
      <p className="mt-2 text-xs text-muted-foreground" role="status">
        {error
          ? "Rewrite failed. Try again."
          : preview
            ? "Review the highlighted change."
            : "Select a passage or rewrite the entire text."}
      </p>
    </Card>
  );
}
