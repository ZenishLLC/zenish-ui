"use client";

import { SignUp } from "@/components/blocks/sign-up";

const later = () => new Promise<void>((done) => setTimeout(done, 700));

export default function SignUpDemo() {
  return <SignUp onSubmit={later} onPasskey={later} onSso={later} />;
}
