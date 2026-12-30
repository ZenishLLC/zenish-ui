---
title: Blocks
description: Turn a finished screen into part of your app.
section: Build
order: 9
---

Blocks are whole sections and pages: dashboards, settings, checkout, sign-in. They are built from the same components you install one by one, so you can take them apart.

[Kanban board](https://zenishllc.github.io/zenish-ui/components/kanban-board/ "demo")

## Pass your data

Blocks come with sample data, so they render the moment you install them. Pass your own through props and the sample is gone.

```tsx
"use client";

import { ApiKeys, type ApiKeyItem } from "@/components/blocks/api-keys";

type Props = {
  keys: ApiKeyItem[];
  revoke: (id: string) => Promise<void>;
};

export function KeysPage({ keys, revoke }: Props) {
  return <ApiKeys workspace="Acme" defaultValue={keys} onRevoke={revoke} />;
}
```

## Before you ship

A block cannot know what your server does. Go through this list for each one:

- **Connect every callback.** Without a handler, some blocks show the success state on their own so you can see it. Make sure real actions call your code and wait for the answer.
- **Throw when something fails.** Blocks that take an async callback show an error and let people try again.
- **Check everything again on the server.** Validation in the browser is there to help people, not to protect your data.
- **Replace the sample text.** Names, prices, reviews and figures are made up.
- **Use a payment provider's fields for cards.** The payment fields in the checkout are only a picture of that step.

## Change the layout

Open the file and move things around. Sections are marked, and layout is plain Tailwind. To change how one part works, edit the block. To change how a button looks everywhere, edit the button.
