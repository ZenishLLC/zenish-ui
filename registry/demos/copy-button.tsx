"use client";

import { CopyButton } from "@/components/ui/copy-button";

export default function CopyButtonDemo() {
  return (
    <div className="flex w-full max-w-80 flex-col items-center gap-4">
      <div className="flex w-full items-center rounded-xl border border-border bg-card py-1.5 ps-3.5 pe-1.5 font-mono text-[13px] shadow-xs">
        <span className="flex-1 truncate">npm create northwind@latest</span>
        <CopyButton value="npm create northwind@latest" aria-label="Copy command" />
      </div>
      <CopyButton variant="outline" label="Copy invite link" value="https://northwind.example/join/8f2k" />
    </div>
  );
}
