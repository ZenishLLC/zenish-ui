"use client";

import { useState } from "react";
import { PhoneInput } from "@/components/ui/phone-input";

export default function PhoneInputDemo() {
  const [phone, setPhone] = useState("+16045550142");
  return (
    <div className="w-full max-w-72">
      <label htmlFor="phone" className="mb-1.5 block text-[13px] font-medium">
        Mobile number
      </label>
      <PhoneInput id="phone" value={phone} onValueChange={setPhone} defaultCountry="CA" />
      <p className="mt-1.5 text-xs text-muted-foreground">We text you only about your delivery.</p>
    </div>
  );
}
