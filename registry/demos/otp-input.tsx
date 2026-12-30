"use client";

import { useState } from "react";
import { OtpInput } from "@/components/ui/otp-input";

export default function OtpInputDemo() {
  const [done, setDone] = useState(false);
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div>
        <p className="font-medium">Check your email</p>
        <p className="text-[13px] text-muted-foreground">We sent a code to mara@northwind.example</p>
      </div>
      <OtpInput aria-label="Verification code" defaultValue="482" onValueChange={() => setDone(false)} onValueComplete={() => setDone(true)} />
      <p className="h-5 text-[13px] text-success" role="status">
        {done ? "Code accepted" : ""}
      </p>
    </div>
  );
}
