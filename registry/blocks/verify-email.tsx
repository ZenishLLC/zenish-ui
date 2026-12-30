"use client";

import { CheckCircle2Icon, MailCheckIcon, RefreshCwIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { OtpInput } from "@/components/ui/otp-input";
import { cn } from "@/lib/utils";

export type VerifyEmailProps = Omit<
  ComponentProps<"section">,
  "heading" | "description" | "action" | "success" | "onSubmit"
> & {
  heading?: string;
  description?: string;
  email?: string;
  action?: string;
  success?: string;
  onSubmit?: (data: FormData) => void | Promise<void>;
  onResend?: (email: string) => void | Promise<void>;
};

export function VerifyEmail({
  heading = "Verify your email",
  description = "Paste or type the six-digit security code we just emailed you.",
  email = "hannah@aldersystems.example",
  action = "Verify email",
  success = "Email verified.",
  onSubmit,
  onResend,
  className,
  ...rest
}: VerifyEmailProps) {
  const [targetEmail, setTargetEmail] = useState(email);
  const [editingEmail, setEditingEmail] = useState(false);
  const [draftEmail, setDraftEmail] = useState(email);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState(false);
  const [complete, setComplete] = useState(false);

  return (
    <section
      data-slot="verify-email"
      className={cn(
        "flex min-h-dvh w-full items-center justify-center bg-tray/55 px-4 py-10 text-sm [overflow-wrap:anywhere] sm:px-6",
        className,
      )}
      {...rest}
    >
      <div className="w-full max-w-[27rem]">
        <Card className="p-6 sm:p-7">
          <div className="mb-5 flex items-center justify-between">
            <span className="grid size-11 place-items-center rounded-2xl border border-border bg-tray text-brand">
              <MailCheckIcon className="size-5" aria-hidden />
            </span>
            <Badge tone="outline">Step 2 of 2</Badge>
          </div>

          <h1 className="text-xl font-medium tracking-tight text-balance">{heading}</h1>
          <p className="mt-1.5 text-[13px]/5.5 text-muted-foreground">{description}</p>

          {/* Recipient pill / edit email */}
          <div className="mt-4 rounded-xl border border-border bg-tray/70 px-3.5 py-2.5 text-xs">
            {editingEmail ? (
              <div className="flex items-center gap-2">
                <Input
                  inputSize="sm"
                  type="email"
                  aria-label="New email address"
                  value={draftEmail}
                  onValueChange={setDraftEmail}
                />
                <Button
                  type="button"
                  size="xs"
                  onClick={() => {
                    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draftEmail.trim())) {
                      setTargetEmail(draftEmail.trim());
                      setEditingEmail(false);
                      setResent(true);
                    }
                  }}
                >
                  Save
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-medium text-foreground">{targetEmail}</span>
                {!complete ? (
                  <button
                    type="button"
                    className="shrink-0 font-medium text-brand hover:underline"
                    onClick={() => {
                      setDraftEmail(targetEmail);
                      setEditingEmail(true);
                    }}
                  >
                    Change
                  </button>
                ) : null}
              </div>
            )}
          </div>

          {complete ? (
            <div className="mt-6 flex flex-col gap-3" role="status">
              <Alert tone="success" icon={<CheckCircle2Icon />} title={success}>
                Your address {targetEmail} is confirmed. You can continue into Alder Systems.
              </Alert>
            </div>
          ) : (
            <form
              method="post"
              className="mt-6 grid gap-5"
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
                  setErrors({ form: "That code has expired or does not match. Request a new code below." });
                } finally {
                  setBusy(false);
                }
              }}
            >
              <Field label="Email code" error={errors.code} description="Paste all six digits at once. Leading zeros are kept.">
                <OtpInput name="code" required aria-label="Email code" />
              </Field>

              {errors.form ? (
                <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {errors.form}
                </p>
              ) : null}

              <Button type="submit" loading={busy} size="lg" className="w-full">
                {action}
              </Button>

              <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                <span>{resent ? "New code sent. Check spam if it is slow." : "Did not receive a code?"}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={async () => {
                    await onResend?.(targetEmail);
                    setResent(true);
                  }}
                >
                  <RefreshCwIcon /> Resend code
                </Button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </section>
  );
}
