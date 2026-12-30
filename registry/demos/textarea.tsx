"use client";

import { useState } from "react";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

const limit = 160;

export default function TextareaDemo() {
  const [text, setText] = useState("Moved the refund queue to its own worker so slow bank responses no longer block payouts.");
  return (
    <div className="w-full max-w-80">
      <Field label="Release note" hint={<span className="tabular-nums">{limit - text.length} left</span>} description="Customers see this in the changelog.">
        <Textarea value={text} maxLength={limit} onChange={(event) => setText(event.target.value)} />
      </Field>
    </div>
  );
}
