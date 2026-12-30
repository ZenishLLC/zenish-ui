"use client";

import { Card } from "@/components/ui/card";
import { InlineEdit } from "@/components/ui/inline-edit";

export default function InlineEditDemo() {
  return (
    <Card className="w-full max-w-80 p-5">
      <InlineEdit aria-label="Project title" defaultValue="Spring catalogue" className="text-lg font-medium" />
      <p className="mt-1 text-[13px] text-muted-foreground">Click the title to rename it. Escape cancels.</p>
      <dl className="mt-4 grid grid-cols-[5rem_1fr] items-center gap-y-2 text-[13px]">
        <dt className="text-muted-foreground">Client</dt>
        <dd>
          <InlineEdit aria-label="Client" defaultValue="Harbor & Pine" />
        </dd>
        <dt className="text-muted-foreground">Code</dt>
        <dd>
          <InlineEdit aria-label="Code" placeholder="Add a code" />
        </dd>
      </dl>
    </Card>
  );
}
