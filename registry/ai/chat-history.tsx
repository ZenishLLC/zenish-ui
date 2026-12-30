"use client";
import { type ComponentProps, useState } from "react";
import { SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, InputGroup } from "@/components/ui/input";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type ChatHistoryProps = Omit<ComponentProps<"div">, keyof ChatHistoryData> & ChatHistoryData;
type ChatHistoryData = {
  items: { id: string; label: string; group: string }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
};
export function ChatHistory({ items, value, defaultValue = "", onValueChange, className, ...props }: ChatHistoryProps) {
  const [current, set] = useAgentValue(value, defaultValue, onValueChange);
  const [query, setQuery] = useState("");
  const matches = items.filter((m) => m.label.toLowerCase().includes(query.toLowerCase()));
  return (
    <div data-slot="chat-history" className={cn("w-full max-w-64", className)} {...props}>
      <InputGroup leading={<SearchIcon />}>
        <Input
          type="search"
          aria-label="Search chats"
          placeholder="Search chats"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </InputGroup>
      {!matches.length && (
        <p role="status" className="py-4 text-sm">
          No matching chats
        </p>
      )}
      {Array.from(new Set(matches.map((m) => m.group))).map((group) => (
        <section key={group}>
          <h3 className="px-3 pt-5 pb-1 text-xs font-medium text-muted-foreground">{group}</h3>
          {matches
            .filter((m) => m.group === group)
            .map((m) => (
              <Button
                className="h-9 w-full justify-start font-normal aria-[current=true]:bg-foreground/5 aria-[current=true]:font-medium"
                key={m.id}
                variant="ghost"
                aria-current={current === m.id}
                onClick={() => set(m.id)}
              >
                <span className="truncate">{m.label}</span>
              </Button>
            ))}
        </section>
      ))}
    </div>
  );
}
