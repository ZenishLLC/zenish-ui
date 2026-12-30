import { Skeleton, SkeletonText } from "@/components/ui/skeleton";

export default function SkeletonDemo() {
  return (
    <div className="w-full max-w-72 rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <Skeleton className="size-9 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-2.5 w-20" />
        </div>
      </div>
      <SkeletonText lines={3} />
    </div>
  );
}
