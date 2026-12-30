"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { NotificationStack } from "@/components/ui/notification-stack";

const start = [
  { id: "1", title: "Priya Raman", text: "The photos are up. Pick your three favorites by Friday.", time: "now" },
  { id: "2", title: "Jonas Weber", text: "Moved our call to 3 p.m.", time: "12m" },
  { id: "3", title: "Ada Okafor", text: "Signed the lease.", time: "1h" },
  { id: "4", title: "Lee Chen", text: "Can you water the plants this weekend?", time: "2h" },
];

export default function NotificationStackDemo() {
  const [items, setItems] = useState(start);
  return (
    <div className="h-88 w-full max-w-84">
      <NotificationStack title="Messages" items={items.map((item) => ({ ...item, media: <Avatar name={item.title} /> }))} onDismiss={(id) => setItems((list) => list.filter((item) => item.id !== id))} onClear={() => setItems([])} />
    </div>
  );
}
