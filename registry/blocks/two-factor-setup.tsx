"use client";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { OtpInput } from "@/components/ui/otp-input";
import { cn } from "@/lib/utils";
import { LayersIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";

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
export function TwoFactorSetup({
  heading = "Set up two-factor sign-in",
  description = "Add this setup key to your authenticator app, then enter its current code.",
  action = "Enable two-factor sign-in",
  success = "Two-factor sign-in enabled.",
  onSubmit,
  setupKey = "JBSWY3DPEHPK3PXP",
  className,
  ...rest
}: TwoFactorSetupProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  return (
    <section
      data-slot="two-factor-setup"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-md",
        className,
      )}
      {...rest}
    >
      <div className="mb-8 flex items-center justify-between rounded-xl bg-tray p-4">
        <code>{setupKey}</code>
        <CopyButton value={setupKey} aria-label="Copy setup key" />
      </div>
      <LayersIcon aria-hidden className="mb-7 size-8" />
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <p className="mt-3 max-w-lg text-pretty leading-6 text-muted-foreground">{description}</p>
      {complete ? (
        <div className="mt-7" role="status">
          <Alert tone="success" title={success} />
        </div>
      ) : (
        <form
          className="mt-7 grid gap-5"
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
              setErrors({ form: "We couldn’t finish. Check your details and try again." });
            } finally {
              setBusy(false);
            }
          }}
        >
          <Field label="App code" error={errors.code}>
            <OtpInput name="code" required aria-label="Verification code" />
          </Field>
          {errors.form && (
            <p role="alert" className="text-destructive">
              {errors.form}
            </p>
          )}
          <Button type="submit" loading={busy} size="lg">
            {action}
          </Button>
        </form>
      )}
    </section>
  );
}
