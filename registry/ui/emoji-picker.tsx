"use client";

import { SearchIcon } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { Input, InputGroup } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type EmojiGroup = { label: string; items: [emoji: string, name: string][] };

export const emojiGroups: EmojiGroup[] = [
  { label: "Smileys", items: [["😀", "grin"], ["😄", "smile happy"], ["😂", "laugh tears"], ["😊", "blush"], ["😍", "love eyes"], ["😎", "cool sunglasses"], ["🤔", "thinking"], ["🙃", "upside down"], ["😴", "sleep"], ["😬", "grimace awkward"], ["😢", "sad cry"], ["😡", "angry"], ["🥳", "party celebrate"], ["🤯", "mind blown"], ["🫠", "melting"], ["🫡", "salute"]] },
  { label: "People", items: [["👍", "thumbs up yes"], ["👎", "thumbs down no"], ["👏", "clap"], ["🙌", "raised hands"], ["🙏", "thanks please"], ["👋", "wave hello"], ["💪", "strong muscle"], ["🤝", "handshake deal"], ["👀", "eyes looking"], ["🧠", "brain"], ["✍️", "writing"], ["🤞", "fingers crossed luck"]] },
  { label: "Nature", items: [["🌱", "seedling plant"], ["🌳", "tree"], ["🌸", "blossom flower"], ["🌵", "cactus"], ["🐝", "bee"], ["🐢", "turtle"], ["🦊", "fox"], ["🐙", "octopus"], ["🌊", "wave water"], ["🔥", "fire hot"], ["⛄", "snowman winter"], ["🌈", "rainbow"]] },
  { label: "Food", items: [["☕", "coffee"], ["🍵", "tea"], ["🍞", "bread"], ["🧀", "cheese"], ["🍜", "noodles ramen"], ["🍕", "pizza"], ["🌮", "taco"], ["🍣", "sushi"], ["🍎", "apple"], ["🍋", "lemon"], ["🎂", "cake birthday"], ["🍿", "popcorn"]] },
  { label: "Things", items: [["🚀", "rocket ship launch"], ["💡", "idea light bulb"], ["📌", "pin"], ["📎", "paperclip"], ["📅", "calendar date"], ["📈", "chart up growth"], ["🔒", "lock private"], ["🔑", "key"], ["🛠️", "tools fix"], ["🎯", "target goal"], ["🎧", "headphones music"], ["🚲", "bike"], ["✈️", "plane travel"], ["🏠", "home house"], ["💰", "money"], ["🎁", "gift"]] },
  { label: "Symbols", items: [["❤️", "heart love"], ["💙", "blue heart"], ["💚", "green heart"], ["✅", "check done yes"], ["❌", "cross no"], ["⚠️", "warning"], ["❓", "question"], ["💯", "hundred perfect"], ["♻️", "recycle"], ["🎉", "tada celebrate"], ["⭐", "star"], ["💬", "speech comment"]] },
];

export type EmojiPickerProps = {
  onPick: (emoji: string, name: string) => void;
  groups?: EmojiGroup[];
  className?: string;
};

const columns = 8;

export function EmojiPicker({ onPick, groups = emojiGroups, className }: EmojiPickerProps) {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState<[string, string]>();
  const [cursor, setCursor] = useState(0);
  const grid = useRef<HTMLDivElement>(null);
  const words = query.toLowerCase().trim();
  const found = groups.map((group) => ({ ...group, items: group.items.filter(([, name]) => name.includes(words)) })).filter((group) => group.items.length);
  const total = found.reduce((sum, group) => sum + group.items.length, 0);
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(total - 1, cursor + step));
    setCursor(next);
    grid.current?.querySelectorAll("button")[next]?.focus();
  };
  let index = -1;
  return (
    <div data-slot="emoji-picker" className={cn("flex h-76 w-72 flex-col overflow-hidden", className)}>
      <div className="p-2">
        <InputGroup leading={<SearchIcon />}>
          <Input
            type="search"
            aria-label="Search emoji"
            placeholder="Search emoji"
            value={query}
            onValueChange={(next) => {
              setQuery(next);
              setCursor(0);
            }}
            onKeyDown={(event) => {
              if (event.key !== "ArrowDown") return;
              event.preventDefault();
              grid.current?.querySelector("button")?.focus();
            }}
          />
        </InputGroup>
      </div>
      <div ref={grid} onKeyDown={onKeyDown} onPointerLeave={() => setShown(undefined)} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-1">
        {found.map((group) => (
          <div key={group.label} role="group" aria-label={group.label}>
            <p className="sticky top-0 z-1 bg-popover px-1 pt-1.5 pb-1 text-xs text-muted-foreground">{group.label}</p>
            <div className="grid grid-cols-8">
              {group.items.map(([emoji, name]) => {
                index += 1;
                const at = index;
                return (
                  <button
                    key={emoji}
                    type="button"
                    aria-label={name}
                    tabIndex={at === cursor ? 0 : -1}
                    onClick={() => onPick(emoji, name)}
                    onFocus={() => {
                      setCursor(at);
                      setShown([emoji, name]);
                    }}
                    onPointerEnter={() => setShown([emoji, name])}
                    className="grid aspect-square cursor-default place-items-center rounded-lg text-xl/none transition-[background-color,scale] duration-150 outline-none hover:bg-accent focus-visible:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:scale-88"
                  >
                    {emoji}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {total ? null : <p className="py-12 text-center text-[13px] text-muted-foreground">No emoji for “{query}”.</p>}
      </div>
      <div aria-hidden className="flex h-10 shrink-0 items-center gap-2 border-t border-border px-3 text-[13px] text-muted-foreground">
        {shown ? <><span className="text-lg/none">{shown[0]}</span> {shown[1]}</> : "Pick an emoji"}
      </div>
    </div>
  );
}
