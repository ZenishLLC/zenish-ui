"use client";

import { SettingsPage } from "@/components/blocks/settings-page";

export default function SettingsPageDemo() {
  return <SettingsPage onSave={() => new Promise((done) => setTimeout(done, 600))} onPhoto={async (file) => URL.createObjectURL(file)} />;
}
