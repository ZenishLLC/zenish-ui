"use client";

import { type ComponentProps, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type NewWorkspace = { name: string; address: string; use: string; teamSize: string; region: string; extras: string[] };

export type OnboardingFlowProps = Omit<ComponentProps<"section">, "onSubmit"> & {
  heading?: string;
  labels?: [string, string, string];
  options?: (string | { label: string; description?: string })[];
  action?: string;
  success?: string;
  onSubmit?: (source: string, choice: string) => void | Promise<void>;
  /** Like `onSubmit`, with every answer. */
  onCreate?: (workspace: NewWorkspace) => void | Promise<void>;
};

const defaultOptions = [
  { label: "Ship software", description: "Plan sprints, track bugs and write release notes." },
  { label: "Coordinate client projects", description: "Keep milestones, budgets and client feedback together." },
  { label: "Review artwork", description: "Share proofs, collect comments and get sign-off." },
];
const sizes = [
  { value: "1-5", label: "1 to 5 people" },
  { value: "6-20", label: "6 to 20 people" },
  { value: "21-100", label: "21 to 100 people" },
  { value: "100+", label: "More than 100" },
];
const regions = [
  { value: "us-west", label: "United States" },
  { value: "eu-central", label: "Germany" },
  { value: "ap-northeast", label: "Japan" },
];
const extras = ["A sample project", "A weekly summary by email", "A form for new requests"];
const labelOf = (list: { value: string; label: string }[], value: string) => list.find((item) => item.value === value)?.label;

export function OnboardingFlow({
  heading = "Set up your workspace",
  labels = ["Name", "Purpose", "Review"],
  options = defaultOptions,
  action = "Create workspace",
  success = "Your workspace is ready",
  onSubmit,
  onCreate,
  className,
  ...rest
}: OnboardingFlowProps) {
  const choices = options.map((item) => (typeof item === "string" ? { label: item } : item));
  const [step, setStep] = useState(0);
  const [source, setSource] = useState("");
  const [teamSize, setTeamSize] = useState("6-20");
  const [region, setRegion] = useState("us-west");
  const [choice, setChoice] = useState(choices[0]?.label ?? "");
  const [picked, setPicked] = useState(extras.slice(0, 2));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const name = source.trim();
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "your-team";
  const address = `kestrel.example/${slug}`;

  async function next() {
    if (busy) return;
    setError("");
    if (!name) return setError("Enter a workspace name.");
    if (step === 1 && !choice) return setError("Pick one to continue.");
    if (step === 2) {
      setBusy(true);
      try {
        await onSubmit?.(name, choice);
        await onCreate?.({ name, address, use: choice, teamSize, region, extras: picked });
      } catch {
        return setError("The workspace was not created. Try again in a minute.");
      } finally {
        setBusy(false);
      }
    }
    setStep(step + 1);
  }

  const review = [
    ["Used for", choice],
    ["Team size", labelOf(sizes, teamSize)],
    ["Data stored in", labelOf(regions, region)],
    ["Starts with", picked.length ? picked.map((item, i) => (i ? item[0]!.toLowerCase() + item.slice(1) : item)).join(", ") : "Nothing, a blank workspace"],
  ];
  const identity = (
    <div className="flex items-center gap-3.5">
      <Avatar name={name || "Kestrel"} size="lg" shape="square" />
      <div className="min-w-0">
        <p className="truncate font-medium">{name}</p>
        <p className="truncate text-[13px] text-muted-foreground">{address}</p>
      </div>
    </div>
  );

  return (
    <section data-slot="onboarding-flow" className={cn("grid min-h-dvh w-full place-items-center px-5 py-12 text-sm [overflow-wrap:anywhere]", className)} {...rest}>
      <div className="w-full max-w-lg">
        <h1 className="text-2xl font-medium tracking-tight text-balance">{step === 3 ? success : heading}</h1>
        <ol hidden={step === 3} className="mt-6 mb-8 grid grid-cols-3 gap-2" aria-label="Steps">
          {labels.map((label, i) => (
            <li key={label} aria-current={i === step ? "step" : undefined} className={cn("border-t-2 pt-2 text-[13px] transition-colors duration-300", i <= step ? "border-control" : "border-border text-muted-foreground", i === step && "font-medium")}>
              {label}
              {i < step ? <span className="sr-only">, done</span> : null}
            </li>
          ))}
        </ol>

        {step === 3 ? (
          <div role="status" className="mt-6">
            {identity}
            <Button
              variant="outline"
              className="mt-6"
              onClick={() => {
                setStep(0);
                setSource("");
              }}
            >
              Set up another
            </Button>
          </div>
        ) : (
          <form
            method="post"
            noValidate
            className="grid gap-6"
            onSubmit={(event) => {
              event.preventDefault();
              void next();
            }}
          >
            {step === 0 ? (
              <>
                <Field label="Workspace name" description={`Your address will be ${address}`}>
                  <Input
                    autoFocus
                    inputSize="lg"
                    autoComplete="organization"
                    placeholder="Oak Press"
                    value={source}
                    onValueChange={(value) => {
                      setSource(value);
                      setError("");
                    }}
                  />
                </Field>
                <div className="grid gap-x-4 gap-y-6 sm:grid-cols-2">
                  <Field label="Team size">
                    <Select size="lg" aria-label="Team size" value={teamSize} onValueChange={(value) => value && setTeamSize(value)} options={sizes} />
                  </Field>
                  <Field label="Store data in">
                    <Select size="lg" aria-label="Store data in" value={region} onValueChange={(value) => value && setRegion(value)} options={regions} />
                  </Field>
                </div>
              </>
            ) : step === 1 ? (
              <>
                <RadioGroup aria-label={labels[1]} variant="cards" value={choice} onValueChange={setChoice} options={choices.map((item) => ({ ...item, value: item.label }))} />
                <fieldset>
                  <legend className="mb-3 text-[13px] font-medium">Start with</legend>
                  <div className="grid gap-2.5">
                    {extras.map((item) => (
                      <Checkbox key={item} checked={picked.includes(item)} onCheckedChange={(on) => setPicked((prev) => (on ? [...prev, item] : prev.filter((other) => other !== item)))}>
                        {item}
                      </Checkbox>
                    ))}
                  </div>
                </fieldset>
              </>
            ) : (
              <Card>
                <div className="p-(--pad)">{identity}</div>
                <dl className="border-t border-border px-(--pad) py-1.5">
                  {review.map(([term, detail]) => (
                    <div key={term} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 py-2">
                      <dt className="text-muted-foreground">{term}</dt>
                      <dd>{detail}</dd>
                    </div>
                  ))}
                </dl>
              </Card>
            )}
            {error ? <p role="alert" className="text-[13px] text-destructive">{error}</p> : null}
            <div className="flex items-center justify-between gap-3">
              {step ? (
                <Button
                  variant="ghost"
                  size="lg"
                  className="-ms-4"
                  disabled={busy}
                  onClick={() => {
                    setStep(step - 1);
                    setError("");
                  }}
                >
                  Back
                </Button>
              ) : null}
              <Button type="submit" size="lg" loading={busy} className="ms-auto min-w-28">
                {step === 2 ? action : "Continue"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
