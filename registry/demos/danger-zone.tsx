"use client";

import { DangerZone } from "@/components/blocks/danger-zone";

const later = () => new Promise<void>((done) => setTimeout(done, 700));

export default function DangerZoneDemo() {
  return <DangerZone onExport={later} onTransfer={later} onPause={later} onDelete={later} />;
}
