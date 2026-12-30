"use client";

import { BookOpenIcon, CreditCardIcon, FileTextIcon, LifeBuoyIcon, ReceiptIcon, RepeatIcon } from "lucide-react";
import { NavigationMenu } from "@/components/ui/navigation-menu";

const items = [
  {
    label: "Product",
    links: [
      { label: "Payments", href: "#", description: "Cards, wallets and bank transfers", icon: <CreditCardIcon /> },
      { label: "Invoices", href: "#", description: "Send, remind and reconcile", icon: <ReceiptIcon /> },
      { label: "Subscriptions", href: "#", description: "Plans, trials and proration", icon: <RepeatIcon /> },
    ],
  },
  {
    label: "Learn",
    links: [
      { label: "Guides", href: "#", description: "Start with a sample store", icon: <BookOpenIcon /> },
      { label: "API reference", href: "#", description: "Every endpoint, with examples", icon: <FileTextIcon /> },
      { label: "Support", href: "#", description: "Talk to an engineer", icon: <LifeBuoyIcon /> },
    ],
  },
  { label: "Pricing", href: "#" },
];

export default function NavigationMenuDemo() {
  return <NavigationMenu items={items} />;
}
