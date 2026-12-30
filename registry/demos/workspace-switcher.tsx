"use client";

import { WorkspaceSwitcher } from "@/components/blocks/workspace-switcher";

const later = () => new Promise<void>((done) => setTimeout(done, 700));

export default function WorkspaceSwitcherDemo() {
  return <WorkspaceSwitcher onCreate={later} onInvite={later} />;
}
