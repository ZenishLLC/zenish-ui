"use client";

import { useState } from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function FieldDemo() {
  const [slug, setSlug] = useState("Northwind App");
  const valid = /^[a-z0-9-]+$/.test(slug);
  return (
    <div className="flex w-full max-w-72 flex-col gap-4">
      <Field label="Workspace name" description="Shown to everyone you invite.">
        <Input defaultValue="Northwind" />
      </Field>
      <Field label="URL" error={valid ? undefined : "Use lowercase letters, numbers and dashes."}>
        <Input value={slug} onChange={(event) => setSlug(event.target.value)} />
      </Field>
    </div>
  );
}
