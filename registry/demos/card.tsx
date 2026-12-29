import { MoreHorizontalIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardDescription, CardHeader, CardInset, CardTitle } from "@/components/ui/card";

const stats = [
  { label: "Requests", value: "48,210" },
  { label: "P95", value: "184 ms" },
  { label: "Errors", value: "0.04%" },
];

export default function CardDemo() {
  return (
    <Card variant="tray" className="w-full max-w-80">
      <CardHeader className="px-3 pt-2.5 pb-2">
        <CardTitle>billing-api</CardTitle>
        <CardDescription>Deployed 12 minutes ago</CardDescription>
        <CardAction>
          <Badge tone="success" dot>
            Healthy
          </Badge>
          <Button variant="ghost" size="icon-sm" aria-label="More options">
            <MoreHorizontalIcon />
          </Button>
        </CardAction>
      </CardHeader>
      <CardInset className="grid grid-cols-3 gap-3">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col gap-0.5">
            <span className="text-xs text-muted-foreground">{stat.label}</span>
            <span className="text-sm font-medium tabular-nums">{stat.value}</span>
          </div>
        ))}
      </CardInset>
    </Card>
  );
}
