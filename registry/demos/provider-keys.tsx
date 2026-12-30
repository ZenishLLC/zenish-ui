"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ProviderKeys } from "@/components/ai/provider-keys";
export default function ProviderKeysDemo() {
  const [name, set] = useState("");
  return name ? (
    <div className="text-sm">
      {name} settings{" "}
      <Button variant="link" onClick={() => set("")}>
        Back
      </Button>
    </div>
  ) : (
    <ProviderKeys
      providers={[{ name: "Workspace", lastFour: "17dc" }, { name: "Sandbox", lastFour: "82ab" }, { name: "Personal" }]}
      onManage={set}
    />
  );
}
