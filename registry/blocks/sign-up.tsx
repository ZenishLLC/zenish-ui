"use client";

import { Building2Icon, FingerprintIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordField } from "@/components/ui/password-field";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export type SignUpProps = Omit<ComponentProps<"section">, "onSubmit"> & {
  heading?: string;
  description?: string;
  brand?: string;
  /** What a new account comes with. */
  included?: { title: string; description: string }[];
  action?: string;
  success?: string;
  signInHref?: string;
  onSubmit?: (data: FormData) => void | Promise<void>;
  /** Shows the passkey button. */
  onPasskey?: () => void | Promise<void>;
  /** Shows the single sign-on button. */
  onSso?: () => void | Promise<void>;
};

const defaultIncluded = [
  { title: "Free for 14 days", description: "Every feature, no card needed." },
  { title: "Five seats to start", description: "Invite your team from the first day." },
  { title: "Your data stays yours", description: "Export or delete it whenever you like." },
];

const link = "font-medium text-foreground underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground";

export function SignUp({
  heading = "Create your account",
  description = "Send invoices, get paid and see where the money went, all in one place.",
  brand = "Vesper",
  included = defaultIncluded,
  action = "Create account",
  success = "Your account is ready",
  signInHref = "/sign-in",
  onSubmit,
  onPasskey,
  onSso,
  className,
  ...rest
}: SignUpProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [password, setPassword] = useState("");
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
    <section data-slot="sign-up" className={cn("grid min-h-dvh w-full place-items-center px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8", className)} {...rest}>
      <div className="grid w-full max-w-md gap-x-20 gap-y-8 md:max-w-4xl md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] md:grid-rows-[auto_1fr]">
        <header className="md:pt-5">
          <div className="flex items-center gap-2.5">
            <Avatar name={brand} size="sm" shape="square" />
            <span className="font-medium">{brand}</span>
          </div>
          <h1 className="mt-8 text-3xl font-medium tracking-tight text-balance">{heading}</h1>
          <p className="mt-2 max-w-[42ch] text-pretty text-muted-foreground">{description}</p>
        </header>

        <Card className="md:col-start-2 md:row-span-2 md:row-start-1">
          <CardContent>
            {complete ? (
              <div role="status">
                <h2 className="font-medium">{success}</h2>
                <p className="mt-1 text-muted-foreground">Open the link we emailed you to confirm your address.</p>
                <Button variant="outline" className="mt-5" onClick={() => setComplete(false)}>
                  Use another address
                </Button>
              </div>
            ) : (
              <>
                {onPasskey || onSso ? (
                  <>
                    <div className="grid auto-cols-fr grid-flow-col gap-2.5">
                      {onPasskey ? (
                        <Button variant="outline" size="lg" loading={busy === "passkey"} disabled={busy !== null} onClick={() => void run("passkey", onPasskey, "The passkey was not saved. Try again, or choose a password.")}>
                          <FingerprintIcon /> Passkey
                        </Button>
                      ) : null}
                      {onSso ? (
                        <Button variant="outline" size="lg" loading={busy === "sso"} disabled={busy !== null} onClick={() => void run("sso", onSso, "Could not reach your company sign-in. Try again in a minute.")}>
                          <Building2Icon /> Single sign-on
                        </Button>
                      ) : null}
                    </div>
                    <Separator label="or" className="my-5" />
                  </>
                ) : null}
                <form
                  method="post"
                  className="grid gap-5"
                  noValidate
                  onSubmit={(event) => {
                    event.preventDefault();
                    const data = new FormData(event.currentTarget);
                    const issues: Record<string, string> = {};
                    if (!String(data.get("name") ?? "").trim()) issues.name = "Enter your full name.";
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get("email") ?? "").trim())) issues.email = "Enter a complete address, like ada@example.com.";
                    if (String(data.get("password") ?? "").length < 10) issues.password = "Use at least 10 characters.";
                    if (Object.keys(issues).length) return setErrors(issues);
                    void run("email", () => onSubmit?.(data), "We could not create your account. Check your details and try again.");
                  }}
                >
                  <Field label="Full name" error={errors.name}>
                    <Input name="name" inputSize="lg" required autoComplete="name" placeholder="Lea Ford" />
                  </Field>
                  <Field label="Email address" error={errors.email}>
                    <Input name="email" inputSize="lg" required type="email" autoComplete="email" placeholder="lea@company.example" />
                  </Field>
                  {/* The meter takes the place of the hint, so nothing below moves. */}
                  <Field label="Password" error={errors.password} description={password ? undefined : "At least 10 characters."}>
                    <PasswordField name="password" inputSize="lg" required autoComplete="new-password" minLength={10} value={password} onValueChange={setPassword} meter={password !== ""} />
                  </Field>
                  {errors.form ? <p role="alert" className="text-[13px] text-destructive">{errors.form}</p> : null}
                  <Button type="submit" size="lg" loading={busy === "email"} disabled={busy !== null}>
                    {action}
                  </Button>
                </form>
              </>
            )}
          </CardContent>
        </Card>

        <div className="md:flex md:flex-col md:justify-between md:pb-5">
          <ul className="divide-y divide-border border-y border-border">
            {included.map((item) => (
              <li key={item.title} className="py-3.5">
                <p className="font-medium">{item.title}</p>
                <p className="text-[13px] text-muted-foreground">{item.description}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[13px] text-muted-foreground">
            Already have an account?{" "}
            <a href={signInHref} className={link}>
              Sign in
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
