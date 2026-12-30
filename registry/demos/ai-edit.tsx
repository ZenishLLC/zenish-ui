"use client";
import { AiEdit } from "@/components/ai/ai-edit";
export default function AiEditDemo() {
  return (
    <AiEdit
      defaultValue="In order to open the new trail by June, we need to review the initial route by Friday."
      onRewrite={(text, instruction) =>
        /upper/i.test(instruction)
          ? text.toUpperCase()
          : text
              .replace(/In order to/gi, "To")
              .replace("initial ", "")
      }
    />
  );
}
