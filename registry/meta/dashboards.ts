import type { Category } from "./types.ts";

export const dashboards: Category = {
  slug: "dashboards",
  title: "Dashboards and agent screens",
  description: "Full pages that bring charts, tables and agent interfaces together.",
  items: [
    { name: "dashboard-overview", title: "Overview dashboard", description: "A business home with key figures, revenue by period, top products and recent orders.", use: "the first page of a store or SaaS admin.", keywords: ["admin", "home", "kpi"] },
    { name: "analytics-dashboard", title: "Analytics dashboard", description: "Metrics that double as tabs for one large chart, with ranked lists below.", use: "website and product analytics.", keywords: ["traffic", "visitors", "web analytics"] },
    { name: "finance-dashboard", title: "Finance dashboard", description: "Balance, cash flow, budgets and searchable transactions.", use: "banking, bookkeeping and spend tools.", keywords: ["money", "budget", "transactions"] },
    { name: "usage-dashboard", title: "AI usage dashboard", description: "Spend against a limit, tokens by model and cost by project.", use: "showing teams what their model usage costs.", keywords: ["tokens", "llm cost", "billing"] },
    { name: "status-page", title: "Status page", description: "Overall health, uptime per service and an incident history.", use: "telling customers whether a service is working.", keywords: ["uptime", "incidents"] },
    { name: "chat-app", title: "Chat app", description: "Chat history, a conversation with tool calls and sources, and a composer that streams a reply.", use: "the main screen of an AI assistant.", keywords: ["assistant", "chatbot", "conversation"] },
    { name: "agent-console", title: "Agent console", description: "A team of agents with live progress, a trace of each run and approvals to answer.", use: "supervising several agents at once.", keywords: ["mission control", "orchestration", "multi-agent"] },
  ],
};
