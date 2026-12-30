"use client";
import { type ComponentProps } from "react";
import { KeyRoundIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ProviderKeysProps = Omit<ComponentProps<"div">, keyof ProviderKeysData> & ProviderKeysData;
type ProviderKeysData = { providers: { name: string; lastFour?: string }[]; onManage: (name: string) => void };
export function ProviderKeys({ providers, onManage, className, ...props }: ProviderKeysProps) {
  return (
    <div
      data-slot="provider-keys"
      className={cn("w-full max-w-sm min-w-0 text-sm wrap-anywhere", className)}
      {...props}
    >
      {providers.map((p) => (
        <div key={p.name} className="flex items-center gap-3 border-b py-3 last:border-0">
          <KeyRoundIcon className="size-4 text-muted-foreground" />
          <div className="grow">
            {p.name}
            <div className="font-mono text-xs text-muted-foreground">
              {p.lastFour ? "•••• " + p.lastFour.slice(-4) : "No key"}
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => onManage(p.name)}>
            {p.lastFour ? "Manage" : "Add key"}
          </Button>
        </div>
      ))}
    </div>
  );
}
