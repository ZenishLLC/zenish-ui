"use client";

import { ArrowDownLeftIcon, ArrowLeftRightIcon, ArrowUpRightIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable, type Column } from "@/components/ui/data-table";
import { NumberTicker } from "@/components/ui/number-ticker";
import { Progress } from "@/components/ui/progress";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";

export type Account = { id: string; name: string; detail: string; balance: number };
export type Transaction = { id: string; date: string; name: string; category: string; amount: number };
export type Budget = { name: string; spent: number; limit: number };
export type FinanceDashboardProps = {
  accounts?: Account[];
  cashFlow?: { month: string; income: number; spending: number }[];
  budgets?: Budget[];
  transactions?: Transaction[];
  onTransfer?: () => void;
  onAddAccount?: () => void;
};

const money = (value: number, digits = 2) => value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: digits, minimumFractionDigits: digits });
const defaultAccounts: Account[] = [
  { id: "operating", name: "Operating", detail: "Checking, ends 8204", balance: 64210.18 },
  { id: "tax", name: "Tax reserve", detail: "Savings, ends 1177", balance: 21840 },
  { id: "card", name: "Team card", detail: "Credit, ends 3390", balance: -3182.44 },
];
const defaultCashFlow = [
  { month: "Sep", income: 31200, spending: 24800 },
  { month: "Oct", income: 34800, spending: 26100 },
  { month: "Nov", income: 33100, spending: 29400 },
  { month: "Dec", income: 41900, spending: 30200 },
  { month: "Jan", income: 38400, spending: 27700 },
  { month: "Feb", income: 44600, spending: 28900 },
];
const defaultBudgets: Budget[] = [
  { name: "Payroll", spent: 18400, limit: 22000 },
  { name: "Software", spent: 2310, limit: 2400 },
  { name: "Travel", spent: 1240, limit: 1000 },
  { name: "Workspace", spent: 2100, limit: 3500 },
];
const defaultTransactions: Transaction[] = [
  { id: "t1", date: "2027-02-24", name: "Harbor & Pine", category: "Invoice 204", amount: 12400 },
  { id: "t2", date: "2027-02-23", name: "Kestrel Labs", category: "Software", amount: -290 },
  { id: "t3", date: "2027-02-22", name: "Birchwood Rail", category: "Travel", amount: -148.6 },
  { id: "t4", date: "2027-02-21", name: "Fieldstone", category: "Invoice 201", amount: 3100 },
  { id: "t5", date: "2027-02-19", name: "Corner Studio", category: "Workspace", amount: -2100 },
  { id: "t6", date: "2027-02-18", name: "Ola Studio", category: "Invoice 199", amount: 1890 },
  { id: "t7", date: "2027-02-17", name: "Tern Insurance", category: "Insurance", amount: -412.3 },
];
const when = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const columns: Column<Transaction>[] = [
  {
    id: "name",
    header: "Name",
    sort: (row) => row.name,
    cell: (row) => (
      <span className="flex items-center gap-2.5">
        <span className={cn("grid size-7 place-items-center rounded-full [&_svg]:size-3.5", row.amount > 0 ? "bg-success/12 text-success" : "bg-foreground/7 text-muted-foreground")}>
          {row.amount > 0 ? <ArrowDownLeftIcon /> : <ArrowUpRightIcon />}
        </span>
        <span className="font-medium">{row.name}</span>
      </span>
    ),
  },
  { id: "category", header: "Category", sort: (row) => row.category, cell: (row) => <span className="text-muted-foreground">{row.category}</span> },
  { id: "date", header: "Date", sort: (row) => row.date, cell: (row) => <time dateTime={row.date} className="text-muted-foreground tabular-nums">{when.format(new Date(row.date))}</time> },
  { id: "amount", header: "Amount", numeric: true, sort: (row) => row.amount, cell: (row) => <span className={cn("font-medium", row.amount > 0 && "text-success")}>{row.amount > 0 ? "+" : ""}{money(row.amount)}</span> },
];

export function FinanceDashboard({ accounts = defaultAccounts, cashFlow = defaultCashFlow, budgets = defaultBudgets, transactions = defaultTransactions, onTransfer, onAddAccount }: FinanceDashboardProps) {
  const [show, setShow] = useState<"all" | "in" | "out">("all");
  const total = accounts.reduce((sum, account) => sum + account.balance, 0);
  const rows = transactions.filter((row) => show === "all" || row.amount > 0 === (show === "in"));
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_21rem]">
      <header className="flex flex-wrap items-end justify-between gap-4 pb-2 lg:col-span-2">
        <div>
          <h1 className="text-[13px] text-muted-foreground">Total balance</h1>
          <NumberTicker value={total} format={{ style: "currency", currency: "USD" }} className="text-4xl font-medium tracking-tight" />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onAddAccount}>
            <PlusIcon /> Add account
          </Button>
          <Button onClick={onTransfer}>
            <ArrowLeftRightIcon /> Transfer
          </Button>
        </div>
      </header>
      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>Cash flow</CardTitle>
          <CardDescription>Money in and out, last six months</CardDescription>
        </CardHeader>
        <CardContent>
          <BarChart label="Cash flow" data={cashFlow} index="month" series={[{ key: "income", label: "In", color: "var(--chart-2)" }, { key: "spending", label: "Out", color: "var(--chart-1)" }]} format="currency" height={258} />
        </CardContent>
      </Card>
      <Card variant="tray" className="min-w-0">
        <CardHeader className="px-3 pt-2.5 pb-2">
          <CardTitle>Accounts</CardTitle>
        </CardHeader>
        <ul className="flex flex-1 flex-col gap-1">
          {accounts.map((account) => (
            <li key={account.id} className="flex flex-1 items-center justify-between gap-3 rounded-[calc(var(--radius-2xl)-4px)] border border-border bg-card px-3.5 py-3 shadow-xs">
              <span className="min-w-0">
                <span className="block truncate font-medium">{account.name}</span>
                <span className="block truncate text-[13px] text-muted-foreground">{account.detail}</span>
              </span>
              <span className="font-medium tabular-nums">{money(account.balance)}</span>
            </li>
          ))}
        </ul>
      </Card>
      <section aria-labelledby="transactions" className="min-w-0">
        <div className="mb-2.5 flex items-center justify-between gap-3">
          <h2 id="transactions" className="text-sm font-medium">Transactions</h2>
          <SegmentedControl size="sm" aria-label="Show" value={show} onValueChange={setShow} options={[{ value: "all", label: "All" }, { value: "in", label: "Money in" }, { value: "out", label: "Money out" }]} />
        </div>
        <DataTable rows={rows} columns={columns} getId={(row) => row.id} searchText={(row) => `${row.name} ${row.category}`} searchPlaceholder="Search transactions" pageSize={6} defaultSort={{ id: "date", desc: true }} />
      </section>
      <Card className="h-fit min-w-0 lg:mt-9.5">
        <CardHeader>
          <CardTitle>Budgets</CardTitle>
          <CardDescription>February so far</CardDescription>
          <CardAction>
            <span className="text-[13px] text-muted-foreground tabular-nums">{money(budgets.reduce((sum, budget) => sum + budget.spent, 0), 0)}</span>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {budgets.map((budget) => {
            const share = budget.spent / budget.limit;
            return (
              <Progress
                key={budget.name}
                label={budget.name}
                value={Math.min(100, share * 100)}
                valueLabel={share > 1 ? <span className="text-destructive">{money(budget.spent - budget.limit, 0)} over</span> : `${money(budget.limit - budget.spent, 0)} left`}
                tone={share > 1 ? "destructive" : share > 0.9 ? "warning" : "brand"}
              />
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
