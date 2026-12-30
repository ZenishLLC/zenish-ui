"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { type ComponentProps, type ReactNode, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
  /** Address of the profile photo. */
  photo?: string;
  language?: string;
  timezone?: string;
  weekStart?: string;
  clock24?: boolean;
  reminders: boolean;
  matrix?: Record<string, NotificationChannelState>;
  theme: string;
  compact?: boolean;
};

export type SettingsPageProps = Omit<ComponentProps<"section">, "value" | "defaultValue"> & {
  heading?: string;
  value?: SettingsState;
  defaultValue?: SettingsState;
  onValueChange?: (next: SettingsState) => void;
  /** Saves to your server. The bar stays open until it resolves. */
  onSave?: (next: SettingsState) => void | Promise<void>;
  /** Uploads a photo and returns its address. Leave out to hide the button. */
  onPhoto?: (file: File) => Promise<string>;
};

const defaultMatrix: Record<string, NotificationChannelState> = {
  mentions: { inApp: true, email: true, push: true },
  assignments: { inApp: true, email: true, push: false },
  reviews: { inApp: true, email: false, push: true },
  digest: { inApp: false, email: true, push: false },
  security: { inApp: true, email: true, push: true },
};
const topics = [
  { id: "mentions", label: "Mentions", note: "Someone uses your name in a comment" },
  { id: "assignments", label: "Assignments", note: "A task becomes yours" },
  { id: "reviews", label: "Review requests", note: "Someone needs your approval" },
  { id: "digest", label: "Weekly summary", note: "Every Monday morning" },
  { id: "security", label: "Account security", note: "New sign-ins and password changes" },
];
const channels = [
  { key: "inApp", label: "In app" },
  { key: "email", label: "Email" },
  { key: "push", label: "Push" },
] as const;
const defaultSettings: SettingsState = {
  name: "Maya Lindholm",
  role: "Product designer",
  bio: "I look after the booking flow and the design system.",
  email: "maya@linden.example",
  language: "en-US",
  timezone: "America/Los_Angeles",
  weekStart: "monday",
  clock24: false,
  reminders: true,
  matrix: defaultMatrix,
  theme: "System",
  compact: false,
};
const languages = [
  { value: "en-US", label: "English (US)" },
  { value: "en-GB", label: "English (UK)" },
  { value: "de-DE", label: "Deutsch" },
  { value: "ja-JP", label: "日本語" },
  { value: "fr-FR", label: "Français" },
];
const zones = [
  { value: "America/Los_Angeles", label: "Los Angeles" },
  { value: "America/New_York", label: "New York" },
  { value: "Europe/London", label: "London" },
  { value: "Europe/Berlin", label: "Berlin" },
  { value: "Asia/Tokyo", label: "Tokyo" },
];
const sections = [
  { id: "profile", label: "Profile" },
  { id: "locale", label: "Language" },
  { id: "notifications", label: "Notifications" },
  { id: "appearance", label: "Appearance" },
];

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={`settings-${id}`} aria-labelledby={`settings-${id}-title`} className="scroll-mt-6">
      <h2 id={`settings-${id}-title`} className="mb-3 text-base font-medium">{title}</h2>
      <Card className="divide-y divide-border">{children}</Card>
    </section>
  );
}

function Row({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 px-(--pad) py-3.5">
      <div className="min-w-0">
        <p className="font-medium">{title}</p>
        {note ? <p className="text-[13px] text-pretty text-muted-foreground">{note}</p> : null}
      </div>
      {children}
    </div>
  );
}

/** A tiny page in each look. `dark` resets the tokens, so it shows real theme colors. */
function Look({ dark }: { dark: boolean }) {
  return (
    <span className={cn("flex h-full flex-1 gap-2 p-2.5", dark ? "bg-primary dark:bg-background" : "bg-background dark:bg-primary")}>
      {["w-1/4", "flex-1"].map((width) => (
        <span key={width} className={cn("rounded-sm", width, dark ? "bg-primary-foreground/14 dark:bg-foreground/12" : "bg-foreground/8 dark:bg-primary-foreground/12")} />
      ))}
    </span>
  );
}

export function SettingsPage({ heading = "Settings", value, defaultValue = defaultSettings, onValueChange, onSave, onPhoto, className, ...rest }: SettingsPageProps) {
  const [stored, persist] = useAgentValue(value, defaultValue, onValueChange);
  const saved: SettingsState = { ...defaultSettings, ...stored };
  const [draft, setDraft] = useState(saved);
  const [active, setActive] = useState("profile");
  const [error, setError] = useState<{ name?: string; photo?: string; save?: string }>({});
  const [busy, setBusy] = useState<"photo" | "save" | null>(null);
  const [status, setStatus] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);

  function update(change: Partial<SettingsState>) {
    setDraft((prev) => ({ ...prev, ...change }));
    setError({});
    setStatus("");
  }

  async function changePhoto(file: File) {
    setBusy("photo");
    try {
      update({ photo: await onPhoto?.(file) });
    } catch {
      setError({ photo: "The photo was not uploaded. Try a smaller image." });
    } finally {
      setBusy(null);
    }
  }

  async function save() {
    const next = { ...draft, name: draft.name.trim() };
    if (!next.name) return setError({ name: "Enter your name." });
    if (onSave) {
      setBusy("save");
      try {
        await onSave(next);
      } catch {
        return setError({ save: "Not saved. Check your connection and try again." });
      } finally {
        setBusy(null);
      }
    }
    setDraft(next);
    persist(next);
    setStatus("Settings saved.");
  }

  return (
    <section data-slot="settings-page" className={cn("w-full pb-24 text-sm [overflow-wrap:anywhere]", className)} {...rest}>
      <p role="status" className="sr-only">{status}</p>
      <div className="mx-auto grid w-full max-w-4xl gap-x-12 gap-y-6 px-4 py-6 sm:px-6 sm:py-10 md:grid-cols-[10rem_minmax(0,1fr)]">
        <h1 className="text-2xl font-medium tracking-tight md:col-span-2">{heading}</h1>
        <nav aria-label="Settings sections" className="-mx-2.5 flex gap-0.5 overflow-x-auto [scrollbar-width:none] md:sticky md:top-6 md:flex-col md:self-start">
          {sections.map((item) => (
            <a
              key={item.id}
              href={`#settings-${item.id}`}
              aria-current={active === item.id ? "location" : undefined}
              onClick={() => setActive(item.id)}
              className={cn(
                "flex h-8 shrink-0 items-center rounded-lg px-2.5 transition-colors outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                active === item.id ? "bg-foreground/5 font-medium" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex min-w-0 flex-col gap-10">
          <Section id="profile" title="Profile">
            <div className="flex flex-wrap items-center gap-4 px-(--pad) py-4">
              <Avatar size="xl" name={draft.name || "You"} src={draft.photo} />
              <div className="min-w-40 flex-1">
                <p className="truncate font-medium">{draft.name || "Your name"}</p>
                <p className="truncate text-[13px] text-muted-foreground">{draft.email}</p>
                {error.photo ? <p role="alert" className="text-[13px] text-destructive">{error.photo}</p> : null}
              </div>
              {onPhoto ? (
                <div className="flex gap-2 max-sm:ps-18">
                  <input
                    ref={picker}
                    type="file"
                    accept="image/*"
                    hidden
                    aria-label="Choose a photo"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void changePhoto(file);
                    }}
                  />
                  {draft.photo ? <Button variant="ghost" onClick={() => update({ photo: undefined })}>Remove</Button> : null}
                  <Button variant="outline" loading={busy === "photo"} onClick={() => picker.current?.click()}>Change photo</Button>
                </div>
              ) : null}
            </div>
            <div className="grid gap-5 px-(--pad) py-5 sm:grid-cols-2">
              <Field label="Display name" error={error.name}>
                <Input name="name" autoComplete="name" value={draft.name} onValueChange={(name) => update({ name })} />
              </Field>
              <Field label="Job title">
                <Input name="role" autoComplete="organization-title" value={draft.role ?? ""} onValueChange={(role) => update({ role })} />
              </Field>
              <Field label="About you" description="Teammates see this when they open your profile." className="sm:col-span-2">
                <Textarea rows={2} value={draft.bio ?? ""} onChange={(event) => update({ bio: event.target.value })} />
              </Field>
            </div>
          </Section>

          <Section id="locale" title="Language and time">
            <Row title="Language">
              <div className="w-40 shrink-0">
                <Select aria-label="Language" value={draft.language} onValueChange={(language) => language && update({ language })} options={languages} />
              </div>
            </Row>
            <Row title="Time zone">
              <div className="w-40 shrink-0">
                <Select aria-label="Time zone" value={draft.timezone} onValueChange={(timezone) => timezone && update({ timezone })} options={zones} />
              </div>
            </Row>
            <Row title="24-hour clock" note="Show 14:30, not 2:30 PM">
              <Switch aria-label="24-hour clock" checked={!!draft.clock24} onCheckedChange={(clock24) => update({ clock24 })} />
            </Row>
          </Section>

          <Section id="notifications" title="Notifications">
            <table className="w-full border-collapse">
              <thead>
                <tr className="text-xs text-muted-foreground">
                  <th scope="col" className="ps-(--pad) text-start font-medium">Tell me about</th>
                  {channels.map((channel, i) => (
                    <th key={channel.key} scope="col" className={cn("h-10 w-13 font-medium sm:w-16", i === 2 && "pe-2")}>{channel.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {topics.map((topic) => {
                  const row = (draft.matrix ?? defaultMatrix)[topic.id] ?? { inApp: false, email: false, push: false };
                  return (
                    <tr key={topic.id} className="border-t border-border">
                      <th scope="row" className="py-3 ps-(--pad) pe-3 text-start font-medium">
                        {topic.label}
                        <span className="block text-[13px] font-normal text-muted-foreground max-sm:hidden">{topic.note}</span>
                      </th>
                      {channels.map((channel, i) => (
                        <td key={channel.key} className={cn("text-center", i === 2 && "pe-2")}>
                          <Checkbox
                            aria-label={`${topic.label}, ${channel.label}`}
                            className="mx-auto"
                            checked={row[channel.key]}
                            onCheckedChange={(on) => update({ matrix: { ...(draft.matrix ?? defaultMatrix), [topic.id]: { ...row, [channel.key]: on } } })}
                          />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Section>

          <Section id="appearance" title="Appearance">
            <RadioGroup aria-label="Theme" value={draft.theme} onValueChange={(theme) => update({ theme: theme as string })} className="grid grid-cols-3 gap-3 p-(--pad)">
              {["System", "Light", "Dark"].map((mode) => (
                <Radio.Root key={mode} value={mode} className="group cursor-default text-center outline-none">
                  <span aria-hidden className="flex h-18 overflow-hidden rounded-xl ring-1 ring-border transition-shadow group-hover:ring-foreground/25 group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-ring group-data-checked:ring-2 group-data-checked:ring-control sm:h-24">
                    {mode === "Dark" ? null : <Look dark={false} />}
                    {mode === "Light" ? null : <Look dark />}
                  </span>
                  <span className="mt-2 block text-[13px] text-muted-foreground group-data-checked:font-medium group-data-checked:text-foreground">{mode}</span>
                </Radio.Root>
              ))}
            </RadioGroup>
            <Row title="Compact lists" note="Fit more rows on the screen">
              <Switch aria-label="Compact lists" checked={!!draft.compact} onCheckedChange={(compact) => update({ compact })} />
            </Row>
          </Section>
        </div>
      </div>

      {dirty ? (
        <div role="region" aria-label="Unsaved changes" className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-lg items-center justify-between gap-3 rounded-2xl border border-border bg-popover py-2.5 ps-4 pe-2.5 text-sm shadow-lg transition-[opacity,translate] duration-200 ease-out starting:translate-y-3 starting:opacity-0">
          {error.save ? <span role="alert" className="text-destructive">{error.save}</span> : <span className="max-sm:text-[13px]/4.5">You have unsaved changes</span>}
          <div className="flex shrink-0 gap-1.5">
            <Button
              variant="ghost"
              disabled={busy === "save"}
              onClick={() => {
                setDraft(saved);
                setError({});
                setStatus("Changes discarded.");
              }}
            >
              Discard
            </Button>
            <Button loading={busy === "save"} onClick={() => void save()}>Save changes</Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
