"use client";

import { ArrowLeftIcon, FileImageIcon, FileSpreadsheetIcon, FileTextIcon, FolderIcon, LayoutGridIcon, ListIcon, SearchIcon, UploadIcon } from "lucide-react";
import { type ComponentProps, type ReactNode, useRef, useState } from "react";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { formatBytes } from "@/components/ui/file-upload";
import { Input, InputGroup } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type ManagedFile = {
  id: string;
  name: string;
  kind: "folder" | "document" | "image" | "sheet";
  /** The id of the folder it is in. Leave out for the top level. */
  folder?: string;
  size?: number;
  modified?: string;
  owner?: string;
  /** Pages, pixels or rows, written out. */
  detail?: string;
  /** Adds an Open button. */
  href?: string;
  /** A picture of the file. */
  preview?: ReactNode;
  /** Set on files people just added. */
  file?: File;
};

export type FileManagerProps = Omit<ComponentProps<"section">, "defaultValue"> & {
  heading?: string;
  accept?: string;
  /** Adds the upload button. Files show up once this resolves. */
  onUpload?: (files: File[], folder?: string) => void | Promise<void>;
  /** Adds delete. Files leave the list once this resolves. */
  onDelete?: (ids: string[]) => void | Promise<void>;
  value?: ManagedFile[];
  defaultValue?: ManagedFile[];
  onValueChange?: (next: ManagedFile[]) => void;
};

const FloorPlan = () => (
  <svg viewBox="0 0 240 180" aria-hidden className="size-full bg-[oklch(0.98_0.004_90)]" fill="none" stroke="oklch(0.3 0.01 260)">
    <path d="M28 26h184v128H28z" strokeWidth="5" />
    <path d="M122 26v44M122 98v56M122 98h38M184 98h28M28 104h40" strokeWidth="3" />
    <g strokeWidth="1.2" opacity="0.65">
      <path d="M68 104a26 26 0 0 1 26 26M160 98a24 24 0 0 0 24-24M122 98a28 28 0 0 1-28-28" />
      <path d="M36 34h34v44H36zM36 46h34M150 34h54v18h-54zM158 34v18M170 34v18M182 34v18M138 118h50v24h-50zM144 118v24M182 118v24" />
      <circle cx="52" cy="132" r="10" />
    </g>
    <path d="M28 168h184M28 164v8M212 164v8" strokeWidth="1" opacity="0.5" />
  </svg>
);
const LivingRoom = () => (
  <svg viewBox="0 0 240 180" aria-hidden className="size-full" preserveAspectRatio="xMidYMid slice">
    <path d="M0 0h240v126H0z" fill="oklch(0.88 0.022 85)" />
    <path d="M0 126h240v54H0z" fill="oklch(0.68 0.05 62)" />
    <path d="M134 18h76v72h-76z" fill="oklch(0.86 0.045 225)" />
    <path d="M134 66c18-12 28 0 42-8s22-4 34-10v42h-76z" fill="oklch(0.62 0.06 145)" />
    <path d="M134 18h76v72h-76zM172 18v72" fill="none" stroke="oklch(0.97 0.006 90)" strokeWidth="5" />
    <path d="M134 126 118 180h88l-14-54z" fill="oklch(0.95 0.02 90)" opacity="0.28" />
    <path d="M28 92q0-12 12-12h62q12 0 12 12v14H28z" fill="oklch(0.46 0.045 160)" />
    <path d="M20 104q0-7 7-7t7 7v10h74v-10q0-7 7-7t7 7v28H20z" fill="oklch(0.52 0.05 160)" />
    <path d="M27 132v8M115 132v8" stroke="oklch(0.4 0.05 50)" strokeWidth="4" />
    <path d="M44 92l16-4 5 20-17 3z" fill="oklch(0.78 0.09 70)" />
    <path d="M60 14v26" stroke="oklch(0.35 0.01 60)" strokeWidth="1.4" />
    <path d="M42 54q0-15 18-15t18 15z" fill="oklch(0.95 0.02 90)" />
  </svg>
);
const Budget = () => (
  <svg viewBox="0 0 240 180" aria-hidden className="size-full bg-[oklch(0.99_0.002_90)]">
    <path d="M0 0h240v28H0z" fill="oklch(0.93 0.008 90)" />
    <path d="M0 28h240M0 52h240M0 76h240M0 100h240M0 124h240M0 148h240M0 172h240M108 0v180M174 0v180" stroke="oklch(0.87 0.006 90)" fill="none" />
    <g fill="oklch(0.42 0.01 80)" opacity="0.62">
      {[58, 74, 46, 66, 52, 78, 40].map((width, i) => (
        <g key={i}>
          <rect x="14" y={12 + i * 24} width={width} height="5" rx="2" />
          <rect x={160 - width / 2.4} y={12 + i * 24} width={width / 2.4} height="5" rx="2" />
          <rect x={226 - width / 2} y={12 + i * 24} width={width / 2} height="5" rx="2" />
        </g>
      ))}
    </g>
  </svg>
);

const house: ManagedFile[] = [
  { id: "drawings", name: "Drawings", kind: "folder", modified: "Today" },
  { id: "permits", name: "Permits", kind: "folder", modified: "Yesterday" },
  { id: "photos", name: "Photos", kind: "folder", modified: "May 10" },
  { id: "plan", name: "Ground floor plan.pdf", kind: "document", size: 6_840_000, modified: "Today", owner: "Mina Sato", detail: "4 pages", href: "#plan", preview: <FloorPlan /> },
  { id: "room", name: "Living room idea.png", kind: "image", size: 2_420_000, modified: "Today", owner: "Ravi Patel", detail: "3840 by 2160", href: "#room", preview: <LivingRoom /> },
  { id: "budget", name: "Budget.xlsx", kind: "sheet", size: 148_000, modified: "Yesterday", owner: "Callum Reid", detail: "42 rows", href: "#budget", preview: <Budget /> },
  { id: "builder", name: "Questions for the builder.docx", kind: "document", size: 42_000, modified: "May 11", owner: "Nora Hayes", detail: "2 pages", href: "#builder" },
  { id: "elevation", name: "Street side.pdf", kind: "document", folder: "drawings", size: 4_920_000, modified: "Today", owner: "Mina Sato", detail: "2 pages", href: "#elevation", preview: <FloorPlan /> },
  { id: "roof", name: "Roof.pdf", kind: "document", folder: "drawings", size: 1_890_000, modified: "Yesterday", owner: "Callum Reid", detail: "1 page", href: "#roof" },
  { id: "permit", name: "Building permit.pdf", kind: "document", folder: "permits", size: 1_320_000, modified: "Yesterday", owner: "Callum Reid", detail: "11 pages", href: "#permit" },
  { id: "corner", name: "Garden corner.jpg", kind: "image", folder: "photos", size: 3_150_000, modified: "May 10", owner: "Nora Hayes", detail: "4032 by 3024", href: "#corner" },
];

const icons = { folder: FolderIcon, document: FileTextIcon, image: FileImageIcon, sheet: FileSpreadsheetIcon };
const kindOf = (name: string): ManagedFile["kind"] => (/\.(png|jpe?g|webp|gif|svg)$/i.test(name) ? "image" : /\.(csv|xlsx?)$/i.test(name) ? "sheet" : "document");
const items = (n: number) => `${n} ${n === 1 ? "item" : "items"}`;

function Thumb({ item }: { item: ManagedFile }) {
  const Icon = icons[item.kind];
  return <div className="grid aspect-4/3 w-full place-items-center overflow-hidden rounded-xl bg-tray text-muted-foreground">{item.preview ?? <Icon className={cn("size-9 stroke-1", item.kind === "folder" && "fill-foreground/6")} aria-hidden />}</div>;
}

export function FileManager({ heading = "House on Mill Lane", accept, onUpload, onDelete, value, defaultValue = house, onValueChange, className, ...props }: FileManagerProps) {
  const [files, setFiles] = useAgentValue(value, defaultValue, onValueChange);
  const [folder, setFolder] = useState<string>();
  const [query, setQuery] = useState("");
  const [view, setView] = useState("list");
  const [picked, setPicked] = useState<string[]>([]);
  const [activeId, setActiveId] = useState(files.find((file) => file.kind !== "folder")?.id);
  const [removing, setRemoving] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const upload = useRef<HTMLInputElement>(null);

  const words = query.trim().toLowerCase();
  const visible = files.filter((file) => (words ? file.name.toLowerCase().includes(words) : file.folder === folder));
  const active = files.find((file) => file.id === activeId);
  const here = files.find((file) => file.id === folder);
  const sizeOf = (item: ManagedFile) => (item.kind === "folder" ? items(files.filter((file) => file.folder === item.id).length) : item.size === undefined ? "" : formatBytes(item.size));
  const chosen = visible.filter((file) => picked.includes(file.id)).map((file) => file.id);

  function open(item: ManagedFile) {
    if (item.kind !== "folder") return setActiveId(item.id);
    setFolder(item.id);
    setQuery("");
    setPicked([]);
  }
  async function add(list: FileList | null) {
    const added = [...(list ?? [])];
    if (!added.length) return;
    setBusy(true);
    setProblem("");
    try {
      await onUpload?.(added, folder);
      setFiles([...files, ...added.map((file, i) => ({ id: `${file.name}-${files.length + i}`, name: file.name, kind: kindOf(file.name), folder, size: file.size, modified: "Just now", owner: "You", file }))]);
    } catch {
      setProblem("The upload did not finish. Try again.");
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    try {
      await onDelete?.(removing);
      setFiles(files.filter((file) => !removing.includes(file.id) && !(file.folder && removing.includes(file.folder))));
      setPicked([]);
      setProblem("");
    } catch {
      setProblem("Nothing was deleted. Try again.");
    }
  }

  return (
    <section data-slot="file-manager" className={cn("grid min-h-dvh w-full text-sm [overflow-wrap:anywhere] lg:grid-cols-[minmax(0,1fr)_20rem]", className)} {...props}>
      <div className="min-w-0 px-4 py-5 sm:px-8 sm:py-8">
        <header className="flex flex-wrap items-center gap-2">
          {here ? (
            <Button variant="ghost" size="icon" className="-ms-2" aria-label={`Back to ${heading}`} onClick={() => setFolder(undefined)}>
              <ArrowLeftIcon className="rtl:-scale-x-100" />
            </Button>
          ) : null}
          <h1 className="me-auto text-2xl font-medium tracking-tight max-sm:w-[calc(100%-8rem)]">{here?.name ?? heading}</h1>
          <InputGroup leading={<SearchIcon />} className="max-sm:order-1 max-sm:w-auto max-sm:flex-1 sm:w-48">
            <Input type="search" aria-label="Search files" placeholder="Search" value={query} onValueChange={setQuery} />
          </InputGroup>
          <SegmentedControl
            aria-label="Layout"
            className="max-sm:order-1"
            value={view}
            onValueChange={setView}
            options={[
              { value: "list", label: <><ListIcon className="size-4" aria-hidden /><span className="sr-only">List</span></> },
              { value: "grid", label: <><LayoutGridIcon className="size-4" aria-hidden /><span className="sr-only">Pictures</span></> },
            ]}
          />
          {onUpload ? (
            <>
              <input
                ref={upload}
                type="file"
                multiple
                hidden
                accept={accept}
                aria-label="Files to upload"
                onChange={(event) => {
                  void add(event.target.files);
                  event.target.value = "";
                }}
              />
              <Button loading={busy} onClick={() => upload.current?.click()}>
                <UploadIcon /> Upload
              </Button>
            </>
          ) : null}
        </header>
        <p role="alert" className={cn("mt-3 text-[13px] text-destructive", !problem && "sr-only")}>{problem}</p>

        {visible.length === 0 ? (
          <EmptyState className="py-24" title={words ? "Nothing matches" : "This folder is empty"} description={words ? "Try part of the name." : undefined} />
        ) : view === "list" ? (
          <Card size="sm" className="mt-6 overflow-hidden">
            <div className="grid h-11 grid-cols-[1rem_minmax(0,1fr)_5rem] items-center gap-4 border-b border-border px-(--pad) text-[13px] text-muted-foreground sm:grid-cols-[1rem_minmax(0,1fr)_6rem_8rem_5rem]">
              <Checkbox aria-label="Select everything" checked={chosen.length === visible.length} indeterminate={!!chosen.length && chosen.length < visible.length} onCheckedChange={(on) => setPicked(on ? visible.map((file) => file.id) : [])} />
              {chosen.length ? (
                <div className="col-span-full col-start-2 flex items-center gap-1 text-foreground">
                  <span className="me-auto tabular-nums">{chosen.length} selected</span>
                  {onDelete ? <Button variant="ghost" size="sm" onClick={() => setRemoving(chosen)}>Delete</Button> : null}
                </div>
              ) : (
                <>
                  <span>Name</span>
                  <span className="max-sm:hidden">Changed</span>
                  <span className="max-sm:hidden">Owner</span>
                  <span className="text-end">Size</span>
                </>
              )}
            </div>
            <ul>
              {visible.map((item) => {
                const Icon = icons[item.kind];
                return (
                  <li key={item.id} className={cn("relative grid h-12 grid-cols-[1rem_minmax(0,1fr)_5rem] items-center gap-4 border-b border-border px-(--pad) text-muted-foreground transition-colors last:border-0 hover:bg-accent/60 sm:grid-cols-[1rem_minmax(0,1fr)_6rem_8rem_5rem]", item.id === activeId && "bg-accent")}>
                    <Checkbox className="relative z-1" aria-label={`Select ${item.name}`} checked={picked.includes(item.id)} onCheckedChange={(on) => setPicked(on ? [...picked, item.id] : picked.filter((id) => id !== item.id))} />
                    <button type="button" onClick={() => open(item)} aria-current={item.id === activeId ? "true" : undefined} className="flex min-w-0 cursor-default items-center gap-3 text-start text-foreground outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring">
                      <Icon className={cn("size-[18px] shrink-0 stroke-[1.5] text-muted-foreground", item.kind === "folder" && "fill-foreground/8")} aria-hidden />
                      <span className="truncate">{item.name}</span>
                    </button>
                    <span className="text-[13px] max-sm:hidden">{item.modified}</span>
                    <span className="truncate text-[13px] max-sm:hidden">{item.owner}</span>
                    <span className="text-end text-[13px] tabular-nums">{sizeOf(item)}</span>
                  </li>
                );
              })}
            </ul>
          </Card>
        ) : (
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 xl:grid-cols-4">
            {visible.map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => open(item)} aria-current={item.id === activeId ? "true" : undefined} className="group/file block w-full cursor-default text-start outline-none">
                  <div className="rounded-xl ring-offset-3 ring-offset-background transition-shadow group-focus-visible/file:ring-2 group-focus-visible/file:ring-ring group-aria-[current]/file:ring-2 group-aria-[current]/file:ring-foreground">
                    <Thumb item={item} />
                  </div>
                  <span className="mt-3 block truncate">{item.name}</span>
                  <span className="block text-[13px] text-muted-foreground tabular-nums">{sizeOf(item)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <aside aria-label="File details" className="border-border bg-sidebar p-5 max-lg:border-t lg:border-s lg:p-6">
        {active ? (
          <>
            <div className="overflow-hidden rounded-xl border border-border"><Thumb item={active} /></div>
            <h2 className="mt-5 text-base font-medium text-pretty">{active.name}</h2>
            <dl className="mt-4">
              {[["Size", [sizeOf(active), active.detail].filter(Boolean).join(", ")], ["Changed", active.modified], ["Owner", active.owner], ["Folder", files.find((file) => file.id === active.folder)?.name ?? heading]].map(([term, detail]) =>
                detail ? (
                  <div key={term} className="grid grid-cols-[5rem_minmax(0,1fr)] gap-3 border-t border-border py-2.5">
                    <dt className="text-muted-foreground">{term}</dt>
                    <dd className="tabular-nums">{detail}</dd>
                  </div>
                ) : null,
              )}
            </dl>
            <div className="mt-3 flex gap-2">
              {active.href ? <ButtonLink className="flex-1" href={active.href}>Open</ButtonLink> : null}
              {onDelete ? <Button className="flex-1" variant="outline" onClick={() => setRemoving([active.id])}>Delete</Button> : null}
            </div>
          </>
        ) : (
          <EmptyState className="py-16" title="No file chosen" description="Choose one to see its details." />
        )}
      </aside>

      <AlertDialog
        open={!!removing.length}
        onOpenChange={(next) => !next && setRemoving([])}
        title={`Delete ${removing.length === 1 ? files.find((file) => file.id === removing[0])?.name : items(removing.length)}?`}
        description={`Everyone in ${heading} loses access. Folders go with everything in them.`}
        confirmLabel="Delete"
        cancelLabel="Keep"
        tone="destructive"
        onConfirm={remove}
      />
    </section>
  );
}
