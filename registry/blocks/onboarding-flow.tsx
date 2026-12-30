"use client";

import { ArrowRightIcon, BriefcaseIcon, CheckCircle2Icon, Code2Icon, GlobeIcon, LayersIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { Stepper } from "@/components/ui/stepper";
import { cn } from "@/lib/utils";

export type OnboardingFlowProps = Omit<
  ComponentProps<"section">,
  "heading" | "labels" | "options" | "action" | "success" | "onSubmit"
> & {
  heading?: string;
  labels?: [string, string, string];
  options?: string[];
  action?: string;
  success?: string;
  onSubmit?: (source: string, choice: string) => void | Promise<void>;
};

const starterTemplates = [
  { id: "board", label: "Sample sprint board" },
  { id: "digest", label: "Weekly progress digest" },
  { id: "intake", label: "Client intake queue" },
];

export function OnboardingFlow({
  heading = "Set up your workspace",
  labels = ["Workspace", "Workflow", "Review"],
  options = ["Ship software", "Coordinate client projects", "Review artwork"],
  action = "Create workspace",
  success = "Workspace created.",
  onSubmit,
  className,
  ...rest
}: OnboardingFlowProps) {
  const [step, setStep] = useState(0);
  const [source, setSource] = useState("");
  const [teamSize, setTeamSize] = useState("6-20");
  const [region, setRegion] = useState("us-west");
  const [choice, setChoice] = useState(options[0] ?? "");
  const [templates, setTemplates] = useState<string[]>(["board", "digest"]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const slug = source
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "your-team";

  const optionMeta: Record<string, { description: string; icon: typeof Code2Icon }> = {
    "Ship software": { description: "Sprints, issue tracking, pull request links and release notes.", icon: Code2Icon },
    "Coordinate client projects": { description: "Milestones, deliverables, budgets and client guest portals.", icon: BriefcaseIcon },
    "Review artwork": { description: "Versioned proofs, threaded markups and sign-off checklists.", icon: LayersIcon },
  };

  return (
    <section
      data-slot="onboarding-flow"
      className={cn(
        "flex min-h-dvh w-full items-center justify-center bg-tray/55 px-4 py-10 text-sm [overflow-wrap:anywhere] sm:px-6",
        className,
      )}
      {...rest}
    >
      <Card className="w-full max-w-2xl overflow-hidden">
        <div className="border-b border-border bg-card px-6 py-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-xl font-medium tracking-tight">{heading}</h1>
              <p className="mt-0.5 text-xs text-muted-foreground">Kestrel Workspace · Takes less than a minute</p>
            </div>
            <Badge tone="outline" className="tabular-nums">Step {Math.min(step + 1, 3)} of 3</Badge>
          </div>
          <Stepper className="mt-5" steps={labels.map((title) => ({ title }))} current={step} />
        </div>

        <div className="p-6">
          {step === 3 ? (
            <div className="flex flex-col gap-4" role="status">
              <Alert tone="success" icon={<CheckCircle2Icon />} title={success}>
                <span className="font-medium text-foreground">{source}</span> is live at{" "}
                <code className="font-mono text-xs">kestrel.example/{slug}</code>.
              </Alert>
              <Button variant="outline" size="sm" className="self-start" onClick={() => { setStep(0); setSource(""); }}>
                Create another workspace
              </Button>
            </div>
          ) : (
            <form
              method="post"
              noValidate
              className="flex flex-col gap-5"
              onSubmit={async (event) => {
                event.preventDefault();
                if (busy) return;
                setError("");
                if (!source.trim()) {
                  setError("Enter a workspace name.");
                  return;
                }
                if (step === 1 && !choice) {
                  setError("Select an option to continue.");
                  return;
                }
                if (step === 2) {
                  setBusy(true);
                  try {
                    await onSubmit?.(source.trim(), choice);
                  } catch {
                    setError("Could not finish setup. Check your details and try again.");
                    return;
                  } finally {
                    setBusy(false);
                  }
                }
                setStep(step + 1);
              }}
            >
              {step === 0 ? (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3.5 rounded-xl bg-tray/70 p-3.5">
                    <Avatar name={source.trim() || "Kestrel"} size="lg" shape="square" />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{source.trim() || "Your workspace"}</p>
                      <p className="truncate font-mono text-xs text-muted-foreground">kestrel.example/{slug}</p>
                    </div>
                  </div>
                  <Field label="Workspace name">
                    <Input
                      autoFocus
                      autoComplete="organization"
                      placeholder="Oak Press"
                      value={source}
                      onValueChange={(next) => { setSource(next); setError(""); }}
                    />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Team size">
                      <Select
                        aria-label="Team size"
                        value={teamSize}
                        onValueChange={(v) => v && setTeamSize(v)}
                        options={[
                          { value: "1-5", label: "1 to 5 people" },
                          { value: "6-20", label: "6 to 20 people" },
                          { value: "21-100", label: "21 to 100 people" },
                          { value: "100+", label: "More than 100" },
                        ]}
                      />
                    </Field>
                    <Field label="Data region">
                      <Select
                        aria-label="Data region"
                        value={region}
                        onValueChange={(v) => v && setRegion(v)}
                        options={[
                          { value: "us-west", label: "US West (Oregon)" },
                          { value: "eu-central", label: "EU Central (Frankfurt)" },
                          { value: "ap-northeast", label: "Asia Pacific (Tokyo)" },
                        ]}
                      />
                    </Field>
                  </div>
                </div>
              ) : step === 1 ? (
                <div className="flex flex-col gap-5">
                  <RadioGroup
                    aria-label={labels[1]}
                    variant="cards"
                    value={choice}
                    onValueChange={setChoice}
                    options={options.map((label) => {
                      const meta = optionMeta[label];
                      const Icon = meta?.icon;
                      return {
                        label,
                        value: label,
                        description: meta?.description,
                        icon: Icon ? <Icon /> : undefined,
                      };
                    })}
                  />
                  <fieldset className="rounded-xl border border-border bg-tray/50 p-4">
                    <legend className="text-xs font-medium text-muted-foreground">Starter modules</legend>
                    <div className="mt-2.5 flex flex-col gap-2.5">
                      {starterTemplates.map((tpl) => (
                        <Checkbox
                          key={tpl.id}
                          checked={templates.includes(tpl.id)}
                          onCheckedChange={(on) =>
                            setTemplates((prev) => (on ? [...prev, tpl.id] : prev.filter((id) => id !== tpl.id)))
                          }
                        >
                          {tpl.label}
                        </Checkbox>
                      ))}
                    </div>
                  </fieldset>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-tray/60 p-4">
                    <Avatar name={source} size="lg" shape="square" />
                    <div className="min-w-0">
                      <p className="text-base font-medium">{source}</p>
                      <p className="font-mono text-xs text-muted-foreground">kestrel.example/{slug}</p>
                    </div>
                  </div>
                  <dl className="grid grid-cols-[8rem_1fr] gap-y-3 rounded-2xl border border-border bg-card p-4 text-[13px]">
                    <dt className="text-muted-foreground">Primary workflow</dt>
                    <dd className="font-medium">{choice}</dd>
                    <dt className="text-muted-foreground">Team size</dt>
                    <dd className="font-medium tabular-nums">{teamSize} people</dd>
                    <dt className="text-muted-foreground">Data region</dt>
                    <dd className="inline-flex items-center gap-1.5 font-medium">
                      <GlobeIcon className="size-3.5 text-muted-foreground" aria-hidden />
                      {region}
                    </dd>
                    <dt className="text-muted-foreground">Starter modules</dt>
                    <dd className="flex flex-wrap gap-1.5">
                      {templates.length
                        ? templates.map((id) => (
                            <Badge key={id} size="sm">
                              {starterTemplates.find((t) => t.id === id)?.label}
                            </Badge>
                          ))
                        : <span className="text-muted-foreground">Blank workspace</span>}
                    </dd>
                  </dl>
                </div>
              )}

              {error ? (
                <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {error}
                </p>
              ) : null}

              <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={step === 0 || busy}
                  onClick={() => { setStep(step - 1); setError(""); }}
                >
                  Back
                </Button>
                <Button type="submit" loading={busy}>
                  {step === 2 ? action : <>Continue <ArrowRightIcon className="rtl:-scale-x-100" /></>}
                </Button>
              </div>
            </form>
          )}
        </div>
      </Card>
    </section>
  );
}
