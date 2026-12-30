"use client";

import { CheckCircle2Icon, DownloadIcon, ShieldCheckIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { OtpInput } from "@/components/ui/otp-input";
import { cn } from "@/lib/utils";

export type TwoFactorSetupProps = Omit<
  ComponentProps<"section">,
  "heading" | "description" | "action" | "success" | "onSubmit" | "setupKey"
> & {
  heading?: string;
  description?: string;
  action?: string;
  success?: string;
  onSubmit?: (data: FormData) => void | Promise<void>;
  setupKey?: string;
};

const recoveryCodes = [
  "CIND-4821-KP",
  "CIND-9034-MN",
  "CIND-1762-VR",
  "CIND-6510-QT",
  "CIND-3398-LW",
  "CIND-8204-HB",
  "CIND-5419-DX",
  "CIND-7683-FJ",
];

// Deterministic 15x15 visual placeholder pattern (not a scannable live secret)
const qrCells: [number, number][] = [
  [8, 1], [9, 2], [8, 3], [9, 4], [8, 5], [9, 6],
  [1, 8], [3, 8], [5, 8], [7, 8], [9, 8], [11, 8], [13, 8], [15, 8],
  [2, 9], [6, 9], [8, 9], [10, 9], [14, 9],
  [8, 10], [10, 10], [12, 10], [15, 10],
  [7, 11], [9, 11], [11, 11], [13, 11], [14, 11],
  [8, 12], [10, 12], [12, 12], [15, 12],
  [7, 13], [9, 13], [11, 13], [13, 13],
  [8, 14], [10, 14], [12, 14], [14, 14],
  [7, 15], [9, 15], [13, 15], [15, 15],
];

function ExampleQrPlaceholder() {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 shadow-2xs">
      <svg
        role="img"
        aria-label="Example QR code placeholder"
        viewBox="0 0 17 17"
        className="size-36 text-foreground"
        shapeRendering="crispEdges"
      >
        {/* Top-left finder */}
        <rect x="1" y="1" width="5" height="5" fill="none" stroke="currentColor" strokeWidth="1" />
        <rect x="2.5" y="2.5" width="2" height="2" fill="currentColor" />
        {/* Top-right finder */}
        <rect x="11" y="1" width="5" height="5" fill="none" stroke="currentColor" strokeWidth="1" />
        <rect x="12.5" y="2.5" width="2" height="2" fill="currentColor" />
        {/* Bottom-left finder */}
        <rect x="1" y="11" width="5" height="5" fill="none" stroke="currentColor" strokeWidth="1" />
        <rect x="2.5" y="12.5" width="2" height="2" fill="currentColor" />
        {/* Deterministic sample modules */}
        {qrCells.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="currentColor" />
        ))}
      </svg>
      <Badge tone="outline" size="sm">Example QR preview</Badge>
    </div>
  );
}

export function TwoFactorSetup({
  heading = "Set up two-factor sign-in",
  description = "Scan the example QR pattern or copy the setup key into your authenticator app, then confirm a six-digit code.",
  action = "Enable two-factor sign-in",
  success = "Two-factor sign-in is now active.",
  onSubmit,
  setupKey = "JBSW Y3DP EHPK 3PXP",
  className,
  ...rest
}: TwoFactorSetupProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [savedCodes, setSavedCodes] = useState(false);
  const [complete, setComplete] = useState(false);
  const [notice, setNotice] = useState("");

  return (
    <section
      data-slot="two-factor-setup"
      className={cn(
        "flex min-h-dvh w-full items-center justify-center bg-tray/55 px-4 py-10 text-sm [overflow-wrap:anywhere] sm:px-6",
        className,
      )}
      {...rest}
    >
      <p role="status" className="sr-only">{notice}</p>

      <Card className="w-full max-w-3xl overflow-hidden">
        <div className="border-b border-border bg-card px-6 py-5">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-brand/12 text-brand">
              <ShieldCheckIcon className="size-4.5" aria-hidden />
            </span>
            <div>
              <h1 className="text-lg font-medium tracking-tight">{heading}</h1>
              <p className="text-xs text-muted-foreground">Cinder Analytics · Authenticator app (TOTP)</p>
            </div>
          </div>
          <p className="mt-3 max-w-2xl text-[13px]/5.5 text-muted-foreground">{description}</p>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-[15.5rem_minmax(0,1fr)]">
          {/* Left: Example QR + copyable manual key */}
          <div className="flex flex-col gap-3">
            <ExampleQrPlaceholder />
            <div className="rounded-xl border border-border bg-tray/70 p-3">
              <span className="block text-[11px] font-medium text-muted-foreground">Manual setup key</span>
              <div className="mt-1 flex items-center justify-between gap-2">
                <code className="truncate font-mono text-xs font-medium">{setupKey}</code>
                <CopyButton value={setupKey.replace(/\s+/g, "")} aria-label="Copy setup key" />
              </div>
            </div>
          </div>

          {/* Right: Verify code & Recovery codes */}
          <div className="flex flex-col gap-5">
            {complete ? (
              <div className="flex flex-col gap-4" role="status">
                <Alert tone="success" icon={<CheckCircle2Icon />} title={success}>
                  Store the backup recovery codes below in a password manager before leaving this screen.
                </Alert>
              </div>
            ) : (
              <form
                className="flex flex-col gap-4"
                noValidate
                onSubmit={async (event) => {
                  event.preventDefault();
                  if (busy) return;
                  const data = new FormData(event.currentTarget);
                  const issues: Record<string, string> = {};
                  if (!/^\d{6}$/.test(String(data.get("code") ?? ""))) issues.code = "Enter all six digits.";
                  setErrors(issues);
                  if (Object.keys(issues).length) return;
                  setBusy(true);
                  try {
                    await onSubmit?.(data);
                    setComplete(true);
                  } catch {
                    setErrors({ form: "Code did not match. Wait for the next 30-second code and try again." });
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <Field label="Authenticator code" error={errors.code}>
                  <OtpInput name="code" required aria-label="Authenticator code" />
                </Field>
                {errors.form ? (
                  <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    {errors.form}
                  </p>
                ) : null}
                <Button type="submit" loading={busy} size="lg" className="w-full sm:w-auto sm:self-start">
                  {action}
                </Button>
              </form>
            )}

            {/* Recovery codes */}
            <div className="rounded-2xl border border-border bg-tray/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[13px] font-medium">Recovery codes</h2>
                  <p className="text-xs text-muted-foreground">Each code works once if you lose your authenticator device.</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <CopyButton value={recoveryCodes.join("\n")} aria-label="Copy all recovery codes" />
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => setNotice("Downloaded recovery-codes.txt.")}
                  >
                    <DownloadIcon /> Save .txt
                  </Button>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-1.5">
                {recoveryCodes.map((code) => (
                  <code key={code} className="rounded-lg border border-border bg-card px-2.5 py-1.5 text-center font-mono text-xs tabular-nums">
                    {code}
                  </code>
                ))}
              </div>
              <div className="mt-3 border-t border-border pt-3">
                <Checkbox checked={savedCodes} onCheckedChange={setSavedCodes}>
                  I have saved these recovery codes in a safe place
                </Checkbox>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </section>
  );
}
