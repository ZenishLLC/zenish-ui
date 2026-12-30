"use client";

import { DownloadIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardFooter } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { OtpInput } from "@/components/ui/otp-input";
import { QrCode } from "@/components/ui/qr-code";
import { cn } from "@/lib/utils";

export type TwoFactorSetupProps = Omit<ComponentProps<"section">, "onSubmit"> & {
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
  description = "After this, signing in takes your password and a code from your phone.",
  action = "Turn on two-factor",
  success = "Two-factor sign-in is on",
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
  const [saved, setSaved] = useState(false);
  const [complete, setComplete] = useState(false);
  const [notice, setNotice] = useState("");
  const secret = setupKey.replace(/\s+/g, "");
  const name = encodeURIComponent(issuer);

  function download() {
    const url = URL.createObjectURL(new Blob([`${recoveryCodes.join("\n")}\n`], { type: "text/plain" }));
    Object.assign(document.createElement("a"), { href: url, download: "recovery-codes.txt" }).click();
    URL.revokeObjectURL(url);
    setNotice("Downloaded recovery-codes.txt.");
  }

  async function submit(data: FormData) {
    if (busy) return;
    const issues: Record<string, string> = {};
    if (!/^\d{6}$/.test(String(data.get("code") ?? ""))) issues.code = "Enter all six digits.";
    // Without the codes, a lost phone means a lost account.
    else if (recoveryCodes.length && !saved) issues.form = "Save your recovery codes first, then tick the box.";
    setErrors(issues);
    if (Object.keys(issues).length) return;
    setBusy(true);
    try {
      await onSubmit(data);
      setComplete(true);
    } catch {
      setErrors({ code: "That code did not match. Wait for the next one and try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section data-slot="two-factor-setup" className={cn("grid min-h-dvh w-full place-items-center px-4 py-10 text-sm [overflow-wrap:anywhere] sm:px-6", className)} {...rest}>
      <p role="status" className="sr-only">{notice}</p>
      <div className="w-full max-w-2xl">
        <h1 className="text-2xl font-medium tracking-tight text-balance">{heading}</h1>
        <p className="mt-1 text-pretty text-muted-foreground">{description}</p>

        <Card className="mt-6">
          <form
            method="post"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              void submit(new FormData(event.currentTarget));
            }}
          >
            <div className="grid items-center gap-x-10 gap-y-6 p-(--pad) sm:grid-cols-[13rem_minmax(0,1fr)]">
              <QrCode
                className="w-full max-w-52 rounded-xl p-3 shadow-none max-sm:mx-auto"
                label="Set up your authenticator app"
                value={`otpauth://totp/${name}:${encodeURIComponent(account)}?secret=${secret}&issuer=${name}`}
              />
              <div className="grid gap-6">
                <div>
                  <h2 className="font-medium">Scan with your authenticator app</h2>
                  <p className="mt-0.5 text-[13px] text-muted-foreground">No camera? Type this key instead.</p>
                  <p className="mt-1.5 flex items-center gap-1.5">
                    <code className="font-mono text-[13px]">{setupKey}</code>
                    <CopyButton value={secret} aria-label="Copy setup key" />
                  </p>
                </div>
                {complete ? (
                  <div role="status">
                    <Badge dot tone="success" className="text-sm">{success}</Badge>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">{issuer} will ask for a code the next time you sign in.</p>
                  </div>
                ) : (
                  <Field label="Enter the six digits it shows" error={errors.code}>
                    <OtpInput name="code" required aria-label="Authenticator code" />
                  </Field>
                )}
              </div>
            </div>

            {recoveryCodes.length ? (
              <div className="grid gap-x-10 gap-y-4 border-t border-border p-(--pad) sm:grid-cols-[13rem_minmax(0,1fr)]">
                <div>
                  <h2 className="font-medium">Recovery codes</h2>
                  <p className="mt-0.5 text-[13px] text-pretty text-muted-foreground">Each one signs you in once if you lose your phone.</p>
                  <div className="mt-3 flex gap-2">
                    <Button variant="outline" size="sm" onClick={download}>
                      <DownloadIcon /> Download
                    </Button>
                    <CopyButton variant="outline" size="sm" label="Copy" value={recoveryCodes.join("\n")} />
                  </div>
                </div>
                <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 self-center font-mono text-[13px] tabular-nums">
                  {recoveryCodes.map((code) => (
                    <li key={code}>{code}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {complete ? null : (
              <CardFooter className="flex-wrap justify-between gap-x-4 gap-y-3 text-foreground">
                {errors.form ? <p role="alert" className="w-full text-destructive">{errors.form}</p> : null}
                {recoveryCodes.length ? (
                  <Checkbox
                    checked={saved}
                    onCheckedChange={(next) => {
                      setSaved(next);
                      setErrors({});
                    }}
                  >
                    I have saved my recovery codes
                  </Checkbox>
                ) : null}
                <Button type="submit" loading={busy} className="ms-auto">
                  {action}
                </Button>
              </CardFooter>
            )}
          </form>
        </Card>
      </div>
    </section>
  );
}
