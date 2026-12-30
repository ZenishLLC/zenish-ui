"use client";

import { BellIcon, HomeIcon, SearchIcon, UserIcon } from "lucide-react";
import { BottomNav } from "@/components/ui/bottom-nav";

export default function BottomNavDemo() {
  return (
    <BottomNav
      items={[
        { id: "home", label: "Home", icon: <HomeIcon /> },
        { id: "search", label: "Search", icon: <SearchIcon /> },
        { id: "alerts", label: "Alerts", icon: <BellIcon />, badge: 3 },
        { id: "you", label: "You", icon: <UserIcon /> },
      ]}
    />
  );
}
