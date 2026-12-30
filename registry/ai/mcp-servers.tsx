"use client";
import { type ComponentProps } from "react";
import { CableIcon } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export type McpServersProps = Omit<ComponentProps<"div">, keyof McpServersData> & McpServersData;
type McpServersData = {
  servers: { name: string; tools: number; connected: boolean; error?: string }[];
  onToggle: (name: string, enabled: boolean) => void;
};
export function McpServers({ servers, onToggle, className, ...props }: McpServersProps) {
  return (
    <div data-slot="mcp-servers" className={cn("w-full max-w-sm min-w-0 text-sm wrap-anywhere", className)} {...props}>
      {servers.map((s) => (
        <label key={s.name} className="flex items-center gap-3 border-b py-3 last:border-0">
          <CableIcon className="size-4" />
          <span className="grow">
            {s.name}
            <span className={cn("block text-xs", s.error ? "text-destructive" : "text-muted-foreground")}>
              {s.error ?? (s.connected ? s.tools + " tools connected" : "Disconnected")}
            </span>
          </span>
          <Switch checked={s.connected} onCheckedChange={(v) => onToggle(s.name, v)} />
        </label>
      ))}
    </div>
  );
}
