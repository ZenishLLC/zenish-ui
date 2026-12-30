import { Marquee } from "@/components/ui/marquee";

const names = ["Northwind", "Fieldstone", "Harbor & Pine", "Kestrel Labs", "Ola Studio", "Birchwood"];

/** Simple drawn marks stand in for customer logos. */
const marks = ["M4 12 12 4l8 8-8 8z", "M4 20V4h7a9 9 0 0 1 9 9v7z", "M12 3a9 9 0 1 0 9 9h-9z", "M3 12a9 9 0 0 1 18 0z M3 15h18v5H3z", "M4 4h7v7H4zM13 13h7v7h-7zM13 4h7v7h-7z", "M12 3l9 16H3z"];

export default function MarqueeDemo() {
  return (
    <Marquee gap="2.25rem" duration={26}>
      {names.map((name, i) => (
        <span key={name} className="flex items-center gap-2 text-base font-semibold tracking-tight text-muted-foreground">
          <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden>
            <path d={marks[i]} />
          </svg>
          {name}
        </span>
      ))}
    </Marquee>
  );
}
