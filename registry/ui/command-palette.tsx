"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { SearchIcon } from "lucide-react";
import { useEffect, useState, type ReactElement, type ReactNode } from "react";
import { Kbd } from "@/components/ui/kbd";
import { itemSurface } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

export type Command = {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Quiet text after the label. */
  hint?: string;
  keys?: string[];
  /** Extra words that should match, such as "dark" for "Change theme". */
  keywords?: string[];
  onSelect: () => void;
};
export type CommandGroup = { label: string; items: Command[] };

export type CommandPaletteProps = {
  groups: CommandGroup[];
  trigger?: ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  placeholder?: string;
  /** Opens on Command or Control plus this key. Pass `null` to turn it off. */
  hotkey?: string | null;
};

const matches = (item: Command, query: string) => {
  const text = [item.label, item.hint, ...(item.keywords ?? [])].join(" ").toLowerCase();
  return query.toLowerCase().trim().split(/\s+/).every((word) => text.includes(word));
};

export function CommandPalette({ groups, trigger, open: controlled, onOpenChange, placeholder = "Search or run a command", hotkey = "k" }: CommandPaletteProps) {
  const [inner, setInner] = useState(false);
  const [query, setQuery] = useState("");
  const open = controlled ?? inner;
  const setOpen = (next: boolean) => {
    setInner(next);
    onOpenChange?.(next);
    if (next) setQuery("");
  };
  useEffect(() => {
    if (!hotkey) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== hotkey || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setInner((was) => {
        const next = !(controlled ?? was);
        onOpenChange?.(next);
        return next;
      });
      setQuery("");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkey, controlled, onOpenChange]);

  const found = groups.map((group) => ({ ...group, items: query ? group.items.filter((item) => matches(item, query)) : group.items })).filter((group) => group.items.length);
  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      {trigger ? <DialogPrimitive.Trigger render={trigger} /> : null}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/30 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 dark:bg-black/55" />
        <DialogPrimitive.Popup
          data-slot="command-palette"
          aria-label="Command palette"
          className="fixed start-1/2 top-[14vh] z-50 flex max-h-[min(26rem,70vh)] w-[min(36rem,calc(100vw-1.5rem))] -translate-x-1/2 flex-col overflow-hidden rounded-3xl border border-border bg-popover text-popover-foreground shadow-xl transition-[opacity,scale] duration-200 ease-out outline-none data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-97 data-starting-style:opacity-0 rtl:translate-x-1/2"
        >
          <Autocomplete.Root inline open items={found} filter={null} value={query} onValueChange={setQuery} autoHighlight="always" itemToStringValue={(item: Command) => item.label}>
            <div className="flex items-center gap-2.5 border-b border-border px-4">
              <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
              <Autocomplete.Input aria-label={placeholder} placeholder={placeholder} className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground pointer-coarse:text-base" />
              <Kbd keys="esc" />
            </div>
            <Autocomplete.List className="min-h-0 flex-1 scroll-py-1.5 overflow-y-auto overscroll-contain p-1.5">
              {found.map((group) => (
                <Autocomplete.Group key={group.label} items={group.items} className="not-first:mt-1.5">
                  <Autocomplete.GroupLabel className="px-2.5 pt-1.5 pb-1 text-xs text-muted-foreground">{group.label}</Autocomplete.GroupLabel>
                  {group.items.map((item) => (
                    <Autocomplete.Item
                      key={item.id}
                      value={item}
                      onClick={() => {
                        setOpen(false);
                        item.onSelect();
                      }}
                      className={cn(itemSurface, "min-h-9 rounded-xl px-2.5")}
                    >
                      {item.icon ? <span className="flex text-muted-foreground">{item.icon}</span> : null}
                      <span className="truncate">{item.label}</span>
                      {item.hint ? <span className="truncate text-[13px] text-muted-foreground">{item.hint}</span> : null}
                      {item.keys ? <Kbd keys={item.keys} className="ms-auto" /> : null}
                    </Autocomplete.Item>
                  ))}
                </Autocomplete.Group>
              ))}
              {found.length ? null : <p className="px-4 py-10 text-center text-[13px] text-muted-foreground">Nothing matches “{query}”. Try fewer words.</p>}
            </Autocomplete.List>
          </Autocomplete.Root>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
