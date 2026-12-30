import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const orders = [
  { id: "4821", customer: "Harbor & Pine", status: "Paid", tone: "success", total: "$1,240.00" },
  { id: "4820", customer: "Fieldstone", status: "Due", tone: "warning", total: "$310.50" },
  { id: "4819", customer: "Ola Studio", status: "Failed", tone: "destructive", total: "$89.00" },
  { id: "4818", customer: "Northwind", status: "Draft", tone: "neutral", total: "$2,004.10" },
] as const;

export default function TableDemo() {
  return (
    <Card className="w-full overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Status</TableHead>
            <TableHead numeric>Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="text-muted-foreground tabular-nums">{order.id}</TableCell>
              <TableCell className="font-medium">{order.customer}</TableCell>
              <TableCell>
                <Badge tone={order.tone} dot>
                  {order.status}
                </Badge>
              </TableCell>
              <TableCell numeric>{order.total}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
