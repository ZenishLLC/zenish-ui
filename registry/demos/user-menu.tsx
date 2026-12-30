"use client";

import { CreditCardIcon, LifeBuoyIcon, LogOutIcon, SettingsIcon } from "lucide-react";
import { UserMenu } from "@/components/ui/user-menu";

const items = [
  [
    { label: "Settings", icon: <SettingsIcon />, trailing: "⌘," },
    { label: "Billing", icon: <CreditCardIcon /> },
    { label: "Help", icon: <LifeBuoyIcon /> },
  ],
  [{ label: "Sign out", icon: <LogOutIcon /> }],
];

export default function UserMenuDemo() {
  return (
    <div className="flex h-64 w-full max-w-60 flex-col items-end justify-between">
      <UserMenu variant="avatar" name="Ada Okafor" email="ada@fieldstone.example" items={items} />
      <div className="w-full rounded-2xl border border-border bg-card p-1 shadow-sm">
        <UserMenu name="Ada Okafor" email="ada@fieldstone.example" items={items} />
      </div>
    </div>
  );
}
