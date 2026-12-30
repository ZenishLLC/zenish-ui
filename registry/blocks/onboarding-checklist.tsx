"use client";

import { ArrowRightIcon, CheckCircle2Icon, ClockIcon, GlobeIcon, KeyIcon, ShieldCheckIcon, UsersIcon, WebhookIcon } from "lucide-react";
import { type ComponentProps, useMemo, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type ChecklistStep = {
  title: string;
  description: string;
  group: "Foundations" | "Go live";
  duration: string;
  cta: string;
  icon: typeof KeyIcon;
};

export type OnboardingChecklistProps = Omit<
  ComponentProps<"section">,
  "heading" | "tasks" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  workspace?: string;
  tasks?: string[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (next: string[]) => void;
};

const defaultSteps: ChecklistStep[] = [
  { title: "Verify your organization domain", description: "Confirm DNS ownership so team sign-ins and outbound receipts use your domain.", group: "Foundations", duration: "2 min", cta: "Verify DNS", icon: GlobeIcon },
  { title: "Create a server API key", description: "Generate a scoped test key and authenticate your first request.", group: "Foundations", duration: "1 min", cta: "Generate key", icon: KeyIcon },
  { title: "Invite your core team", description: "Add engineers and finance reviewers with role-based permissions.", group: "Foundations", duration: "2 min", cta: "Invite team", icon: UsersIcon },
  { title: "Register a webhook endpoint", description: "Receive signed invoice.paid and dispute.opened events over HTTPS.", group: "Go live", duration: "3 min", cta: "Add endpoint", icon: WebhookIcon },
  { title: "Enable two-factor enforcement", description: "Require passkeys or TOTP authenticators before accessing live keys.", group: "Go live", duration: "1 min", cta: "Enable 2FA", icon: ShieldCheckIcon },
];

export function OnboardingChecklist({
  heading = "Get started with Vesper Cloud",
  workspace = "Vesper Cloud",
  tasks,
  value,
  defaultValue = [defaultSteps[0]!.title, defaultSteps[1]!.title],
  onValueChange,
  className,
  ...rest
}: OnboardingChecklistProps) {
  const steps: ChecklistStep[] = useMemo(() => {
    if (!tasks) return defaultSteps;
    return tasks.map((title) => ({
      title,
      description: "Complete this step to finish configuring your workspace.",
      group: "Foundations",
      duration: "2 min",
      cta: "Complete",
      icon: CheckCircle2Icon,
    }));
  }, [tasks]);

  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [hideDone, setHideDone] = useState(false);
  const [notice, setNotice] = useState("");

  const doneCount = steps.filter((s) => current.includes(s.title)).length;
  const pct = steps.length ? Math.round((doneCount / steps.length) * 100) : 100;
  const remainingMins = steps.filter((s) => !current.includes(s.title)).reduce((sum, s) => sum + parseInt(s.duration), 0);

  function toggleTask(title: string, done: boolean) {
    const next = done ? Array.from(new Set([...current, title])) : current.filter((item) => item !== title);
    change(next);
    setNotice(done ? `Completed ${title}.` : `Reopened ${title}.`);
  }

  const groups = Array.from(new Set(steps.map((s) => s.group)));

  return (
    <section
      data-slot="onboarding-checklist"
      className={cn("mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <p role="status" className="sr-only">{notice}</p>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-xl tracking-tight">{heading}</CardTitle>
            <Badge tone={pct === 100 ? "success" : "brand"}>{pct}% complete</Badge>
          </div>
          <CardDescription>
            {workspace} · Complete these steps to prepare your workspace for live production traffic.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Progress
            label="Setup progress"
            value={pct}
            valueLabel={`${doneCount} of ${steps.length} complete`}
            tone={pct === 100 ? "success" : "brand"}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <ClockIcon className="size-3.5" aria-hidden />
              {remainingMins > 0 ? `About ${remainingMins} min remaining` : "All setup steps complete"}
            </span>
            <Checkbox checked={hideDone} onCheckedChange={setHideDone}>
              Hide completed
            </Checkbox>
          </div>
        </CardContent>
      </Card>

      {pct === 100 ? (
        <Alert tone="success" icon={<CheckCircle2Icon />} title="Your workspace is ready for production">
          All security, domain and developer checks have been completed.
        </Alert>
      ) : null}

      {groups.map((group) => {
        const list = steps.filter((s) => s.group === group && (!hideDone || !current.includes(s.title)));
        if (!list.length) return null;
        return (
          <Card key={group} className="overflow-hidden">
            <div className="border-b border-border bg-tray/60 px-4 py-2.5 text-xs font-medium text-muted-foreground">
              {group}
            </div>
            <ul className="divide-y divide-border">
              {list.map((step) => {
                const done = current.includes(step.title);
                const Icon = step.icon;
                return (
                  <li key={step.title} className={cn("flex flex-wrap items-center gap-3.5 px-4 py-4 sm:px-5", done && "bg-tray/35")}>
                    <Checkbox
                      aria-label={`Mark ${step.title} complete`}
                      checked={done}
                      onCheckedChange={(checked) => toggleTask(step.title, !!checked)}
                    />
                    <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", done ? "bg-success/12 text-success" : "bg-tray text-muted-foreground")}>
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-48 flex-1">
                      <p className={cn("font-medium", done && "text-muted-foreground line-through")}>{step.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{step.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground tabular-nums">{step.duration}</span>
                      {done ? (
                        <Badge tone="success" size="sm" dot>Done</Badge>
                      ) : (
                        <Button size="xs" variant="outline" onClick={() => toggleTask(step.title, true)}>
                          {step.cta} <ArrowRightIcon className="rtl:-scale-x-100" />
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
        );
      })}
    </section>
  );
}
