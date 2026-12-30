"use client";

import { FolderIcon } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export default function BreadcrumbDemo() {
  return (
    <div className="flex flex-col gap-5">
      <Breadcrumb items={[{ label: "Projects", href: "#", icon: <FolderIcon /> }, { label: "Website", href: "#" }, { label: "Launch plan" }]} />
      <Breadcrumb
        items={[
          { label: "Northwind", href: "#" },
          { label: "Engineering", href: "#" },
          { label: "Platform", href: "#" },
          { label: "Billing", href: "#" },
          { label: "Runbooks", href: "#" },
          { label: "Refund queue" },
        ]}
      />
    </div>
  );
}
