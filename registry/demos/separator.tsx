import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function SeparatorDemo() {
  return (
    <div className="flex w-full max-w-64 flex-col gap-4">
      <Button variant="outline">Continue with a passkey</Button>
      <Separator label="or" />
      <Button>Continue with email</Button>
      <div className="flex justify-center gap-3 text-xs text-muted-foreground">
        Terms <Separator orientation="vertical" /> Privacy <Separator orientation="vertical" /> Status
      </div>
    </div>
  );
}
