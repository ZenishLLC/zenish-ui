"use client";

import { FileIcon, FileTextIcon, ImageIcon, RotateCwIcon, UploadIcon, XIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useState, type DragEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type UploadItem = {
  id: string;
  name: string;
  size: number;
  /** 0 to 100. Leave out once the file is done. */
  progress?: number;
  error?: string;
};
export type FileUploadProps = {
  items?: UploadItem[];
  /** Receives files that passed the checks. */
  onFiles: (files: File[]) => void;
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  accept?: string;
  multiple?: boolean;
  /** Bytes. */
  maxSize?: number;
  /** Line under the prompt, such as "PNG or PDF, up to 10 MB". */
  hint?: ReactNode;
  disabled?: boolean;
  className?: string;
};

export const formatBytes = (bytes: number) => {
  const step = bytes < 1000 ? 0 : bytes < 1e6 ? 1 : bytes < 1e9 ? 2 : 3;
  return `${(bytes / 1000 ** step).toLocaleString("en-US", { maximumFractionDigits: step ? 1 : 0 })} ${["B", "KB", "MB", "GB"][step]}`;
};
const accepts = (file: File, accept?: string) =>
  !accept || accept.split(",").map((rule) => rule.trim().toLowerCase()).some((rule) => (rule.startsWith(".") ? file.name.toLowerCase().endsWith(rule) : rule.endsWith("/*") ? file.type.startsWith(rule.slice(0, -1)) : file.type === rule));
const iconFor = (name: string) => (/\.(png|jpe?g|gif|webp|svg|avif)$/i.test(name) ? <ImageIcon /> : /\.(pdf|docx?|txt|md|csv)$/i.test(name) ? <FileTextIcon /> : <FileIcon />);

export function FileUpload({ items = [], onFiles, onRemove, onRetry, accept, multiple = true, maxSize, hint, disabled, className }: FileUploadProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [over, setOver] = useState(false);
  const [problem, setProblem] = useState<string>();
  const take = (list: FileList | null) => {
    const files = [...(list ?? [])].slice(0, multiple ? undefined : 1);
    const wrong = files.find((file) => !accepts(file, accept));
    const large = files.find((file) => maxSize && file.size > maxSize);
    setProblem(wrong ? `${wrong.name} is not a supported type.` : large ? `${large.name} is larger than ${formatBytes(maxSize!)}.` : undefined);
    const good = files.filter((file) => accepts(file, accept) && !(maxSize && file.size > maxSize));
    if (good.length) onFiles(good);
  };
  const onDrag = (event: DragEvent, inside: boolean) => {
    event.preventDefault();
    if (inside || !event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(inside && !disabled);
  };
  return (
    <div data-slot="file-upload" className={cn("flex w-full flex-col gap-2", className)}>
      <label
        htmlFor={id}
        onDragEnter={(event) => onDrag(event, true)}
        onDragOver={(event) => onDrag(event, true)}
        onDragLeave={(event) => onDrag(event, false)}
        onDrop={(event) => {
          onDrag(event, false);
          setOver(false);
          if (!disabled) take(event.dataTransfer.files);
        }}
        className={cn(
          "group flex cursor-default flex-col items-center rounded-2xl border border-dashed border-foreground/20 bg-card px-6 py-7 text-center transition-[border-color,background-color] duration-200 ease-out hover:border-foreground/35 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
          over && "border-brand bg-[color-mix(in_oklab,var(--brand)_5%,var(--card))]",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        <span className={cn("mb-3 grid size-10 place-items-center rounded-xl border border-border bg-card text-muted-foreground shadow-sm transition-[translate,color] duration-300 ease-spring", over && "-translate-y-1 text-brand")}>
          <UploadIcon className="size-4.5" />
        </span>
        <span className="text-sm font-medium">{over ? "Drop to upload" : "Drop files here or browse"}</span>
        {hint ? <span className="mt-0.5 text-[13px] text-muted-foreground">{hint}</span> : null}
        <input
          id={id}
          type="file"
          className="sr-only"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(event) => {
            take(event.target.files);
            event.target.value = "";
          }}
        />
      </label>
      <p role="alert" className={cn("text-[13px] text-destructive", !problem && "hidden")}>
        {problem}
      </p>
      <ul className="flex flex-col empty:hidden">
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.li key={item.id} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={reduce ? instant : motionPresets.glide} className="overflow-hidden">
              <div className="flex items-center gap-3 py-1.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-foreground/6 text-muted-foreground [&_svg]:size-4">{iconFor(item.name)}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-3 text-[13px]">
                    <span className="truncate font-medium">{item.name}</span>
                    <span className="shrink-0 text-muted-foreground tabular-nums">{item.progress === undefined ? formatBytes(item.size) : `${Math.round(item.progress)}%`}</span>
                  </div>
                  {item.error ? (
                    <p className="text-xs text-destructive">{item.error}</p>
                  ) : item.progress === undefined ? (
                    <p className="text-xs text-muted-foreground">Uploaded</p>
                  ) : (
                    <div role="progressbar" aria-label={`Uploading ${item.name}`} aria-valuenow={Math.round(item.progress)} className="mt-1.5 h-1 overflow-hidden rounded-full bg-foreground/9">
                      <div className="h-full rounded-full bg-brand transition-[width] duration-300 ease-out" style={{ width: `${item.progress}%` }} />
                    </div>
                  )}
                </div>
                {item.error && onRetry ? (
                  <Button variant="ghost" size="icon-sm" aria-label={`Retry ${item.name}`} onClick={() => onRetry(item.id)}>
                    <RotateCwIcon />
                  </Button>
                ) : null}
                {onRemove ? (
                  <Button variant="ghost" size="icon-sm" aria-label={`Remove ${item.name}`} className="text-muted-foreground" onClick={() => onRemove(item.id)}>
                    <XIcon />
                  </Button>
                ) : null}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
