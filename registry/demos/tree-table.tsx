"use client";

import { TreeTable } from "@/components/ui/tree-table";

const money = (value: number) => value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
type Cost = { name: string; plan: number; spent: number };

export default function TreeTableDemo() {
  return (
    <TreeTable<Cost>
      className="max-w-md"
      defaultExpanded={["build"]}
      getLabel={(row) => row.name}
      columns={[
        { id: "name", header: "Item", cell: (row) => row.name },
        { id: "plan", header: "Plan", numeric: true, cell: (row) => <span className="text-muted-foreground">{money(row.plan)}</span> },
        { id: "spent", header: "Spent", numeric: true, cell: (row) => <span className={row.spent > row.plan ? "text-destructive" : undefined}>{money(row.spent)}</span> },
      ]}
      rows={[
        { id: "build", name: "Building", plan: 18400, spent: 17150, children: [{ id: "wood", name: "Timber", plan: 9200, spent: 9640 }, { id: "labor", name: "Labor", plan: 7800, spent: 6300 }, { id: "tools", name: "Tool hire", plan: 1400, spent: 1210 }] },
        { id: "permits", name: "Permits", plan: 2100, spent: 2100, children: [{ id: "city", name: "City", plan: 1600, spent: 1600 }, { id: "water", name: "Water board", plan: 500, spent: 500 }] },
        { id: "paint", name: "Paint", plan: 900, spent: 340 },
      ]}
    />
  );
}
