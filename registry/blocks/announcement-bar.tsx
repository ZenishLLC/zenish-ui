"use client";
import { Button } from "@/components/ui/button";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { XIcon } from "lucide-react";
import { type ComponentProps } from "react";

export type AnnouncementBarProps = Omit<
  ComponentProps<"section">,
  "heading" | "href" | "action" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  href?: string;
  action?: string;
  value?: boolean;
  defaultValue?: boolean;
  onValueChange?: (next: boolean) => void;
};
export function AnnouncementBar({
  heading = "Press tours are back on Fridays.",
  href = "/tours",
  action = "Reserve a place",
  value,
  defaultValue = true,
  onValueChange,
  className,
  ...rest
}: AnnouncementBarProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  return (
    <section
      data-slot="announcement-bar"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 px-0 py-0 sm:px-0 sm:py-0",
        className,
      )}
      {...rest}
    >
      {current && (
        <div className="flex items-center justify-between gap-3 border-b bg-tray px-4 py-3">
          <div className="mx-auto flex flex-wrap items-center gap-x-4 gap-y-1">
            <h2 className="font-medium">{heading}</h2>
            <a className="text-brand hover:underline" href={href}>
              {action}
            </a>
          </div>
          <Button size="icon" variant="ghost" aria-label="Dismiss announcement" onClick={() => change(false)}>
            <XIcon />
          </Button>
        </div>
      )}
    </section>
  );
}
