"use client";
import { KnowledgeSources } from "@/components/ai/knowledge-sources";
export default function KnowledgeSourcesDemo() {
  return (
    <KnowledgeSources
      defaultValue={["Field guide"]}
      sources={[
        { name: "Field guide", detail: "24 pages · Updated today" },
        { name: "Trip reports", detail: "42 documents · Updated yesterday" },
        { name: "Maps", detail: "Indexing 6 files", indexing: true },
      ]}
    />
  );
}
