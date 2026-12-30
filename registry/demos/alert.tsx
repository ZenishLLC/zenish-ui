import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function AlertDemo() {
  return (
    <div className="flex w-full max-w-104 flex-col gap-2.5">
      <Alert tone="warning" title="Your trial ends in 3 days" action={<Button size="sm">Choose a plan</Button>}>
        Projects stay readable after that.
      </Alert>
      <Alert tone="destructive" title="Payment failed">
        The card ending 4242 has expired.
      </Alert>
      <Alert tone="success" title="Domain verified" />
      <Alert title="Scheduled maintenance on Sunday, 02:00 UTC" />
    </div>
  );
}
