"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { BellIcon, CheckIcon, GlobeIcon, PaletteIcon, RotateCcwIcon, UploadIcon, UserIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type NotificationChannelState = { inApp: boolean; email: boolean; push: boolean };
export type SettingsState = {
  name: string;
  role?: string;
  bio?: string;
  email?: string;
  photoLabel?: string;
  language?: string;
  timezone?: string;
  weekStart?: string;
  clock24?: boolean;
  reminders: boolean;
  matrix?: Record<string, NotificationChannelState>;
  theme: string;
  compact?: boolean;
};

export type SettingsPageProps = Omit<
  ComponentProps<"section">,
  "heading" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  value?: SettingsState;
  defaultValue?: SettingsState;
  onValueChange?: (next: SettingsState) => void;
};

const defaultMatrix: Record<string, NotificationChannelState> = {
  mentions: { inApp: true, email: true, push: true },
  assignments: { inApp: true, email: true, push: false },
  reviews: { inApp: true, email: false, push: true },
  digest: { inApp: false, email: true, push: false },
  security: { inApp: true, email: true, push: true },
};

const notificationRows = [
  { id: "mentions", label: "Direct mentions", description: "When someone mentions you in a comment or issue." },
  { id: "assignments", label: "Assignments", description: "When a task or milestone is assigned to you." },
  { id: "reviews", label: "Review requests", description: "When a teammate requests sign-off on a change." },
  { id: "digest", label: "Weekly summary", description: "Monday morning digest of workspace progress." },
  { id: "security", label: "Security alerts", description: "New sign-ins, token changes and recovery events." },
];

const defaultSettings: SettingsState = {
  name: "Maya Lindholm",
  role: "Principal Product Designer",
  bio: "Leading design systems and workspace workflows at Linden Cloud.",
  email: "maya@lindencloud.example",
  photoLabel: "Maya Lindholm",
  language: "en-US",
  timezone: "America/Los_Angeles",
  weekStart: "monday",
  clock24: false,
  reminders: true,
  matrix: defaultMatrix,
  theme: "System",
  compact: false,
};

const sections = [
  { id: "profile", label: "Profile", icon: UserIcon },
  { id: "locale", label: "Language & time", icon: GlobeIcon },
  { id: "notifications", label: "Notifications", icon: BellIcon },
  { id: "appearance", label: "Appearance", icon: PaletteIcon },
] as const;

function ScreenPreview({ mode }: { mode: "System" | "Light" | "Dark" }) {
  const half = (dark: boolean) => (
    <div
      className={cn(
        "flex h-full flex-1 gap-1.5 p-2",
        dark ? "bg-primary text-primary-foreground dark:bg-background dark:text-foreground" : "bg-background text-foreground dark:bg-primary dark:text-primary-foreground",
      )}
    >
      <div
        className={cn(
          "flex w-6 flex-col gap-1 rounded-sm p-1",
          dark ? "bg-primary-foreground/10 dark:bg-card" : "bg-tray dark:bg-primary-foreground/10",
        )}
      >
        <span className={cn("h-1 w-full rounded-full", dark ? "bg-primary-foreground/30 dark:bg-foreground/30" : "bg-foreground/20 dark:bg-primary-foreground/25")} />
        <span className={cn("h-1 w-3/4 rounded-full", dark ? "bg-primary-foreground/20 dark:bg-foreground/20" : "bg-foreground/15 dark:bg-primary-foreground/18")} />
        <span className="h-1 w-4/5 rounded-full bg-brand" />
      </div>
      <div className="flex flex-1 flex-col gap-1.5">
        <div className={cn("h-2.5 w-1/2 rounded-sm", dark ? "bg-primary-foreground/20 dark:bg-foreground/20" : "bg-foreground/15 dark:bg-primary-foreground/20")} />
        <div
          className={cn(
            "flex-1 rounded-md border p-1.5",
            dark ? "border-primary-foreground/12 bg-primary-foreground/8 dark:border-border dark:bg-card" : "border-border bg-card dark:border-primary-foreground/15 dark:bg-primary-foreground/6",
          )}
        >
          <span className={cn("block h-1 w-2/3 rounded-full", dark ? "bg-primary-foreground/25 dark:bg-foreground/25" : "bg-foreground/18 dark:bg-primary-foreground/25")} />
          <span className={cn("mt-1 block h-1 w-1/2 rounded-full", dark ? "bg-primary-foreground/15 dark:bg-foreground/15" : "bg-foreground/12 dark:bg-primary-foreground/15")} />
        </div>
      </div>
    </div>
  );

  return (
    <div aria-hidden className="flex h-20 w-full overflow-hidden rounded-lg border border-border">
      {mode === "System" ? (
        <>
          {half(false)}
          <div className="w-px bg-border" />
          {half(true)}
        </>
      ) : (
        half(mode === "Dark")
      )}
    </div>
  );
}

export function SettingsPage({
  heading = "Workspace settings",
  value,
  defaultValue = defaultSettings,
  onValueChange,
  className,
  ...rest
}: SettingsPageProps) {
  const [saved, persist] = useAgentValue(value, defaultValue, onValueChange);
  const [draft, setDraft] = useState<SettingsState>({ ...defaultSettings, ...saved, matrix: saved.matrix ?? defaultMatrix });
  const [activeNav, setActiveNav] = useState<(typeof sections)[number]["id"]>("profile");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const dirty = JSON.stringify(draft) !== JSON.stringify({ ...defaultSettings, ...saved, matrix: saved.matrix ?? defaultMatrix });

  function update<K extends keyof SettingsState>(key: K, next: SettingsState[K]) {
    setDraft((prev) => ({ ...prev, [key]: next }));
    setError("");
    setStatus("");
  }

  function toggleCell(rowId: string, channel: keyof NotificationChannelState, checked: boolean) {
    setDraft((prev) => {
      const currentMatrix = prev.matrix ?? defaultMatrix;
      const row = currentMatrix[rowId] ?? { inApp: false, email: false, push: false };
      return { ...prev, matrix: { ...currentMatrix, [rowId]: { ...row, [channel]: checked } } };
    });
    setStatus("");
  }

  function save() {
    if (!draft.name.trim()) {
      setError("Enter a display name before saving.");
      return;
    }
    const clean = { ...draft, name: draft.name.trim() };
    setDraft(clean);
    persist(clean);
    setStatus("Settings saved.");
  }

  function discard() {
    setDraft({ ...defaultSettings, ...saved, matrix: saved.matrix ?? defaultMatrix });
    setError("");
    setStatus("Changes discarded.");
  }

  const matrix = draft.matrix ?? defaultMatrix;

  return (
    <section
      data-slot="settings-page"
      className={cn("min-h-dvh w-full bg-background pb-24 text-sm [overflow-wrap:anywhere]", className)}
      {...rest}
    >
      <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-6 sm:px-6 sm:py-8 md:grid-cols-[13.5rem_minmax(0,1fr)]">
        {/* Side navigation */}
        <aside className="md:sticky md:top-6 md:self-start">
          <div className="mb-4 px-2">
            <h1 className="text-lg font-medium tracking-tight">{heading}</h1>
            <p className="mt-0.5 text-xs text-muted-foreground">Linden Cloud · Personal</p>
          </div>
          <nav aria-label="Settings sections" className="flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none] md:flex-col md:overflow-visible">
            {sections.map((sec) => {
              const Icon = sec.icon;
              const on = activeNav === sec.id;
              return (
                <a
                  key={sec.id}
                  href={`#settings-${sec.id}`}
                  aria-current={on ? "location" : undefined}
                  onClick={() => setActiveNav(sec.id)}
                  className={cn(
                    "flex h-9 shrink-0 items-center gap-2.5 rounded-lg px-2.5 text-[13px] transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                    on ? "bg-card font-medium text-foreground shadow-xs ring-1 ring-border" : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  <Icon className="size-4 shrink-0" aria-hidden />
                  {sec.label}
                </a>
              );
            })}
          </nav>
        </aside>

        {/* Settings content */}
        <div className="flex min-w-0 flex-col gap-6">
          {/* Profile */}
          <Card id="settings-profile">
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>Visible to teammates across projects, reviews and audit entries.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-4 rounded-xl bg-tray p-3.5">
                <Avatar size="xl" name={draft.photoLabel || draft.name || "User"} />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium">Profile photo</p>
                  <p className="text-xs text-muted-foreground">Square image, at least 256 × 256 px.</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => update("photoLabel", draft.photoLabel === "ML Studio" ? draft.name : "ML Studio")}
                  >
                    <UploadIcon /> Change photo
                  </Button>
                  {draft.photoLabel ? (
                    <Button type="button" variant="ghost" size="sm" onClick={() => update("photoLabel", "")}>
                      Remove
                    </Button>
                  ) : null}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Display name" error={error}>
                  <Input
                    name="name"
                    autoComplete="name"
                    value={draft.name}
                    onValueChange={(next) => update("name", next)}
                  />
                </Field>
                <Field label="Role">
                  <Input
                    name="role"
                    autoComplete="organization-title"
                    value={draft.role ?? ""}
                    onValueChange={(next) => update("role", next)}
                  />
                </Field>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium">Email address</p>
                  <p className="truncate text-xs text-muted-foreground">{draft.email}</p>
                </div>
                <Badge tone="success" dot>Verified</Badge>
              </div>

              <Field label="Short bio" description="Shown on your profile card and directory listing.">
                <Textarea rows={2} value={draft.bio ?? ""} onChange={(event) => update("bio", event.target.value)} />
              </Field>
            </CardContent>
          </Card>

          {/* Language & time zone */}
          <Card id="settings-locale">
            <CardHeader>
              <CardTitle>Language and region</CardTitle>
              <CardDescription>Controls dates, calendar grids and digest delivery times.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col divide-y divide-border">
              <div className="grid gap-3 pb-4 sm:grid-cols-[1fr_14rem] sm:items-center">
                <div>
                  <p className="text-[13px] font-medium">Display language</p>
                  <p className="text-xs text-muted-foreground">Used for navigation, buttons and email subjects.</p>
                </div>
                <Select
                  aria-label="Display language"
                  value={draft.language ?? "en-US"}
                  onValueChange={(next) => next && update("language", next)}
                  options={[
                    { value: "en-US", label: "English (United States)" },
                    { value: "en-GB", label: "English (United Kingdom)" },
                    { value: "de-DE", label: "Deutsch" },
                    { value: "ja-JP", label: "日本語" },
                    { value: "fr-FR", label: "Français" },
                  ]}
                />
              </div>

              <div className="grid gap-3 py-4 sm:grid-cols-[1fr_14rem] sm:items-center">
                <div>
                  <p className="text-[13px] font-medium">Time zone</p>
                  <p className="text-xs text-muted-foreground">Timestamps and quiet hours follow this zone.</p>
                </div>
                <Select
                  aria-label="Time zone"
                  value={draft.timezone ?? "America/Los_Angeles"}
                  onValueChange={(next) => next && update("timezone", next)}
                  options={[
                    { value: "America/Los_Angeles", label: "Pacific Time (UTC-8)" },
                    { value: "America/New_York", label: "Eastern Time (UTC-5)" },
                    { value: "Europe/London", label: "London (UTC+0)" },
                    { value: "Europe/Berlin", label: "Central European (UTC+1)" },
                    { value: "Asia/Tokyo", label: "Tokyo (UTC+9)" },
                  ]}
                />
              </div>

              <div className="flex items-center justify-between gap-4 pt-4">
                <div>
                  <p className="text-[13px] font-medium">24-hour clock</p>
                  <p className="text-xs text-muted-foreground">Display 14:30 instead of 2:30 PM in schedules.</p>
                </div>
                <Switch aria-label="24-hour clock" checked={!!draft.clock24} onCheckedChange={(checked) => update("clock24", checked)} />
              </div>
            </CardContent>
          </Card>

          {/* Notification matrix */}
          <Card id="settings-notifications">
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>Choose which channels reach you for each workspace event.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full min-w-0 border-collapse text-start">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground">
                      <th className="pb-2.5 pe-3 text-start font-medium">Activity</th>
                      <th className="w-16 pb-2.5 text-center font-medium">In-app</th>
                      <th className="w-16 pb-2.5 text-center font-medium">Email</th>
                      <th className="w-16 pb-2.5 text-center font-medium">Push</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {notificationRows.map((row) => {
                      const state = matrix[row.id] ?? { inApp: false, email: false, push: false };
                      return (
                        <tr key={row.id}>
                          <td className="py-3 pe-3">
                            <p className="text-[13px] font-medium">{row.label}</p>
                            <p className="text-xs text-muted-foreground">{row.description}</p>
                          </td>
                          <td className="py-3 text-center">
                            <div className="inline-flex justify-center">
                              <Checkbox
                                aria-label={`${row.label} in-app`}
                                checked={state.inApp}
                                onCheckedChange={(checked) => toggleCell(row.id, "inApp", !!checked)}
                              />
                            </div>
                          </td>
                          <td className="py-3 text-center">
                            <div className="inline-flex justify-center">
                              <Checkbox
                                aria-label={`${row.label} email`}
                                checked={state.email}
                                onCheckedChange={(checked) => toggleCell(row.id, "email", !!checked)}
                              />
                            </div>
                          </td>
                          <td className="py-3 text-center">
                            <div className="inline-flex justify-center">
                              <Checkbox
                                aria-label={`${row.label} push`}
                                checked={state.push}
                                onCheckedChange={(checked) => toggleCell(row.id, "push", !!checked)}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Appearance */}
          <Card id="settings-appearance">
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Select how Linden Cloud renders on this device.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <RadioGroup aria-label="Theme" value={draft.theme} onValueChange={(mode) => update("theme", mode as typeof draft.theme)} className="grid gap-3 sm:grid-cols-3">
                {(["System", "Light", "Dark"] as const).map((mode) => {
                  const selected = draft.theme === mode;
                  return (
                    <Radio.Root
                      key={mode}
                      value={mode}
                      className={cn(
                        "flex flex-col gap-2.5 rounded-xl border p-2.5 text-start transition-[border-color,box-shadow] outline-none focus-visible:outline-2 focus-visible:outline-ring",
                        selected ? "border-brand bg-brand/5 shadow-[0_0_0_1px_var(--brand)]" : "border-border bg-card hover:border-foreground/22",
                      )}
                    >
                      <ScreenPreview mode={mode} />
                      <div className="flex items-center justify-between px-0.5">
                        <span className="text-[13px] font-medium">{mode}</span>
                        {selected ? <CheckIcon className="size-3.5 text-brand" aria-hidden /> : null}
                      </div>
                    </Radio.Root>
                  );
                })}
              </RadioGroup>

              <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
                <div>
                  <p className="text-[13px] font-medium">Compact density</p>
                  <p className="text-xs text-muted-foreground">Fit more rows into tables and sidebar lists.</p>
                </div>
                <Switch aria-label="Compact density" checked={!!draft.compact} onCheckedChange={(checked) => update("compact", checked)} />
              </div>
            </CardContent>
          </Card>

          <p role="status" className="sr-only">
            {status}
          </p>
        </div>
      </div>

      {/* Unsaved changes bar, only when something changed */}
      {dirty ? (
        <div
          role="region"
          aria-label="Unsaved changes"
          className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-popover px-4 py-3 shadow-lg transition-[opacity,transform] duration-200 ease-out starting:translate-y-3 starting:opacity-0"
        >
          <span className="text-[13px] font-medium">You have unsaved changes</span>
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={discard}>
              <RotateCcwIcon /> Discard
            </Button>
            <Button type="button" size="sm" onClick={save}>
              Save changes
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
