"use client";

import { MailIcon, SearchIcon } from "lucide-react";
import { Input, InputGroup } from "@/components/ui/input";

export default function InputDemo() {
  return (
    <div className="flex w-full max-w-72 flex-col gap-3">
      <Input aria-label="Project name" placeholder="Project name" />
      <InputGroup leading={<SearchIcon />} trailing={<kbd className="pe-1 font-sans text-xs">/</kbd>}>
        <Input type="search" aria-label="Search invoices" placeholder="Search invoices" />
      </InputGroup>
      <InputGroup leading={<MailIcon />}>
        <Input type="email" aria-label="Email" defaultValue="mara@northwind.example" />
      </InputGroup>
    </div>
  );
}
