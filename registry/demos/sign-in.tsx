"use client";

import { SignIn } from "@/components/blocks/sign-in";

const later = () => new Promise<void>((done) => setTimeout(done, 700));

export default function SignInDemo() {
  return <SignIn onSubmit={later} onPasskey={later} onSso={later} />;
}
