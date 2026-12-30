"use client";

import { useState } from "react";
import { PullToRefresh } from "@/components/ui/pull-to-refresh";

const news = ["The 9:25 ferry now leaves from berth 2", "Winds easing after noon", "Bike spaces left on the 17:40 sailing", "Café on deck 3 opens at 8:00", "Lost: one red mitten", "Tides table updated for March"];

export default function PullToRefreshDemo() {
  const [items, setItems] = useState(news);
  return (
    <PullToRefresh aria-label="Ferry news" className="h-72 w-full max-w-76 rounded-2xl border border-border bg-tray shadow-sm" onRefresh={async () => {
      await new Promise((done) => setTimeout(done, 1200));
      setItems((list) => [list.at(-1)!, ...list.slice(0, -1)]);
    }}>
      <ul>
        {items.map((item) => (
          <li key={item} className="border-b border-border px-4 py-3.5 last:border-0">{item}</li>
        ))}
      </ul>
    </PullToRefresh>
  );
}
