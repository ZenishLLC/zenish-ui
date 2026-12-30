"use client";
import { type ComponentProps, useState } from "react";
import { SearchIcon, BookOpenIcon, ArrowUpRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, InputGroup } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type PromptLibraryProps = Omit<ComponentProps<"div">, keyof PromptLibraryData> & PromptLibraryData;
type PromptLibraryData = { prompts: { title: string; text: string }[]; onUse: (prompt: string) => void };
export function PromptLibrary({ prompts, onUse, className, ...props }: PromptLibraryProps) {
  const [query, set] = useState("");
  const filtered = prompts.filter((p) => (p.title + " " + p.text).toLowerCase().includes(query.toLowerCase()));
  return (
    <div
      data-slot="prompt-library"
      className={cn("grid w-full max-w-sm grid-cols-1 gap-2 text-sm", className)}
      {...props}
    >
      <InputGroup leading={<SearchIcon />}>
        <Input
          type="search"
          aria-label="Search prompts"
          value={query}
          onChange={(e) => set(e.target.value)}
          placeholder="Search prompts"
        />
      </InputGroup>
      {filtered.map((p) => (
        <Button
          key={p.title}
          className="h-auto w-full gap-3 py-2 text-start"
          variant="ghost"
          onClick={() => onUse(p.text)}
        >
          <BookOpenIcon />
          <span className="min-w-0 grow truncate">
            {p.title}
            <span className="block truncate text-xs font-normal text-muted-foreground">{p.text}</span>
          </span>
          <ArrowUpRightIcon />
        </Button>
      ))}
      {!filtered.length && <p role="status">No matching prompts</p>}
    </div>
  );
}
