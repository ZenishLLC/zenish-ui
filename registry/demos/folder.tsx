"use client";

import { Folder } from "@/components/ui/folder";

const lines = (rows: number) => (
  <span className="flex flex-col gap-1.5 p-2.5">
    {Array.from({ length: rows }, (_, i) => (
      <span key={i} className="block h-1 rounded-full bg-black/12" style={{ width: `${[60, 100, 88, 94, 40][i % 5]}%` }} />
    ))}
  </span>
);

export default function FolderDemo() {
  return (
    <div className="flex flex-wrap justify-center gap-4">
      <Folder name="Lisbon trip" detail="12 files" sheets={[lines(5), lines(4), lines(6)]} />
      <Folder name="Receipts" detail="48 files" color="var(--chart-3)" sheets={[lines(6), lines(5)]} />
    </div>
  );
}
