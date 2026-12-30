"use client";

import { Building2Icon, FingerprintIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordField } from "@/components/ui/password-field";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export type SignInProps = Omit<ComponentProps<"section">, "onSubmit"> & {
  heading?: string;
  description?: string;
  brand?: string;
  action?: string;
  success?: string;
  onSubmit?: (data: FormData) => void | Promise<void>;
  /** Shows the passkey button. */
  onPasskey?: () => void | Promise<void>;
  /** Shows the single sign-on button. */
  onSso?: () => void | Promise<void>;
  resetHref?: string;
  signUpHref?: string;
  /** Leaves out the full-page frame, for use inside another layout. */
  embedded?: boolean;
};

const link = "font-medium text-foreground underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground";

export function SignIn({
  heading = "Sign in to Northwind",
  description,
  brand = "Northwind",
  action = "Sign in",
  success = "You are signed in",
  onSubmit,
  onPasskey,
  onSso,
  resetHref = "/forgot-password",
  signUpHref = "/sign-up",
  embedded = false,
  className,
  ...rest
}: SignInProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<"email" | "passkey" | "sso" | null>(null);
  const [complete, setComplete] = useState(false);

  async function run(kind: "email" | "passkey" | "sso", work: () => void | Promise<void>, problem: string) {
    if (busy) return;
    setErrors({});
    setBusy(kind);
    try {
      await work();
      setComplete(true);
    } catch {
      setErrors({ form: problem });
    } finally {
      setBusy(null);
    }
  }

  return (
    <section
      data-slot="sign-in"
      className={cn("w-full text-sm [overflow-wrap:anywhere]", !embedded && "grid min-h-dvh place-items-center px-5 py-12", className)}
      {...rest}
    >
      <div className="mx-auto w-full max-w-88">
        <div className="flex items-center gap-2.5">
          <Avatar name={brand} size="sm" shape="square" />
          <span className="font-medium">{brand}</span>
        </div>
        <h1 className="mt-8 text-2xl font-medium tracking-tight text-balance">{complete ? success : heading}</h1>

        {complete ? (
          <div role="status">
            <p className="mt-1.5 text-muted-foreground">Taking you to your workspace.</p>
            <Button variant="outline" className="mt-6" onClick={() => setComplete(false)}>
              Use a different account
            </Button>
          </div>
        ) : (
          <>
            {description ? <p className="mt-1.5 text-pretty text-muted-foreground">{description}</p> : null}
            <form
              method="post"
              className="mt-7 grid gap-5"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                const issues: Record<string, string> = {};
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get("email") ?? "").trim())) issues.email = "Enter a complete address, like ada@example.com.";
                if (!String(data.get("password") ?? "").trim()) issues.password = "Enter your password.";
                if (Object.keys(issues).length) return setErrors(issues);
                void run("email", () => onSubmit?.(data), "Email or password did not match. Check both and try again.");
              }}
            >
              <Field label="Email address" error={errors.email}>
                <Input name="email" inputSize="lg" required type="email" autoComplete="email" placeholder="name@company.example" />
              </Field>
              <Field label="Password" error={errors.password} hint={<a href={resetHref} className="underline-offset-4 hover:text-foreground hover:underline">Forgot password?</a>}>
                <PasswordField name="password" inputSize="lg" required autoComplete="current-password" />
              </Field>
              <Checkbox name="remember" defaultChecked>
                Keep me signed in for 30 days
              </Checkbox>
              {errors.form ? <p role="alert" className="text-[13px] text-destructive">{errors.form}</p> : null}
              <Button type="submit" size="lg" loading={busy === "email"} disabled={busy !== null}>
                {action}
              </Button>
            </form>

            {onPasskey || onSso ? (
              <>
                <Separator label="or" className="my-5" />
                <div className="grid auto-cols-fr grid-flow-col gap-2.5">
                  {onPasskey ? (
                    <Button variant="outline" size="lg" loading={busy === "passkey"} disabled={busy !== null} onClick={() => void run("passkey", onPasskey, "The passkey was not accepted. Try again, or use your password.")}>
                      <FingerprintIcon /> Passkey
                    </Button>
                  ) : null}
                  {onSso ? (
                    <Button variant="outline" size="lg" loading={busy === "sso"} disabled={busy !== null} onClick={() => void run("sso", onSso, "Could not reach your company sign-in. Try again in a minute.")}>
                      <Building2Icon /> Single sign-on
                    </Button>
                  ) : null}
                </div>
              </>
            ) : null}

            <p className="mt-8 text-[13px] text-muted-foreground">
              New to {brand}?{" "}
              <a href={signUpHref} className={link}>
                Create an account
              </a>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
