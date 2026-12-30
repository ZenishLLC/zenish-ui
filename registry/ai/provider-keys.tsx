"use client";
import { type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type ProviderKeysProps = Omit<ComponentProps<"div">, keyof ProviderKeysData> & ProviderKeysData;
type ProviderKeysData = { providers: { name: string; lastFour?: string }[]; onManage: (name: string) => void };
export function ProviderKeys({ providers, onManage, className, ...props }: ProviderKeysProps) {
  return (
    <Card
      data-slot="provider-keys"
      className={cn("w-full max-w-md divide-y text-sm wrap-anywhere", className)}
      {...props}
    >
      {providers.map((p) => (
        <div key={p.name} className="flex items-center gap-3 px-(--pad) py-3.5">
          <div className="grow font-medium">
            {p.name}
            <div className="mt-0.5 text-[13px] font-normal text-muted-foreground tabular-nums">
              {p.lastFour ? "•••• " + p.lastFour.slice(-4) : "No key"}
            </div>
          </div>
          <Button className="min-w-18" variant="outline" size="sm" onClick={() => onManage(p.name)}>
            {p.lastFour ? "Manage" : "Add key"}
          </Button>
        </div>
      ))}
    </Card>
  );
}
