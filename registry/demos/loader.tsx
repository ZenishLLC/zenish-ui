import { Loader, loaderKinds } from "@/components/ui/loader";

export default function LoaderDemo() {
  return (
    <div className="grid grid-cols-3 gap-2">
      {loaderKinds.map((kind) => (
        <div key={kind} className="flex size-28 flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-card shadow-xs">
          <Loader kind={kind} />
          <span className="text-xs text-muted-foreground capitalize">{kind}</span>
        </div>
      ))}
    </div>
  );
}
