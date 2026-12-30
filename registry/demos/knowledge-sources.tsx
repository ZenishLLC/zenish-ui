"use client";
import { KnowledgeSources } from "@/components/ai/knowledge-sources";
export default function KnowledgeSourcesDemo() {
  return (
    <KnowledgeSources
      defaultValue={["Field guide"]}
      sources={[
        { name: "Field guide", detail: "24 pages on local trails" },
        { name: "Trip reports", detail: "42 reports from this season" },
        { name: "Maps", detail: "Indexing 6 files", indexing: true },
      ]}
    />
  );
}
