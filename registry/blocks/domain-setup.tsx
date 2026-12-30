"use client";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { List, ListItem } from "@/components/ui/list-item";
import { cn } from "@/lib/utils";
import { type ComponentProps, useState } from "react";

export type DomainSetupProps = Omit<ComponentProps<"section">, "heading" | "domain" | "target" | "onVerify"> & {
  heading?: string;
  domain?: string;
  target?: string;
  onVerify?: (domain: string) => Promise<boolean>;
};
export function DomainSetup({
  heading = "Connect your domain",
  domain = "proofs.eastpier.example",
  target = "sites.fold.example",
  onVerify,
  className,
  ...rest
}: DomainSetupProps) {
  const [busy, setBusy] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState(false);
  return (
    <section
      data-slot="domain-setup"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <p className="my-5 leading-6 text-muted-foreground">
        Add this CNAME record at your DNS provider, then check the connection.
      </p>
      <List>
        {[domain, target].map((v, i) => (
          <ListItem
            key={i}
            title={i ? "Target" : "Host"}
            description={v}
            trailing={<CopyButton aria-label={i ? "Copy target" : "Copy host"} value={v} />}
          />
        ))}
      </List>
      <div className="mt-6">
        {verified ? (
          <Alert tone="success" title="Domain connected" />
        ) : (
          <Button
            loading={busy}
            onClick={async () => {
              setBusy(true);
              setError(false);
              try {
                const ok = onVerify ? await onVerify(domain) : true;
                setVerified(ok);
                setError(!ok);
              } catch {
                setError(true);
              } finally {
                setBusy(false);
              }
            }}
          >
            Check connection
          </Button>
        )}
        {error && (
          <p role="alert" className="mt-3 text-destructive">
            Record not found. Confirm the target and try again after DNS updates.
          </p>
        )}
      </div>
    </section>
  );
}
