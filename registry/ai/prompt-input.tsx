"use client";
import { type ComponentProps, type ReactNode, useState, useRef } from "react";
import { PlusIcon, SquareIcon, ArrowUpIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Attachment } from "@/components/ai/attachment";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type PromptInputProps = Omit<ComponentProps<"div">, keyof PromptInputData> & PromptInputData;
type PromptInputData = {
  value?: string;
  defaultValue?: string;
  onValueChange?: (text: string) => void;
  onSend: (text: string, files: File[]) => void;
  onStop?: () => void;
  model?: ReactNode;
  voice?: ReactNode;
  placeholder?: string;
  attachments?: ReactNode;
};
export function PromptInput({
  value,
  defaultValue = "",
  onValueChange,
  onSend,
  onStop,
  model,
  voice,
  placeholder = "Ask a question",
  attachments,
  className,
  ...props
}: PromptInputProps) {
  const [text, setText] = useAgentValue(value, defaultValue, onValueChange);
  const [files, setFiles] = useState<File[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const ready = !!text.trim() || files.length > 0;
  function send() {
    if (!ready || onStop) return;
    onSend(text, files);
    setText("");
    setFiles([]);
  }
  return (
    <div
      data-slot="prompt-input"
      className={cn(
        "w-full max-w-md rounded-3xl border border-input bg-card p-3 shadow-sm transition-shadow focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20",
        className,
      )}
      {...props}
    >
      {attachments}
      {files.map((file, i) => (
        <Attachment
          className="mb-2 border-0 bg-tray shadow-none"
          key={i}
          name={file.name}
          detail={Math.ceil(file.size / 1024) + " KB"}
          onRemove={() => setFiles(files.filter((_, j) => i !== j))}
        />
      ))}
      <textarea
        aria-label="Message"
        rows={1}
        className="mt-1 mb-3 block max-h-40 min-h-12 w-full resize-none px-2 text-sm leading-6 outline-none [field-sizing:content] pointer-coarse:text-base"
        placeholder={placeholder}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            send();
          }
        }}
      />
      <div className="flex flex-wrap items-center gap-1">
        <input
          type="file"
          multiple
          hidden
          ref={input}
          onChange={(e) => {
            setFiles([...files, ...Array.from(e.target.files ?? [])]);
            e.target.value = "";
          }}
        />
        <Button size="icon" variant="ghost" aria-label="Attach files" onClick={() => input.current?.click()}>
          <PlusIcon />
        </Button>
        {model}
        <div className="ms-auto">{voice}</div>
        {onStop ? (
          <Button size="icon" shape="pill" aria-label="Stop" onClick={onStop}>
            <SquareIcon className="size-3 fill-current" />
          </Button>
        ) : (
          <Button size="icon" shape="pill" disabled={!ready} aria-label="Send" onClick={send}>
            <ArrowUpIcon />
          </Button>
        )}
      </div>
    </div>
  );
}
