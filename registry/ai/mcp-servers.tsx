"use client";
import { type ComponentProps } from "react";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type McpServersProps = Omit<ComponentProps<"div">, keyof McpServersData> & McpServersData;
type McpServersData = {
  servers: { name: string; tools: number; connected: boolean; error?: string }[];
  onToggle: (name: string, enabled: boolean) => void;
};
export function McpServers({ servers, onToggle, className, ...props }: McpServersProps) {
  return (
    <Card data-slot="mcp-servers" className={cn("w-full max-w-md divide-y text-sm wrap-anywhere", className)} {...props}>
      {servers.map((s) => (
        <label key={s.name} className="flex items-center gap-3 px-(--pad) py-3.5">
          <span className="grow font-medium">
            {s.name}
            <span className={cn("block mt-0.5 text-[13px] font-normal tabular-nums", s.error ? "text-destructive" : "text-muted-foreground")}>
              {s.error ?? (s.connected ? s.tools + (s.tools === 1 ? " tool connected" : " tools connected") : "Disconnected")}
            </span>
          </span>
          <Switch checked={s.connected} onCheckedChange={(v) => onToggle(s.name, v)} />
        </label>
      ))}
    </Card>
  );
}
