"use client";

import { ExternalLinkIcon, MonitorIcon, SmartphoneIcon, TabletIcon } from "lucide-react";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { asset } from "../lib/site";
import { Demo } from "./demo";

const widths = { desktop: "100%", tablet: "768px", phone: "375px" };

export function PreviewFrame({ name, title, page }: { name: string; title: string; page: boolean }) {
  const [size, setSize] = useState<keyof typeof widths>("desktop");
  const framed = page || size !== "desktop";
  return (
    <section aria-label="Preview" className="rounded-2xl border border-border bg-card p-1 shadow-sm">
      <div className="flex items-center justify-between px-2 py-1.5">
        <SegmentedControl
          size="sm"
          aria-label="Preview width"
          value={size}
          onValueChange={setSize}
          options={[
            { value: "desktop", label: <MonitorIcon />, "aria-label": "Desktop" },
            { value: "tablet", label: <TabletIcon />, "aria-label": "Tablet" },
            { value: "phone", label: <SmartphoneIcon />, "aria-label": "Phone" },
          ]}
        />
        <ButtonLink size="sm" variant="ghost" href={asset(`/preview/${name}/`)} target="_blank" rel="noreferrer">
          Full page <ExternalLinkIcon className="size-3.5" />
        </ButtonLink>
      </div>
      <div className="overflow-hidden rounded-[calc(var(--radius-2xl)-5px)] bg-tray">
        {framed ? (
          <iframe key={name} src={asset(`/preview/${name}/`)} title={`${title} preview`} className="mx-auto block border-0 bg-background transition-[max-width] duration-400 ease-out" style={{ width: "100%", maxWidth: widths[size], height: page ? 760 : 440 }} />
        ) : (
          <div className="relative isolate grid min-h-110 grid-cols-[minmax(0,1fr)] place-items-center p-6">
            <Demo name={name} eager />
          </div>
        )}
      </div>
    </section>
  );
}
