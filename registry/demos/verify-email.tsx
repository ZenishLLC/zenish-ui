"use client";

import { VerifyEmail } from "@/components/blocks/verify-email";

const later = () => new Promise<void>((done) => setTimeout(done, 700));

export default function VerifyEmailDemo() {
  return <VerifyEmail onSubmit={later} onResend={later} />;
}
