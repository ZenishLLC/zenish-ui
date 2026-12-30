"use client";

import { TagInput } from "@/components/ui/tag-input";

export default function TagInputDemo() {
  return (
    <div className="w-full max-w-80">
      <label htmlFor="invite" className="mb-1.5 block text-[13px] font-medium">
        Invite people
      </label>
      <TagInput
        id="invite"
        defaultValue={["jonas@northwind.example", "priya@northwind.example"]}
        placeholder="name@example.com"
        validate={(tag) => (/^\S+@\S+\.\S+$/.test(tag) ? undefined : `${tag} is not an email address.`)}
      />
      <p className="mt-1.5 text-xs text-muted-foreground">Press Enter or paste a list.</p>
    </div>
  );
}
