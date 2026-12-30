import { Badge } from "@/components/ui/badge";

export default function BadgeDemo() {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
        <Badge tone="brand" dot="pulse">Running</Badge>
        <Badge tone="success" dot>Paid</Badge>
        <Badge tone="warning" dot>Needs review</Badge>
        <Badge tone="destructive" dot>Failed</Badge>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Badge>Draft</Badge>
        <Badge tone="outline">v2.4.1</Badge>
        <Badge tone="success">+12%</Badge>
        <Badge tone="ink">New</Badge>
      </div>
    </div>
  );
}
