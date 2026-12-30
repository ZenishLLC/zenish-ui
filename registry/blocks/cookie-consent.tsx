"use client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export type CookieConsentProps = Omit<
  ComponentProps<"section">,
  "heading" | "description" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  description?: string;
  value?: boolean | null;
  defaultValue?: boolean | null;
  onValueChange?: (next: boolean | null) => void;
};
export function CookieConsent({
  heading = "Cookie preferences",
  description = "We use essential cookies to keep you signed in. Optional analytics help us see which guides people read.",
  value,
  defaultValue = null,
  onValueChange,
  className,
  ...rest
}: CookieConsentProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  return (
    <section
      data-slot="cookie-consent"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-xl",
        className,
      )}
      {...rest}
    >
      <Card className="p-6">
        <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
        <p className="mt-3 max-w-lg text-pretty leading-6 text-muted-foreground">{description}</p>
        {current === null ? (
          <div className="mt-6 flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => change(false)}>
              Essential only
            </Button>
            <Button onClick={() => change(true)}>Allow analytics</Button>
          </div>
        ) : (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <p role="status">{current ? "Analytics allowed" : "Essential only"}</p>
            <Button variant="link" onClick={() => change(null)}>
              Change preference
            </Button>
          </div>
        )}
      </Card>
    </section>
  );
}
