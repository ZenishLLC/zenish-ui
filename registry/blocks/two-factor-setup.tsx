"use client";

import { CheckCircle2Icon, DownloadIcon, ShieldCheckIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { OtpInput } from "@/components/ui/otp-input";
import { QrCode } from "@/components/ui/qr-code";
import { cn } from "@/lib/utils";

export type TwoFactorSetupProps = Omit<
  ComponentProps<"section">,
  "heading" | "description" | "action" | "success" | "onSubmit" | "setupKey"
> & {
  heading?: string;
  description?: string;
  action?: string;
  success?: string;
  /** Checks the six digits on your server. Throw when they do not match. */
  onSubmit: (data: FormData) => void | Promise<void>;
  /** Secret from your server. The code and the typed key both use it. */
  setupKey: string;
  /** One-time codes from your server. Leave out to hide that part. */
  recoveryCodes?: string[];
  /** Names shown in the authenticator app. */
  issuer?: string;
  account?: string;
};

export function TwoFactorSetup({
  heading = "Set up two-factor sign-in",
  description = "Scan the code with your authenticator app, or copy the setup key into it. Then enter the six digits it shows.",
  action = "Enable two-factor sign-in",
  success = "Two-factor sign-in is now active.",
  onSubmit,
  setupKey,
  recoveryCodes = [],
  issuer = "Cinder Analytics",
  account = "nadia@cinderanalytics.example",
  className,
  ...rest
}: TwoFactorSetupProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [savedCodes, setSavedCodes] = useState(false);
  const [complete, setComplete] = useState(false);
  const [notice, setNotice] = useState("");
  const secret = setupKey.replace(/\s+/g, "");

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
              <p className="text-xs text-muted-foreground">{issuer} · Authenticator app</p>
            </div>
          </div>
          <p className="mt-3 max-w-2xl text-[13px]/5.5 text-muted-foreground">{description}</p>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-[15.5rem_minmax(0,1fr)]">
          {/* Left: code and setup key */}
          <div className="flex flex-col gap-3">
            <QrCode className="w-full" shape="squares" label="Set up your authenticator app" value={`otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(account)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}`} />
            <div className="rounded-xl border border-border bg-tray/70 p-3">
              <span className="block text-[11px] font-medium text-muted-foreground">Manual setup key</span>
              <div className="mt-1 flex items-center justify-between gap-2">
                <code className="truncate font-mono text-xs font-medium">{setupKey}</code>
                <CopyButton value={secret} aria-label="Copy setup key" />
              </div>
            </div>
          </div>

          {/* Right: Verify code & Recovery codes */}
          <div className="flex flex-col gap-5">
            {complete ? (
              <div className="flex flex-col gap-4" role="status">
                <Alert tone="success" icon={<CheckCircle2Icon />} title={success}>
                  {recoveryCodes.length ? "Store the recovery codes below in a password manager before you leave." : `${issuer} will ask for a code the next time you sign in.`}
                </Alert>
              </div>
            ) : (
              <form
                method="post"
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
                    await onSubmit(data);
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

            {recoveryCodes.length ? <div className="rounded-2xl border border-border bg-tray/60 p-4">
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
                    onClick={() => {
                      const url = URL.createObjectURL(new Blob([`${recoveryCodes.join("\n")}\n`], { type: "text/plain" }));
                      Object.assign(document.createElement("a"), { href: url, download: "recovery-codes.txt" }).click();
                      URL.revokeObjectURL(url);
                      setNotice("Downloaded recovery-codes.txt.");
                    }}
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
            </div> : null}
          </div>
        </div>
      </Card>
    </section>
  );
}
