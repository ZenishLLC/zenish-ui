"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SignaturePad } from "@/components/ui/signature-pad";

export default function SignaturePadDemo() {
  const [path, setPath] = useState("");
  return (
    <div className="flex w-full max-w-88 flex-col gap-3">
      <div>
        <p className="font-medium">Delivery for Harbor &amp; Pine</p>
        <p className="text-[13px] text-muted-foreground">3 boxes, received in good condition</p>
      </div>
      <SignaturePad onValueChange={setPath} />
      <Button disabled={!path}>Confirm delivery</Button>
    </div>
  );
}
