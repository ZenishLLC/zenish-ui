"use client";

import { ArchiveIcon, ClockIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SwipeActions } from "@/components/ui/swipe-actions";

const start = [
  { id: "1", from: "Birchwood Rail", text: "Your train leaves from platform 4" },
  { id: "2", from: "Ada Okafor", text: "Can you look at the February sheet?" },
  { id: "3", from: "Corner Studio", text: "The room is booked for Tuesday" },
];

export default function SwipeActionsDemo() {
  const [mail, setMail] = useState(start);
  const drop = (id: string) => setMail((list) => list.filter((item) => item.id !== id));
  return (
    <div className="w-full max-w-80 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      {mail.map((item) => (
        <SwipeActions
          key={item.id}
          className="border-b border-border last:border-0"
          actions={[
            { label: "Later", icon: <ClockIcon />, tone: "neutral", onSelect: () => drop(item.id) },
            { label: "Archive", icon: <ArchiveIcon />, tone: "brand", onSelect: () => drop(item.id) },
            { label: "Delete", icon: <Trash2Icon />, tone: "destructive", onSelect: () => drop(item.id) },
          ]}
        >
          <div className="px-4 py-3">
            <p className="font-medium">{item.from}</p>
            <p className="truncate text-[13px] text-muted-foreground">{item.text}</p>
          </div>
        </SwipeActions>
      ))}
      {mail.length ? null : (
        <div className="flex flex-col items-center gap-2 py-8 text-[13px] text-muted-foreground">
          Inbox clear <Button size="sm" variant="outline" onClick={() => setMail(start)}>Bring them back</Button>
        </div>
      )}
    </div>
  );
}
