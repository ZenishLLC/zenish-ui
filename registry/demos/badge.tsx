import { Badge } from "@/components/ui/badge";

export default function BadgeDemo() {
  return (
    <div className="flex max-w-72 flex-wrap justify-center gap-2">
      <Badge tone="brand" dot="pulse">
        Running
      </Badge>
      <Badge tone="success" dot>
        Paid
      </Badge>
      <Badge tone="warning" dot>
        Needs review
      </Badge>
      <Badge tone="destructive" dot>
        Failed
      </Badge>
      <Badge>Draft</Badge>
      <Badge tone="outline">v2.4.1</Badge>
      <Badge tone="ink">New</Badge>
    </div>
  );
}
