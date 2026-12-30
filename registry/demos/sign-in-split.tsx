"use client";

import { SignInSplit } from "@/components/blocks/sign-in-split";

const later = () => new Promise<void>((done) => setTimeout(done, 700));

export default function SignInSplitDemo() {
  return <SignInSplit formProps={{ onSubmit: later, onPasskey: later, onSso: later }} />;
}
