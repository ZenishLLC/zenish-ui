"use client";
import { type ComponentProps, useState } from "react";
import { SearchIcon, ArrowUpRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, InputGroup } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type PromptLibraryProps = Omit<ComponentProps<"div">, keyof PromptLibraryData> & PromptLibraryData;
type PromptLibraryData = { prompts: { title: string; text: string }[]; onUse: (prompt: string) => void };
export function PromptLibrary({ prompts, onUse, className, ...props }: PromptLibraryProps) {
  const [query, set] = useState("");
  const filtered = prompts.filter((p) => (p.title + " " + p.text).toLowerCase().includes(query.toLowerCase()));
  return (
    <Card
      data-slot="prompt-library"
      className={cn("w-full max-w-md divide-y text-sm wrap-anywhere", className)}
      {...props}
    >
      <InputGroup className="h-13 rounded-none rounded-t-2xl border-0 px-(--pad) shadow-none has-[input:focus-visible]:ring-inset" leading={<SearchIcon />}>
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
          className="h-auto w-full gap-3 rounded-none px-(--pad) py-3.5 text-start whitespace-normal last:rounded-b-2xl focus-visible:-outline-offset-2"
          variant="ghost"
          onClick={() => onUse(p.text)}
        >
          <span className="min-w-0 grow">
            {p.title}
            <span className="mt-0.5 block text-[13px] font-normal text-muted-foreground">{p.text}</span>
          </span>
          <ArrowUpRightIcon aria-hidden className="text-muted-foreground rtl:-scale-x-100" />
        </Button>
      ))}
      {!filtered.length && <p className="p-(--pad) text-muted-foreground" role="status">No matching prompts</p>}
    </Card>
  );
}
