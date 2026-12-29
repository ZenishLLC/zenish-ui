import { Spinner } from "@/components/ui/spinner";

export default function SpinnerDemo() {
  return (
    <div className="flex items-center gap-6">
      <Spinner className="size-4 text-muted-foreground" />
      <Spinner className="size-5" />
      <Spinner className="size-7 text-brand" />
    </div>
  );
}
