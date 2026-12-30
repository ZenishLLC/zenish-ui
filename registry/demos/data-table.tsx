"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/ui/data-table";

type Invoice = { id: string; customer: string; status: "Paid" | "Due" | "Overdue"; total: number };
const names = ["Harbor & Pine", "Fieldstone", "Ola Studio", "Northwind", "Kestrel Labs", "Marlow Foods", "Tern & Co", "Birchwood"];
const invoices: Invoice[] = names.map((customer, i) => ({ id: `INV-${204 - i}`, customer, status: (["Paid", "Due", "Paid", "Overdue"] as const)[i % 4]!, total: 180 + ((i * 977) % 2400) }));

const tones = { Paid: "success", Due: "neutral", Overdue: "destructive" } as const;
const columns: Column<Invoice>[] = [
  { id: "customer", header: "Customer", sort: (row) => row.customer, cell: (row) => <span className="font-medium">{row.customer}</span> },
  { id: "status", header: "Status", sort: (row) => row.status, cell: (row) => <Badge tone={tones[row.status]} dot>{row.status}</Badge> },
  { id: "total", header: "Total", numeric: true, sort: (row) => row.total, cell: (row) => row.total.toLocaleString("en-US", { style: "currency", currency: "USD" }) },
];

export default function DataTableDemo() {
  return (
    <DataTable
      className="max-w-lg"
      rows={invoices}
      columns={columns}
      getId={(row) => row.id}
      getLabel={(row) => row.customer}
      searchText={(row) => `${row.id} ${row.customer} ${row.status}`}
      searchPlaceholder="Search invoices"
      pageSize={4}
      defaultSort={{ id: "total", desc: true }}
      bulkActions={(_, clear) => (
        <Button size="sm" variant="secondary" onClick={clear}>
          Send reminder
        </Button>
      )}
    />
  );
}
