"use client";

import { Resizable } from "@/components/ui/resizable";

const mail = [
  ["Ada Okafor", "February numbers"],
  ["Tomás Vega", "Refund for order 4818"],
  ["Lee Chen", "Audit checklist"],
  ["Priya Raman", "Photos from the shoot"],
];

export default function ResizableDemo() {
  return (
    <div className="h-64 w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <Resizable
        defaultSize={42}
        aria-label="Resize the inbox"
        start={
          <ul className="p-1.5 text-[13px]">
            {mail.map(([from, subject], i) => (
              <li key={from} className={`rounded-lg px-2.5 py-2 ${i === 0 ? "bg-accent" : ""}`}>
                <p className="truncate font-medium">{from}</p>
                <p className="truncate text-muted-foreground">{subject}</p>
              </li>
            ))}
          </ul>
        }
        end={
          <div className="p-4 text-[13px]/5">
            <p className="font-medium">February numbers</p>
            <p className="mt-2 text-muted-foreground">Revenue is up 12% on January. The full sheet is attached, with returns on the second tab.</p>
          </div>
        }
      />
    </div>
  );
}
