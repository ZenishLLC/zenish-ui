import { Kbd } from "@/components/ui/kbd";

const shortcuts = [
  { label: "Search", keys: ["⌘", "K"] },
  { label: "New issue", keys: "C" },
  { label: "Assign to me", keys: ["⇧", "I"] },
  { label: "Send", keys: ["⌘", "↵"] },
];

export default function KbdDemo() {
  return (
    <dl className="flex w-full max-w-60 flex-col gap-3 text-sm">
      {shortcuts.map((shortcut) => (
        <div key={shortcut.label} className="flex items-center justify-between">
          <dt>{shortcut.label}</dt>
          <dd>
            <Kbd keys={shortcut.keys} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
