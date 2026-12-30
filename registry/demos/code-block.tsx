"use client";
import { CodeBlock } from "@/components/ai/code-block";
export default function CodeBlockDemo() {
  return (
    <CodeBlock
      files={[
        {
          name: "route.ts",
          language: "typescript",
          code: 'export function route(id: string) {\n  const path = "/trails/" + id\n  return new URL(path, origin)\n}',
          highlight: [2],
        },
        { name: "config.json", language: "json", code: '{ "trail": "valley" }' },
      ]}
    />
  );
}
