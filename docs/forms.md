---
title: Forms
description: Labels, errors, loading states and controlled values.
section: Build
order: 6
---

Wrap each control in a `Field`. It connects the label, the description and the error to the control, so screen readers announce all three.

[Field](https://zenishllc.github.io/zenish-ui/components/field/ "demo")

## A complete form

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

const roles = [
  { value: "editor", label: "Editor", description: "Can change everything" },
  { value: "viewer", label: "Viewer", description: "Can read and comment" },
];

export function InviteForm({ onInvite }: { onInvite: (email: string, role: string) => Promise<void> }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("editor");
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!email.includes("@")) return setError("Enter a full email address, such as sam@example.com.");
    setError(undefined);
    setSending(true);
    try {
      await onInvite(email, role);
      setEmail("");
    } catch {
      setError("The invite did not send. Try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex max-w-sm flex-col gap-4">
      <Field label="Email" error={error}>
        <Input type="email" value={email} onValueChange={setEmail} />
      </Field>
      <Field label="Role">
        <Select options={roles} value={role} onValueChange={(next) => next && setRole(next)} />
      </Field>
      <Button type="submit" loading={sending}>Send invite</Button>
    </form>
  );
}
```

## Controlled or not

Controls that hold a value take `value` and `onValueChange` when you want to control them, or `defaultValue` when you do not.

## Loading

`loading` on a button keeps its width and shows a spinner over the label, so the layout does not jump. The button stays focusable, so keyboard users keep their place.

## With a form library

Controls take plain values and callbacks, so they work with any form library. Pass its value to `value`, its setter to `onValueChange` and its message to the `error` prop of `Field`.
