"use client";
import { AiEdit } from "@/components/ai/ai-edit";
export default function AiEditDemo() {
  return (
    <AiEdit
      defaultValue="In order to get started, we need to review the initial draft. At this point in time, the draft is ready."
      onRewrite={(text, instruction) =>
        /upper/i.test(instruction)
          ? text.toUpperCase()
          : text
              .replace(/In order to/gi, "To")
              .replace("At this point in time, the", "The")
              .replace("initial ", "")
      }
    />
  );
}
