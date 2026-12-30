"use client";

import { NotificationCenter } from "@/components/blocks/notification-center";

const later = () => new Promise<void>((done) => setTimeout(done, 700));

export default function NotificationCenterDemo() {
  return <NotificationCenter onDecide={later} />;
}
