"use client";

import { ImportWizard } from "@/components/blocks/import-wizard";

const later = () => new Promise<void>((done) => setTimeout(done, 700));

/** Enough to try your own file. Use a real CSV reader in your app. */
async function read(file: File) {
  const [head = [], ...rows] = (await file.text()).trim().split(/\r?\n/).map((line) => line.split(","));
  const target = (header: string) => (/mail/i.test(header) ? "email" : /name|contact/i.test(header) ? "full_name" : "ignore");
  const at = (row: string[], name: string) => row[head.findIndex((header) => target(header) === name)] ?? "";
  return {
    rowCount: rows.length,
    columns: head.map((header, i) => ({ header, sample: rows[0]?.[i] ?? "", target: target(header) })),
    issues: [],
    preview: rows.slice(0, 4).map((row) => ({ name: at(row, "full_name"), email: at(row, "email"), company: "" })),
  };
}

export default function ImportWizardDemo() {
  return <ImportWizard onFile={read} onSubmit={later} />;
}
