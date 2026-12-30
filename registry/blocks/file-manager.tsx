"use client";
import { Button } from "@/components/ui/button";
import { FileUpload, formatBytes } from "@/components/ui/file-upload";
import { Input } from "@/components/ui/input";
import { List, ListItem } from "@/components/ui/list-item";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { FileIcon, XIcon } from "lucide-react";
import { type ComponentProps, useRef, useState } from "react";

export type FileManagerProps = Omit<
  ComponentProps<"section">,
  "heading" | "accept" | "onFiles" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  accept?: string;
  onFiles?: (files: File[]) => void;
  value?: { id: string; name: string; size: number; file?: File }[];
  defaultValue?: { id: string; name: string; size: number; file?: File }[];
  onValueChange?: (next: { id: string; name: string; size: number; file?: File }[]) => void;
};
export function FileManager({
  heading = "Project files",
  accept = ".pdf,image/*",
  onFiles,
  value,
  defaultValue = [
    { id: "proof", name: "Estuary-proof.pdf", size: 4250000 },
    { id: "cover", name: "Cover-scan.png", size: 680000 },
  ],
  onValueChange,
  className,
  ...rest
}: FileManagerProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const sequence = useRef(0);
  const [query, setQuery] = useState("");
  const matches = current.filter((f) => f.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <section
      data-slot="file-manager"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <FileUpload
        className="my-6"
        accept={accept}
        onFiles={(files) => {
          onFiles?.(files);
          change([
            ...current,
            ...files.map((f, i) => ({
              id: `local-${sequence.current++}-${i}`,
              name: f.name,
              size: f.size,
              file: f,
            })),
          ]);
        }}
      />
      <Input
        className="mb-4"
        aria-label="Search files"
        type="search"
        placeholder="Search files"
        onChange={(e) => setQuery(e.target.value)}
      />
      {matches.length ? (
        <List>
          {matches.map((f) => (
            <ListItem
              key={f.id}
              title={f.name}
              description={formatBytes(f.size)}
              media={<FileIcon />}
              trailing={
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={"Remove " + f.name}
                  onClick={() => change(current.filter((x) => x.id !== f.id))}
                >
                  <XIcon />
                </Button>
              }
            />
          ))}
        </List>
      ) : (
        <p role="status">{query ? "No matching files." : "Add a file to begin."}</p>
      )}
    </section>
  );
}
