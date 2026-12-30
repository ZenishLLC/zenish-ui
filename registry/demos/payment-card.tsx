"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { PaymentCard } from "@/components/ui/payment-card";

export default function PaymentCardDemo() {
  const [number, setNumber] = useState("4000 1234 5678 9010");
  const [code, setCode] = useState("");
  const [back, setBack] = useState(false);
  return (
    <div className="flex w-full max-w-72 flex-col gap-4">
      <PaymentCard number={number} name="Ada Okafor" expiry="09/29" code={code} flipped={back} />
      <div className="grid grid-cols-[minmax(0,1fr)_5rem] gap-2">
        <Input aria-label="Card number" inputMode="numeric" value={number} onValueChange={(next) => setNumber((next.replace(/\D/g, "").slice(0, 16).match(/.{1,4}/g) ?? []).join(" "))} />
        <Input aria-label="Security code" inputMode="numeric" placeholder="CVC" value={code} onValueChange={(next) => setCode(next.replace(/\D/g, "").slice(0, 3))} onFocus={() => setBack(true)} onBlur={() => setBack(false)} />
      </div>
    </div>
  );
}
