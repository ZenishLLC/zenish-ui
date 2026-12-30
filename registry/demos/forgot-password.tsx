"use client";

import { ForgotPassword } from "@/components/blocks/forgot-password";

const later = () => new Promise<void>((done) => setTimeout(done, 700));

export default function ForgotPasswordDemo() {
  return <ForgotPassword onSubmit={later} />;
}
