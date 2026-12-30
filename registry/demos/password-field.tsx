"use client";

import { Field } from "@/components/ui/field";
import { PasswordField } from "@/components/ui/password-field";

export default function PasswordFieldDemo() {
  return (
    <div className="w-full max-w-72">
      <Field label="New password">
        <PasswordField meter defaultValue="quiet river 42" />
      </Field>
    </div>
  );
}
